const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NICHE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_BODY = 16_384;

class BridgeError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

type Scope = { owner_id: string; niche_key: string; brief_key: string };
type Brief = Scope & { item_id: string; product_name: string; direction: string; due_date: string | null; hook: string | null; cta: string | null };
type Origin = { item_id: string; brief_key: string; niche_key: string };
type IdeaRow = { id: string; project_id: string; title: string; stage: 'idea'; format: 'short'; hook: string | null; cta: string | null; due_date: string | null; brief: { summary: string; lotpulse: Origin } };
type SavedIdea = { id: string; stage: string; origin: Origin | null };
type Placement = { channel: string; status: string; verified_at: string | null; live_url: string | null };

export type BriefStore = {
  insert: (idea: IdeaRow) => Promise<'created' | 'duplicate'>;
  find: (projectId: string, contentId: string) => Promise<SavedIdea | null>;
  placements: (projectId: string, contentId: string) => Promise<Placement[]>;
};

function uuid(value: unknown, key: string): string {
  if (typeof value !== 'string' || !UUID.test(value)) throw new BridgeError(400, 'Invalid ' + key);
  return value.toLowerCase();
}

function stringField(value: unknown, key: string, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max || value.includes('\u0000')) {
    throw new BridgeError(400, 'Invalid ' + key);
  }
  return value.trim();
}

function optionalText(value: unknown, key: string): string | null {
  return value == null || value === '' ? null : stringField(value, key, 250);
}

function parseScope(raw: Record<string, unknown>): Scope {
  const niche_key = stringField(raw.niche_key, 'niche_key', 64);
  if (!NICHE.test(niche_key)) throw new BridgeError(400, 'Invalid niche_key');
  return { owner_id: uuid(raw.owner_id, 'owner_id'), brief_key: uuid(raw.brief_key, 'brief_key'), niche_key };
}

function parseBrief(raw: Record<string, unknown>, scope: Scope): Brief {
  const date = raw.due_date ?? null;
  if (date !== null && (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)) {
    throw new BridgeError(400, 'Invalid due_date');
  }
  return { ...scope, item_id: uuid(raw.item_id, 'item_id'), product_name: stringField(raw.product_name, 'product_name', 180),
    direction: stringField(raw.direction, 'direction', 2000), hook: optionalText(raw.hook, 'hook'), cta: optionalText(raw.cta, 'cta'), due_date: date };
}

function routesFor(owner: string, config: string | undefined): Map<string, string> {
  let routes;
  try { routes = JSON.parse(config ?? ''); } catch { throw new BridgeError(503, 'Lot Pulse brand mapping is not configured'); }
  if (!routes || typeof routes !== 'object' || Array.isArray(routes)) throw new BridgeError(503, 'Invalid brand mapping');
  const owned = Object.hasOwn(routes, owner) ? routes[owner] : {};
  if (!owned || typeof owned !== 'object' || Array.isArray(owned)) throw new BridgeError(503, 'Invalid brand mapping');
  const result = new Map<string, string>();
  for (const [slug, id] of Object.entries(owned)) {
    if (slug.length > 64 || !NICHE.test(slug) || typeof id !== 'string' || !UUID.test(id)) {
      throw new BridgeError(503, 'Invalid brand mapping');
    }
    result.set(slug, id.toLowerCase());
  }
  return result;
}

// RFC 9562 UUIDv5 with a private, stable namespace. The existing content_items
// primary key serializes simultaneous submissions without a second job table.
export async function contentId(scope: Scope): Promise<string> {
  const namespace = 'c013cd04615046d4920bafed84d9b039'.match(/../g)!.map(byte => parseInt(byte, 16));
  const name = new TextEncoder().encode([scope.owner_id, scope.niche_key, scope.brief_key].join('/'));
  const input = new Uint8Array(namespace.length + name.length);
  input.set(namespace); input.set(name, namespace.length);
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-1', input)).slice(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50; bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

async function readBody(req: Request): Promise<Record<string, unknown>> {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type') ?? '')) throw new BridgeError(415, 'Expected application/json');
  if (Number(req.headers.get('content-length')) > MAX_BODY) throw new BridgeError(413, 'Request too large');
  const reader = req.body?.getReader();
  if (!reader) throw new BridgeError(400, 'Expected a JSON object');
  const chunks: Uint8Array[] = [];
  let count = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    count += value.length;
    if (count > MAX_BODY) { void reader.cancel(); throw new BridgeError(413, 'Request too large'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(count);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  try {
    const value = JSON.parse(new TextDecoder().decode(bytes));
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch { /* Return the same client error for any malformed JSON. */ }
  throw new BridgeError(400, 'Expected a JSON object');
}

function json(body: unknown, status: number) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function handleBrief(req: Request, mapping: string | undefined, store: BriefStore): Promise<Response> {
  try {
    const posting = req.method === 'POST';
    if (!posting && req.method !== 'GET') throw new BridgeError(405, 'Method not allowed');
    const raw = posting ? await readBody(req) : Object.fromEntries(new URL(req.url).searchParams);
    if (!posting && Object.keys(raw).length === 1 && 'owner_id' in raw) {
      return json({ niches: Array.from(routesFor(uuid(raw.owner_id, 'owner_id'), mapping).keys()).sort() }, 200);
    }
    const scope = parseScope(raw);
    const projectId = routesFor(scope.owner_id, mapping).get(scope.niche_key);
    if (!projectId) throw new BridgeError(403, 'This owner and niche are not connected');
    const accepted = ['owner_id', 'niche_key', 'brief_key', ...(posting ? ['item_id', 'product_name', 'direction', 'due_date', 'hook', 'cta'] : [])];
    if (Object.keys(raw).some(key => !accepted.includes(key))) throw new BridgeError(400, 'Unrecognized field');
    const id = await contentId(scope);
    let created = false;
    let itemId: string | null = null;
    if (posting) {
      const b = parseBrief(raw, scope);
      itemId = b.item_id;
      created = (await store.insert({ id, project_id: projectId, title: b.product_name, format: 'short', stage: 'idea',
        hook: b.hook, cta: b.cta, due_date: b.due_date, brief: { summary: b.direction,
          lotpulse: { item_id: b.item_id, brief_key: scope.brief_key, niche_key: scope.niche_key } },
      })) === 'created';
    }
    const row = await store.find(projectId, id);
    if (!row || row.origin?.brief_key !== scope.brief_key || row.origin?.niche_key !== scope.niche_key) {
      throw new BridgeError(posting ? 409 : 404, posting ? 'Brief identity conflicts with an existing record' : 'Brief not found');
    }
    if (itemId && itemId !== row.origin.item_id) throw new BridgeError(409, 'This brief belongs to a different item');
    const placements = await store.placements(projectId, id);
    return json({ content_id: row.id, stage: row.stage, created, placements }, created ? 201 : 200);
  } catch (error) {
    return error instanceof BridgeError ? json({ error: error.message }, error.status) : json({ error: 'Content Studio is unavailable' }, 503);
  }
}
