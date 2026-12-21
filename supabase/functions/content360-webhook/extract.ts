// Best-effort reading of a Content360 notice. The payload shape is not confirmed yet,
// so every field is optional and the raw body is always saved beside these.
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const clip = (s: string, max = 2000) => (s.length > max ? s.slice(0, max) : s);

/** First non-empty value for any of the keys, nearest level first (breadth-first, bounded). */
export function deepFind(root: unknown, keys: readonly string[], maxDepth = 5): unknown {
  const wanted = new Set(keys.map((k) => k.toLowerCase()));
  let level: unknown[] = [root];
  for (let depth = 0; depth <= maxDepth && level.length; depth++) {
    const next: unknown[] = [];
    for (const node of level) {
      if (Array.isArray(node)) { next.push(...node.slice(0, 50)); continue; }
      if (!isObj(node)) continue;
      for (const key of keys) {
        for (const [k, v] of Object.entries(node)) {
          if (k.toLowerCase() === key.toLowerCase() && v !== null && v !== undefined && v !== "" &&
            !(Array.isArray(v) && v.length === 0)) return v;
        }
      }
      for (const [k, v] of Object.entries(node)) if (!wanted.has(k.toLowerCase())) next.push(v);
    }
    level = next;
  }
  return undefined;
}

function asText(v: unknown): string | null {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "string") return clip(v.trim()) || null;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (isObj(v)) {
    const name = v.name ?? v.title ?? v.label ?? v.message ?? v.username;
    if (typeof name === "string" && name.trim()) return clip(name.trim());
  }
  try { return clip(JSON.stringify(v)); } catch { return null; }
}

export function asTime(v: unknown): string | null {
  if (v === null || v === undefined || v === "") return null;
  let date: Date;
  if (typeof v === "number") date = new Date(v < 1e12 ? v * 1000 : v);
  else if (typeof v === "string" && /^\d{10,13}$/.test(v.trim())) { const n = Number(v); date = new Date(n < 1e12 ? n * 1000 : n); }
  else if (typeof v === "string") date = new Date(v.trim());
  else if (isObj(v)) return asTime(v.date ?? v.datetime ?? v.iso ?? v.value);
  else return null;
  const t = date.getTime();
  // Outside a sane window means we misread the field; leave the column empty.
  if (!Number.isFinite(t) || t < Date.UTC(2000, 0, 1) || t > Date.UTC(2100, 0, 1)) return null;
  return date.toISOString();
}

const uniqueJoin = (values: (string | null)[]) => {
  const list = [...new Set(values.filter((v): v is string => !!v))];
  return list.length ? clip(list.join(", ")) : null;
};

export type Content360Fields = {
  event: string | null; content360_post_id: string | null; account_name: string | null; platform: string | null;
  scheduled_at: string | null; published_at: string | null; post_url: string | null; error_text: string | null;
};

const EVENT_HEADERS = ["x-content360-event", "x-webhook-event", "x-event-type", "x-event-name", "x-event", "x-mixpost-event"];

export function extractFields(body: unknown, headers: Record<string, string> = {}): Content360Fields {
  const empty: Content360Fields = { event: null, content360_post_id: null, account_name: null, platform: null,
    scheduled_at: null, published_at: null, post_url: null, error_text: null };
  const headerEvent = EVENT_HEADERS.map((h) => headers[h]).find((v) => v && v.trim());
  if (!isObj(body)) return { ...empty, event: headerEvent ? clip(headerEvent.trim(), 200) : null };

  const rawEvent = body.event ?? body.event_type ?? body.eventType ?? body.event_name ?? body.eventName ??
    body.type ?? body.action ?? body.topic ?? body.trigger;
  const event = (typeof rawEvent === "string" && rawEvent.trim()) ? clip(rawEvent.trim(), 200)
    : isObj(rawEvent) ? asText(rawEvent.name ?? rawEvent.type) : headerEvent ? clip(headerEvent.trim(), 200) : null;

  const data = isObj(body.data) ? body.data : isObj(body.payload) ? body.payload : body;
  const post = isObj(data.post) ? data.post : isObj(body.post) ? body.post : null;
  const aboutPost = !!post || /post/i.test(event ?? "");
  const holder = post ?? data;

  const accounts = [holder.accounts, data.accounts, holder.account, data.account, body.account, holder.page, data.page]
    .flatMap((v) => (Array.isArray(v) ? v : isObj(v) ? [v] : [])).filter(isObj).slice(0, 25);
  // An account notice describes the account itself.
  const subjects = accounts.length ? accounts : (!aboutPost && /account/i.test(event ?? "") ? [data] : []);

  const explicitPostId = deepFind(body, ["post_id", "postId", "post_uuid", "postUuid"]);
  const postId = explicitPostId ?? (aboutPost ? (holder.uuid ?? holder.id) : undefined);

  const account_name = asText(deepFind(body, ["account_name", "accountName", "page_name", "pageName"])) ??
    uniqueJoin(subjects.map((a) => asText(a.name ?? a.username ?? a.title ?? a.handle)));
  const platform = uniqueJoin(subjects.map((a) => asText(a.provider ?? a.platform ?? a.network ?? a.type))) ??
    asText(deepFind(body, ["platform", "provider", "network", "social_network", "socialNetwork", "channel"]));
  const post_url = uniqueJoin(subjects.map((a) => asText(a.external_url ?? a.post_url ?? a.permalink))) ??
    asText(deepFind(body, ["post_url", "postUrl", "external_url", "externalUrl", "permalink", "published_url", "publishedUrl", "post_link", "link", "url"]));
  const failed = /fail|error/i.test(event ?? "");
  const error_text = uniqueJoin(subjects.map((a) => asText(a.errors ?? a.error ?? a.error_message))) ??
    asText(deepFind(body, ["error_message", "errorMessage", "error", "errors", "failure_reason", "failureReason", "reason",
      ...(failed ? ["message"] : [])]));

  return {
    event,
    content360_post_id: asText(postId),
    account_name, platform,
    scheduled_at: asTime(deepFind(body, ["scheduled_at", "scheduledAt", "scheduled_time", "scheduledTime", "scheduled_for", "scheduledFor", "schedule_time", "scheduled_date", "publish_at", "publishAt"])),
    published_at: asTime(deepFind(body, ["published_at", "publishedAt", "published_time", "publishedTime", "published_date", "posted_at", "postedAt"])),
    post_url, error_text,
  };
}

const DROPPED_HEADER = /^(authorization|proxy-authorization|cookie|set-cookie|apikey)$|token|secret|password|api-?key|credential/i;

/** Request headers safe to keep. Signature headers stay: they are needed to verify a notice later. */
export function safeHeaders(headers: Headers): Record<string, string> {
  const out: Record<string, string> = {};
  let kept = 0;
  headers.forEach((value, name) => {
    const key = name.toLowerCase();
    if (DROPPED_HEADER.test(key) || kept >= 60) return;
    out[key] = clip(value, 1000);
    kept++;
  });
  return out;
}
