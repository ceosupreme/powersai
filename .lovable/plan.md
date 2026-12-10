# Create content: one place to pick, make and follow a piece

Scope approved by the owner on December 10, 2026: Parts 1 and 2 in one build. Parts 3 and 4 (guided new-piece steps on a phone, full label sweep) are not built now. Nothing is published; it stays in preview for his phone check.

## What I checked today (December 10)
- Long-video pick cards appear only in the Plan the week strip in Waiting on me, and only while their pick-by time is ahead. A pick only saves the choice; the maker's job is written only by the lock run, which is off.
- 20 long-video slots exist (10 brands, December 12 and 19), each with 3 options carrying tool and cost. None was picked. The 10 for December 12 passed pick-by on December 7 and are still open.
- Idea bank: 1,790 of 1,829 ideas have a saved prompt. Long videos: 155 with a prompt, 61 with a tool and cost.
- The hold setting is only stamped onto the job as a note. Nothing in HQ acts on it when a video comes back.
- Big Paws Club "Christmas Music for Big Dogs": the piece is still marked as an idea, planned for December 18. Its two jobs are both new: Muse's first step, and Claude's assembly as its child. Both carry the hold.
- HQ's "is there already a piece for this brand, day and kind" check looks for a piece with that post day, past the idea stage, in a matching format. Ideas carry one date field (the planned day); no separate make-by or publish-by field exists today.
- 27 daily slots picked by Muse or ChatGPT themselves sit open past their time. Left alone.
- Brand page reorganization: no conflict.

## What the owner sees, on a phone

**Getting there.** "Create" as the fourth button in the bottom bar, "Create content" at the top of the side menu, a large button on the Dashboard, and one on each brand's Content section with the brand already chosen. It is the existing Content Studio page, renamed and reordered.

**Screen 1: What are you making?**
- Brand picker (remembers the last one; helpers see only their brands).
- Six large tiles, two per row: Long video, Short or Reel, Picture post, Carousel, Blog article, Product. Each shows how many are ready. No Daily post tile.
- "Being made now" for this brand underneath.
- Product opens the existing Make a product run.

**Screen 2: Ready to make.**
- Up to three cards, best first: ideas the planner recommended for an upcoming day (with the reason), then the highest-scored. "Show more ready ideas" opens the rest with search.
- Each card: title, "Why this one", outline (tap to open), thumbnail ideas, "Made by [maker] with [tool]", the cost exactly as saved on the idea, and the post day. If the idea already has a planned day, it shows as "Planned for".
- Button: **"Make this"**.
- Long-video ideas with no saved tool and cost sit under "Needs a cost first" with "Open the plan", which opens the piece in the existing Studio steps.
- "Start a new one" opens the existing Studio steps unchanged.

**Screen 3: Confirm.**
- Every long video, always: "Make [title]? [Maker] will make it with [tool]. Cost: [as saved]. Posts [day]. The finished video comes back to Waiting on me for your look before it is scheduled." The post day can be changed here; the suggestion is the brand's next long-video day, and any day from today on is allowed. Buttons: "Yes, make it" and "Not now".
- Other kinds: one tap, with Undo for a few seconds. The post day is shown on the card and can be changed there first.

**Screen 4: What happened.**
The card becomes "Being made by [maker] · sent 2:14 PM · you approved [tool], [cost]", then where the finished file will appear: Waiting on me (held long videos) or the brand's Content → Scheduled. Links: "Open the job" and, until the maker starts, "Cancel".

**Being made now** lists every piece with an open job on the job board, however it was started. The Big Paws Christmas video appears there with both steps (Muse, then Claude). Its jobs and its record are not changed.

**Helpers (Emily, Atoy).** On a piece with no saved cost, Make works as above. On anything with a cost, and on every long video, the button reads "Ask the owner to approve". That puts one approval card in Waiting on me showing tool, cost and day. His Approve sends the job and records his spend yes; "Not now" closes it and tells the helper.

**Waiting on me.** The Plan the week strip is gone. A finished held long video appears as one approval card with the finished file: Approve or Ask for changes.

## Reuse, change, retire

**Reuse as is:** idea bank and saved prompts; slot records, options and settings; Who makes what; the job board and its task sheet; Waiting on me approval cards; brand Content section; Production Board and its calendar; product runs; the Studio's six steps and templates.

**Change:**
- Content Studio opens on brand, kind and Ready to make. Menu label "Create content". Same address.
- One new backend action, "make this piece". It checks the person may act for the brand, records approval and spend (tool, cost, day, time, person) on the job and in the slot history, writes the job to the maker right then, sets the post day and moves the piece out of Ideas. It shares one job writer with the lock run, so the lock behaves exactly as now when the owner turns it on. A second tap finds the first job and does not write another.
- **Daily kinds take the day's slot.** A Make on a Picture post, Short or Reel, or Carousel takes that brand's slot for that day and kind. If an agent job for that day and kind is already open, the made piece is attached to that job rather than a second job being written. If a different piece already exists for that day and kind, the button says so and offers the next free day.
- **The hold becomes real.** When the last open job for a held long video finishes (not an earlier step), the piece moves to review, one approval card appears in Waiting on me, and HQ refuses to record the piece as scheduled or published until he approves. This also covers the Big Paws video: the card appears once, after Claude's assembly. Turning the hold off restores the December 3 rule.

**Retire:** the Plan the week strip with Plan further and Keep all recommended (the backend functions stay for the planner). Daily picking as a separate step: recommended ideas simply come first under Ready to make.

**The ten December 12 cards:** closed with a history note, "not picked by December 7". Their ideas stay in the bank and under Ready to make. December 19 cards untouched.

**Not touched:** the lock schedule, the agents' standing daily jobs, makers, the 27 agent-picked slots, the two Big Paws jobs, the Studio's guided steps and its "Request the production package" button (Part 3), public pages.

## What can and cannot be guaranteed on "one piece per day"
HQ's side is guaranteed and tested: after a Make, HQ's own check for that brand, day and kind returns the made piece, the slot shows it, the lock run adopts it without writing a job, and an already-open agent job for that day is reused. What I cannot verify from here is how each agent's standing job performs its check, because those instructions run outside HQ's code and must not change. If an agent checks through HQ's function or looks for a dated piece past the idea stage, it finds the made piece. If one checks some other way (for example, only its own earlier job rows), a second piece is possible. I will name in my report exactly which records a standing job must look at, so the owner can confirm against the agents' instructions without changing them.

## Honest limits
- The job is on the board the moment he taps. When the maker starts depends on that agent's own check-in.
- HQ can refuse its own schedule and publish records for a held video. It cannot stop someone posting outside HQ.

## Credits
| Part | What it delivers | Credits |
|---|---|---|
| 1 | Make action with tests, Create content landing (brand, kind, Ready to make), confirm with changeable day, helper approval path, entry points | 7-9 |
| 2 | Being made status, hold enforced on the last job, strip removed, December 12 cards closed, guide page updated | 4-5 |
| | **Total** | **11-14** |

This is within the 10 to 14 approved. The changeable day and the helper approval path are what moved the low end up by one. If it looks like passing 14 during the build, I stop and say so before continuing.

## Technical details
- Migration: `hq_make_piece(_piece uuid, _post_date date default null)`, security definer, `hq_slot_can_edit`, row lock, idempotent on any open job with that `content_item_id`. Non-admin callers on a piece with `generation_prompt.est_cost` present, or any long-video format, get an `action_items` approval card instead (existing approval-card kind, facts carry piece, tool, cost, day); a trigger on its approval calls the same writer with the approver recorded in `spend_approved`. Cost is shown and stored as the saved text, never parsed.
- `hq_slot_write_job` extracted from `hq_lock_due_slots`; both call it. `hq_cancel_made_piece` for Undo while the job is `new`.
- Slot handling: find or create the `content_slots` row for brand, day, kind; set `chosen_piece_id`, `chosen_by='owner'`, `state='job_sent'`, `job_id`; set `content_items.due_date` and move stage past `idea` so `hq_slot_existing_piece` returns it; reuse `hq_slot_find_open_job` before inserting. Long video uses kind `youtube` with the chosen day.
- Hold: trigger on `agent_handoffs` reaching a finished status where `spec.hold_for_owner_review` is true, the setting is on, and no other job for that `content_item_id` is `new`, `claimed` or `active`: stage `review`, one approval card (unique per piece). Guard on `content_placements` blocks `scheduled` and `published` for that piece until the card is approved; tested alongside the `hq_daily_post_status` triggers.
- Data fix: ten December 12 `youtube` slots set to `expired` with a history entry; nothing deleted.
- Kind to format: long video = `long_form`, `video` with an outline; Short or Reel = `reel`, `short`; picture = `post` (not `daily_post` purpose); carousel = `carousel`; blog = `article`.
- Front end: new `CreateHome`, `ReadyToMake`, `BeingMade` components in `ContentStudio.tsx`'s landing; `useReadyIdeas` (paginated, RLS); rules in `src/lib/createContent.ts`; `PlanTheWeekStrip` removed from `WaitingOnMe.tsx`; `ownerNav.ts` label and `PHONE_PRIMARY`; `src/content/guide/46-content-studio.md` updated; AGENTS.md rule added.
- Tests (`scripts/tests/content-slots.test.mjs` plus unit tests): one job with `spend_approved` per tap; second tap writes none; made daily piece is returned by `hq_slot_existing_piece` and adopted by the lock run with no job; open agent job reused; helper paid request makes a card and approval sends the job; hold fires only after the last of two jobs and blocks scheduling; changed post day saved; cancel; lock run output unchanged.
