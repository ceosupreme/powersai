# Keeping HQ records in step (five fixes)

Plan only. Nothing is changed until the owner approves. No public website pages are touched. Agents keep sending exactly what they send today; every fix accepts today's payloads.

## What I checked (Dec 2 2026)
- 172 result rows are for our own posts, and 137 of them have no post attached.
- The Content Studio worker reads only an active `brand_rules` card plus the shared studio standard. It stops with "needs owner" when the rules card is missing. It never reads the production guide (`brand_content`) or the Start Here page.
- The knowledge base holds active and superseded versions of `brand_rules` and `brand_content`, plus active `brand_kit` cards.
- The mix view reads `result.review.mix_bucket`, or falls back to `spec.mix_bucket`, on finished social jobs.
- The status a person sees on a daily post is `brief.daily_post.post_status`. Agents can set it directly.

## Build order and credits

### 1. Results attach to their posts (about 3 to 4 credits)
- Add a database helper that reduces any post link to a platform plus post ID. It handles `/<page>/posts/<id>`, `/<id>`, `?story_fbid=`, `/p/`, `/reel/`, `/video/`, Threads, TikTok, Pinterest and YouTube links, and drops tracking parts and trailing slashes.
- Add a trigger that runs before a result row for our own posts is saved or changed, but only when its link or brand changes and the post fields are empty. It looks for a published placement with the same platform, the same post ID **and the same brand**. It fills in both the placement and its content item only when there is exactly one match. With no match, or more than one, the row stays unlinked. It never guesses.
- Run a one-time catch-up over the 137 rows in the same database change, then report how many attached and list the rest by reason.
- Tests: the two Facebook formats match; another brand's identical ID does not attach; an ambiguous link stays empty; a link that is already set is not overwritten.
- Risk: some platforms' links carry no post ID (for example, share links). Those rows stay unlinked and appear in the report. I won't guess them.

### 2. Content Studio worker runs for any brand with a current kit (about 2 to 3 credits)
- The worker's gate becomes: an active brand kit, plus an active production guide (`brand_content`) or an active rules card. The shared studio standard is still required.
- Its context adds the production guide and the shared page tagged `key:content_standard_start_here`. The rules card is added when one exists. Only the newest active version of each is used.
- The bounded size limit and the claim-to-source checks stay. If the larger context goes over the limit, the run still stops with the same "shorten" message. It is never silently cut.
- Saved run context records which guide, Start Here page and rules card were used.
- Update the worker tests, then deploy only `content-studio-run`.
- Risk: long production guides could push some runs over the size limit. The test run will show whether any of the 16 brands hit it.

### 3. The document shelf shows current documents (about 1 to 2 credits)
- The shelf reads `brand_kit`, `brand_content`, `brand_rules` and `document`. By default it shows only active rows.
- A "Show older versions" switch lists superseded and archived rows, marked "History" with their version and date.
- This is a screen-only change in the brand workspace data hook, with one small test of the filter rule.

### 4. Every finished social job records its mix type (about 2 to 3 credits)
- Nothing is blocked: the existing review-score check stays exactly as it is, and no new requirement is added.
- When a social job is marked done, a trigger fills in `result.review.mix_bucket` if it is missing, in this order:
  1. A tag already on the job (`spec.mix_bucket`, or `mix`/`mix_type` spellings).
  2. The linked content item's saved purpose (the purpose used by the 28-day mix).
  3. Otherwise `unknown`.
- The value is lowercased and checked against the six types. Anything else becomes `unknown`, and the agent's original word is kept beside it.
- Agent Desk shows a small "Mix: pick one" chip on finished jobs marked `unknown`, so the owner can set it with one tap through an admin-checked database action.
- Run a one-time catch-up over the 117 untagged finished jobs.
- What could go wrong for agents:
  - Agents may later see a `mix_bucket` they didn't write. It sits inside `result.review`, which they already write, so their own field always wins when present.
  - The trigger must not stop a done update. Any failure inside it is caught and the row saves untagged.
  - Guessed tags can be wrong. Only saved tags or saved purposes are used, never AI guesses, and `unknown` shows as a gap in the mix rather than skewing it.
  - Agent instructions should ask them to send `mix_bucket`. This is a request only, never enforced.

### 5. Daily post status matches its placements (about 2 to 3 credits)
- Add one shared rule, in the database and mirrored in `dailyPosts.ts`:
  - **Posted** when every non-withdrawn placement is published.
  - **Partly posted** when some are published. The card says what's left, for example "Left: Threads, TikTok".
  - Otherwise the post keeps its waiting, almost ready, ready or scheduled state.
- A trigger on placement changes, plus a check on the content item, recomputes `post_status`. When an agent writes `posted` but placements are still open, it saves as partly posted. Today's payloads still save; only the stored word is corrected.
- One-time catch-up for the four affected posts.
- The Posts list, Agent Desk and brand counts read the shared rule. "Partly posted" counts as not done in Waiting counts.
- Tests: all published gives Posted; three of seven gives Partly posted with the remaining names; withdrawn placements are ignored; Undo still restores the prior state.

## Total
About 10 to 15 credits. Build in the order 1, 5, 4, 2, 3, which puts the data fixes first and the screen-only fix last. I'd stop and report after each database change.

## Technical notes
- Four additive migrations, one each for 1, 4 and 5 plus one admin RPC for setting the mix tag. No columns are dropped and no required fields are added. Catch-ups run inside the same migrations.
- Triggers are `BEFORE INSERT/UPDATE` with narrow `WHEN` clauses, so they're cheap, and exception-safe where noted.
- `hq_upsert_daily_post` and the shared Mark posted/Undo keep working. The status trigger runs after them, and published still requires a URL.
- Live function definitions are read with `pg_get_functiondef` before any change. The architecture rules in AGENTS.md get the new status and linking rules.
