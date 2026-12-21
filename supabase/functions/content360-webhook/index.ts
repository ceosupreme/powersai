// Content360 (app.content360.io) webhook receiver. Saves every notice as received in
// content360_webhook_events; matching to content_placements is a later step.
// The address is the credential: Content360 is configured with no secret, so the last
// path segment must hash to ADDRESS_KEY_SHA256. Only the hash lives in code.
import { createClient } from "npm:@supabase/supabase-js@2";
import { guardEdgeRequest } from "../_shared/auth-guard.ts";
import { readBoundedWebhookBody } from "../_shared/webhook-signature.ts";
import { extractFields, safeHeaders } from "./extract.ts";

const ADDRESS_KEY_SHA256 = "5196724b15dcf80d4e62d7e3374dc94ee3a0c7495637d2598a4b125e2fe600a0";
const MAX_BYTES = 262_144; // 256 KB

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
});
const hex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
const sha256 = async (bytes: Uint8Array) => hex(await crypto.subtle.digest("SHA-256", bytes));
function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Room for later: once the owner sets a Content360 secret (CONTENT360_WEBHOOK_SECRET) this records
 * whether a plain HMAC-SHA256 of the raw body matches a signature header. It never rejects, because
 * Content360's signing scheme is not confirmed; make it mandatory here once it is. */
async function signatureCheck(secret: string | undefined, headers: Record<string, string>, body: Uint8Array): Promise<boolean | null> {
  if (!secret) return null;
  const candidates = Object.entries(headers).filter(([name]) => name.includes("signature")).map(([, value]) => value.trim());
  if (!candidates.length) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, body);
  const asHex = hex(mac);
  const asB64 = btoa(String.fromCharCode(...new Uint8Array(mac)));
  return candidates.some((value) => {
    const bare = value.replace(/^sha256=/i, "");
    return sameText(bare.toLowerCase(), asHex) || sameText(bare, asB64);
  });
}

Deno.serve(async (req) => {
  const denied = await guardEdgeRequest(req, "content360-webhook");
  if (denied) return denied;
  const url = new URL(req.url);
  const addressKey = url.searchParams.get("k") ?? url.pathname.split("/").filter(Boolean).at(-1) ?? "";
  if (addressKey.length < 32 || addressKey.length > 128 ||
    !sameText(await sha256(new TextEncoder().encode(addressKey)), ADDRESS_KEY_SHA256)) {
    void req.body?.cancel().catch(() => {});
    return json({ error: "not_found" }, 404);
  }

  let bytes: Uint8Array | null;
  try { bytes = await readBoundedWebhookBody(req, MAX_BYTES); }
  catch { return json({ error: "invalid_body" }, 400); }
  if (!bytes) return json({ error: "payload_too_large" }, 413);

  // Postgres text cannot hold invalid UTF-8 or NUL; such a body is kept as base64 instead of dropped.
  let rawText: string | null = null;
  try {
    const decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    if (!decoded.includes("\u0000")) rawText = decoded;
  } catch { /* kept as base64 below */ }
  let parsed: unknown = null;
  if (rawText !== null && rawText.trim()) { try { parsed = JSON.parse(rawText); } catch { parsed = null; } }

  const headers = safeHeaders(req.headers);
  let fields = extractFields(null, headers);
  try { fields = extractFields(parsed, headers); } catch { /* unknown shape: raw body is still saved */ }

  const bodyHash = await sha256(bytes);
  const now = new Date();
  // Same body on the same UTC day is a retry. An empty body says nothing, so it is never merged.
  const dedupeKey = bytes.length ? `${bodyHash}:${now.toISOString().slice(0, 10)}` : `empty:${crypto.randomUUID()}`;
  let signatureValid: boolean | null = null;
  try { signatureValid = await signatureCheck(Deno.env.get("CONTENT360_WEBHOOK_SECRET"), headers, bytes); } catch { signatureValid = null; }

  const base = {
    raw_body: rawText,
    raw_body_base64: rawText === null ? btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join("")) : null,
    headers, body_sha256: bodyHash, dedupe_key: dedupeKey, signature_valid: signatureValid,
  };
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  let { error } = await sb.from("content360_webhook_events").insert({ ...base, ...fields, body: parsed });
  if (error && error.code !== "23505") {
    // A value the parsed columns cannot hold must not lose the notice: save the raw form alone.
    console.error(`[content360-webhook] parsed insert failed (${error.code ?? "unknown"}); saving raw only`);
    ({ error } = await sb.from("content360_webhook_events").insert({ ...base, event: fields.event }));
  }
  if (error?.code === "23505") {
    const { data: existing, error: readError } = await sb.from("content360_webhook_events")
      .select("id, delivery_count").eq("dedupe_key", dedupeKey).maybeSingle();
    if (readError || !existing) return json({ error: "storage_failed" }, 500);
    const { error: bumpError } = await sb.from("content360_webhook_events")
      .update({ delivery_count: existing.delivery_count + 1, last_received_at: now.toISOString() }).eq("id", existing.id);
    if (bumpError) console.error(`[content360-webhook] duplicate count update failed (${bumpError.code ?? "unknown"})`);
    return json({ ok: true, duplicate: true });
  }
  if (error) {
    console.error(`[content360-webhook] insert failed (${error.code ?? "unknown"})`);
    return json({ error: "storage_failed" }, 500); // Content360 retries on a failure
  }
  return json({ ok: true });
});
