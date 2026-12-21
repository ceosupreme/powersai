import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { asTime, extractFields, safeHeaders } from "./extract.ts";

Deno.test("reads a nested post notice with several accounts", () => {
  const f = extractFields({ event: "post.published", data: { uuid: "abc-123", scheduled_at: "2026-12-22 17:00:00",
    published_at: "2026-12-22T17:00:05Z", accounts: [
      { name: "Big Paws Club", provider: "facebook_page", external_url: "https://facebook.com/1/posts/2" },
      { name: "bigpawsclub", provider: "instagram", external_url: "https://instagram.com/p/x" }] } });
  assertEquals(f.event, "post.published");
  assertEquals(f.content360_post_id, "abc-123");
  assertEquals(f.account_name, "Big Paws Club, bigpawsclub");
  assertEquals(f.platform, "facebook_page, instagram");
  assertEquals(f.published_at, "2026-12-22T17:00:05.000Z");
  assertEquals(f.post_url, "https://facebook.com/1/posts/2, https://instagram.com/p/x");
  assertEquals(f.error_text, null);
});

Deno.test("reads a flat failed notice and its error", () => {
  const f = extractFields({ type: "Publishing Post Failed", post_id: 991, account_name: "So San Diego", platform: "tiktok",
    scheduledAt: 1798000000, message: "Token expired" });
  assertEquals(f.content360_post_id, "991");
  assertEquals(f.account_name, "So San Diego");
  assertEquals(f.platform, "tiktok");
  assertEquals(f.error_text, "Token expired");
  assertEquals(f.scheduled_at, new Date(1798000000 * 1000).toISOString());
});

Deno.test("an account notice does not invent a post id", () => {
  const f = extractFields({ event: "account.added", data: { id: 7, name: "Sun Run Travel", provider: "youtube" } });
  assertEquals(f.content360_post_id, null);
  assertEquals(f.account_name, "Sun Run Travel");
  assertEquals(f.platform, "youtube");
});

Deno.test("unknown shapes give empty columns instead of failing", () => {
  for (const body of [null, "hello", 42, [1, 2], {}, { a: { b: { c: [] } } }]) {
    const f = extractFields(body);
    assertEquals(f.content360_post_id, null);
    assertEquals(f.scheduled_at, null);
  }
  assertEquals(extractFields(null, { "x-webhook-event": "Post Deleted" }).event, "Post Deleted");
  assertEquals(asTime("not a date"), null);
  assertEquals(asTime(5), null);
});

Deno.test("sensitive headers are left out, signature headers kept", () => {
  const h = safeHeaders(new Headers({ Authorization: "Bearer x", Cookie: "a=b", "X-Api-Key": "k", "X-Auth-Token": "t",
    "X-Signature": "sha256=abc", "Content-Type": "application/json", "User-Agent": "Content360" }));
  assertEquals(Object.keys(h).sort(), ["content-type", "user-agent", "x-signature"]);
});
