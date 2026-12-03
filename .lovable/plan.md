# Generations to make: a shot list inside Content production

## The idea in one line
Each content piece can carry a short list of "generations" (one image or one clip to make). The owner sees them on the brand's Content tab and on the Production Board as a filter, works the list top-down in Higgsfield, taps Copy prompt and Made, and the piece goes back to the agents by itself. No new board.

## What is reused (nothing built twice)
- Content pieces (`content_items`, brand = `project_id`) and their stages: the piece stays where it is; generations are attached, not a new stage.
- "What needs to be finished?" readiness check: gains one line, "Waiting on N generations".
- Finished-file links on a piece: a made generation's file is added there when "used".
- Brand Content tab and Production Board: get a "Generations" view / filter, not a new page.
- Waiting on me (Overview) and Portfolio cards: get the one count line.
- Agent Desk mailbox: the existing hand-off row is how a finished piece goes back to the agents.
- Brand Drive files view (`brand-drive`, with its safety passes): used to pick a result file.
- `brandPulse` / `ownerWork.ts` count rules: the new count lives there so all screens agree.

## Parts in build order

### Part 1 - Storage and agent write path (about 3-4 credits)
- New table `content_generations`: one row per thing to make, with `project_id` (brand), `kind` (image|clip), `what` (plain line), `prompt`, `size_or_length`, `suggested_tool`, `references` (json list: character card, brand look, Drive file id, link), `status` (to_generate|made|used|dropped), `result_url`, `result_drive_file_id`, `made_at/made_by`, `used_at`, `created_by_agent`, `notes`.
- Link table `content_generation_pieces` (generation <-> content piece, many-to-many), so one shot can serve several pieces and brands.
- Stored outside the brief, so brief replacement by agents or the weekly run cannot erase it.
- Access: same brand-assignment rules as the rest of the brand workspace; admins all; helpers only their brands. A shot shared across brands is visible to a helper only through their own brand's links.
- Tolerant tidy trigger (like `agent_handoffs_a_tidy`): trims text, lowercases kind/status, maps unknown status to to_generate, fills brand from the first linked piece, never rejects for missing optional fields.
- Agent functions (service + admin): `hq_generation_upsert(jsonb)` and `hq_generation_set_status(jsonb)`. Direct table writes also work; the function is the recommended path because it dedupes.
- Status moves recorded in a small history list on the row (who, when, from, to).

### Part 2 - Automatic status and hand-back (about 2-3 credits)
- Database trigger: when every non-dropped generation linked to a piece is made or used, it writes one Agent Desk row (to the piece's usual doer, defaulting to Claude) "Generations ready: finish and post", with the files listed. One row per piece, never repeated.
- When an agent attaches the file to the piece, the generation becomes used.
- "Release as is": an owner button and an agent function mark the piece's open generations dropped with a reason; recorded. Nothing ever blocks or holds a post; daily posts untouched.

### Part 3 - The owner's list on phone (about 4-5 credits)
- Brand Content tab: a "Generations" section, plus the same list for all brands on the Production Board (filter "Waiting on generations").
- Ordered by what an hour buys: generations that finish the most pieces first (a piece finishes when this is its last open shot), then best piece score (`quality_score`, then `idea_score`), then oldest.
- Each card: what to make, size/length, tool, references, "2 of 3 made" for its pieces, one-tap Copy prompt, Made button, optional link or Drive file pick.
- Select several and mark Made at once.
- Readiness check line on the piece.

### Part 4 - Counts on Overview and Portfolio (about 1-2 credits)
- "6 pieces waiting on 9 generations" on each brand Overview (Waiting on me area) and Portfolio card, opening the list. Shared counting in `brandPulse`.

### Part 5 - Guide and tests (about 1-2 credits)
- Update guide articles 26 (Content tab), 43 (Production Board), 21 (Overview), 47 (Agent Desk), glossary entries.
- Tests: tidy trigger with messy rows, dedupe, many-to-many finish, auto hand-off once, release-as-is, helper sees only own brands, ordering.

### Optional - Part 6 - Backfill helper (about 1 credit)
- A read-only list of the 90 Images/Video pieces with no generations, for agents to work through. The backfill itself is done by the agents with Part 1's function.

Total: about 11-16 credits (10-15 without Part 6).

## How agents write generations (shipping contract)

Create or update (dedupes by `generation_id`, else by same brand + same `what` while still open):
```text
select hq_generation_upsert('{
  "generation_id": null,
  "brand": "Big Paws Club",            -- name, slug or id
  "kind": "image",                     -- image | clip
  "what": "Golden retriever on beach at sunset, wide",
  "prompt": "paste-ready prompt ...",
  "size_or_length": "1080x1350",       -- or "8s 9:16"
  "suggested_tool": "Higgsfield",
  "references": [{"type":"character_card","label":"Max"},
                 {"type":"drive_file","id":"1AbC..."}],
  "piece_ids": ["<content_items.id>", "..."],
  "notes": "optional",
  "agent": "claude"                    -- claude | muse | chatgpt
}');
```
Status change:
```text
select hq_generation_set_status('{
  "generation_id": "...", "status": "made",     -- made | used | dropped | to_generate
  "result_url": "optional", "result_drive_file_id": "optional",
  "piece_id": "optional (for used)", "reason": "optional", "agent": "muse"
}');
```
Release a piece as is: `hq_generation_release_piece('{"piece_id":"...","reason":"...","agent":"claude"}')`.
Only `what` and one piece or brand are needed; everything else may be blank.

## Risks
- Agents may create near-duplicate shots with different wording; dedupe catches only exact matches, so the list may need occasional merging (an owner Merge action could come later).
- Cross-brand shots: a helper on one brand will see a shot's prompt even if it also serves another brand; the other brand's pieces stay hidden.
- Auto hand-off goes to the agent mailbox; if agents ignore those rows, pieces sit as "ready" - visible on Agent Desk Stuck.

## Questions only the owner can answer
1. When all shots are made, which agent should get the "finish and post" job by default: the piece's last doer, or always Claude?
2. Should "made" files from Higgsfield be expected in a fixed Drive folder per brand (for example a GENERATED folder), so agents always know where to collect them?
3. Should the shot list also show on Waiting on me, or only as the count line (to keep Waiting on me short)?
