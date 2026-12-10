# Create content: one place to pick, make and follow a piece

## What I checked today (December 10)
- Long-video pick cards appear only in the Plan the week strip in Waiting on me, and only for slots whose pick-by time is still ahead. Long videos close 5 days ahead; the strip shows 3 days unless Plan further is pressed. Confirmed in the code.
- 20 long-video slots exist (10 brands, December 12 and 19), each with 3 options carrying tool and cost. None was picked by the owner. The 10 for December 12 passed pick-by on December 7 and are still open.
- A pick only saves the choice. The maker's job is written only by the lock run, and the hourly schedule runs slot creation only. So a tap starts nothing.
- Idea bank: 1,829 ideas, 1,790 with a saved prompt. Long videos: 155 with a prompt, 68 with an outline and thumbnails, 61 with a tool and cost.
- Content Studio's last step ("Request the production package") has never been used; only 3 Studio requests exist, all research or draft.
- New finding: the "Hold agent-made long videos" setting is only stamped onto the job as a note. Nothing in HQ enforces it when a video comes back. Part 2 fixes that.
- New finding: 27 daily slots (video and picture) were picked by Muse or ChatGPT themselves and sit open past their time. I would leave them alone.
- Brand page reorganization (Today, Content, Revenue, Audience, Setup): no conflict. This plan adds one button to its Content section and leaves the rest as is.

## What the owner sees, on a phone

**Getting there.** A "Create" button in the bottom bar (fourth button), "Create content" at the top of the side menu, a large "Create content" button on the Dashboard, and the same button on each brand's Content section (brand already chosen). It is the existing Content Studio page, renamed and reordered, not a new page.

**Screen 1: What are you making?**
- Brand picker at the top (remembers the last one; helpers see only their brands).
- Six large tiles, two per row: Long video, Short or Reel, Picture post, Carousel, Blog article, Product. Each tile shows "4 ready to make" or "None ready yet".
- Below: "Being made now" for this brand (see Screen 4).

**Screen 2: Ready to make (brand + kind).**
- Up to three cards, best first. Ideas the planner already recommended for an upcoming day come first with their reason, then the highest-scored ideas.
- Each card: title, "Why this one", outline (tap to open), thumbnail ideas, "Made by Muse with [tool]", "About [cost]", and the day it would post.
- One button per card: **"Make this · about $X"** (or "Make this" when there is no cost).
- "Show more ready ideas" opens the rest, searchable.
- Long-video ideas without a tool and cost are listed under "Needs a cost first" with the button "Finish the plan", which opens the guided steps. No Make button without a named tool and cost.
- Second choice, same screen: **"Start a new one"** (Screen 5).
- Product keeps its existing flow: the tile opens the current Make a product run.

**Screen 3: Confirm (only when it costs money).**
"Make [title]? Muse will make it with [tool], about [cost]. The finished video comes back to Waiting on me for your look before it is scheduled." Buttons: "Yes, make it" and "Not now". Free kinds skip this and show an Undo for a few seconds.

**Screen 4: What happened.**
The card turns into: "Being made by Muse · sent 2:14 PM · You approved [tool], about [cost]". Under it: "The finished file will appear in Waiting on me" (long videos while the hold is on) or "on [brand] → Content → Scheduled" (everything else). Links: "Open the job" (Agent Desk) and "Cancel" while the maker has not started. The same piece shows under Being made now on Screen 1 and under In production on the brand page.

**Screen 5: Start a new one (the guided steps).**
- Type the idea, or pick a format template for that kind (the VidSaga-style shelf, filtered to the kind chosen).
- The six Studio steps become one step at a time: "Step 2 of 6 · Research", with Back and Next. No grid of step buttons, no side column on a phone.
- Steps already covered are skipped: an idea with a saved prompt opens at the last step with "Research and prompt are already done".
- The last step's button becomes the same "Make this" as Screen 2, replacing "Request the production package".

**Waiting on me.** The Plan the week strip is removed. Finished long videos waiting for his look appear there as approval cards (Approve, Ask for changes), like other approvals.

## Reuse, change, retire

**Reuse as is:** idea bank and saved prompts; slot records, options and settings; Who makes what; Agent Desk job board and task sheet; Waiting on me approval cards; brand Content section; Production Board and its Next 7 days calendar; product runs; Studio steps, templates and save rules.

**Change:**
- Content Studio opens on brand, kind and Ready to make instead of the format shelf and one long list. Menu label becomes "Create content". Same address, so old links work.
- One new backend action, "make this piece": checks the person may act for the brand, records the approval and spend (tool, cost, time, person) on the job and in the slot history, writes the job to the maker right then, and moves the piece to In production. It uses the same job wording and duplicate check as the lock run by sharing one job writer, so the lock, when the owner turns it on, behaves exactly as now.
- A long video made this way takes the brand's next long-video day that is at least 5 days out.
- The hold becomes real: when a held long video's job is finished, the piece goes to review, an approval card appears in Waiting on me, and HQ refuses to record it as scheduled or published until he approves. Turning the hold off restores the December 3 rule.

**Retire:**
- The Plan the week strip in Waiting on me, with Plan further and Keep all recommended. Daily picks are not a separate step any more: the planner's recommended ideas are simply first under Ready to make, and the calendar stays on the brand's Scheduled view and the Production Board.
- The "Request the production package" button.
- The "Tap to pick" wording on long videos.

**The ten December 12 cards:** closed as "not picked by December 7", with a history note. Their 30 ideas stay in the bank and show under Ready to make. The December 19 cards stay; their options appear at the top of Ready to make.

**Not touched:** the lock schedule, the agents' standing daily jobs, makers, the 27 agent-picked slots, daily post rules, public pages. Nothing is published.

## What I would do differently, and why
1. **Rename the Studio rather than add a page.** A new Create page beside Content Studio would be a third board.
2. **Drop daily picking instead of moving it.** With the lock off, a daily pick does nothing, which is the same dead end. Recommended ideas showing first, each with a Make button, does the same job.
3. **Confirm only when money is spent.** One extra tap on paid items protects against a thumb slip; free items stay one tap with Undo.
4. **No Make button without a named tool and cost on long videos.** That keeps the tap a true spend yes.
5. **Honest limit:** the job is on the Agent Desk board the moment he taps. When the maker starts it depends on that agent's own check-in; HQ cannot wake an agent (the urgent lane was planned, not built).

## Build order and credits

| Part | What it delivers | Credits |
|---|---|---|
| 1 | Working Make button: the "make this piece" action with tests, Create content opening on brand, kind and Ready to make, confirm sheet, entry points (bottom bar, menu, Dashboard, brand Content) | 6-8 |
| 2 | What happened next and clean-up: Being made status, hold enforced with approval card, strip removed from Waiting on me, December 12 cards closed | 4-6 |
| 3 | Guided new piece on a phone: one step at a time, skip finished steps, template shelf by kind, last step is Make | 4-6 |
| 4 | Guide pages and glossary, label sweep, helper and 380px checks | 2-3 |
| | **Total** | **16-23** |

Part 1 alone gives the owner a working Make button. Parts 2 and 3 can follow in either order.

## Decisions needed from the owner
1. **Helpers and spending:** may Emily and Atoy press Make on things that cost money, or should theirs come to you as an approval card first? (I suggest: free kinds yes, paid kinds come to you.)
2. **Daily text posts:** add "Daily post" as a seventh tile, or leave those to the agents' standing jobs? (I suggest leave them.)
3. **December 12 long-video cards:** close them and keep their ideas ready (suggested), or move them to December 19?
4. **Long-video post day:** next Saturday at least 5 days out, set for you (suggested), or ask you for the day each time?
5. **Bottom bar:** add Create as the fourth phone button (suggested), or keep it under More?

## Technical details
- Migration: `hq_make_piece(_piece uuid, _post_date date default null)` (security definer, `hq_slot_can_edit`, row lock, idempotent on an existing open job for the piece); extract the job-building block of `hq_lock_due_slots` into `hq_slot_write_job` and call it from both; `hq_cancel_made_piece` for Undo while the job is `new`. Slot linking: matching open slot option first, else next eligible slot of that kind, else a dateless job. Maker and backup from `content_slot_settings`, falling back to `generation_prompt.maker`; no maker means a disabled button with a link to Who makes what.
- Hold: trigger on `agent_handoffs` completion where `spec.hold_for_owner_review` is true and `app_config.hold_agent_long_videos` is on: set stage `review`, insert the existing approval-card kind of `action_items`; guard on `content_placements` blocks `scheduled`/`published` for that piece until approved. Checked against `hq_daily_post_status` triggers in tests.
- Data fix (migration): set the ten December 12 `youtube` slots to `expired` with a history entry; no option or idea rows deleted.
- Kind to format mapping: long video = `long_form`, `video`; Short or Reel = `reel`, `short`; picture = `post` (not `daily_post` purpose); carousel = `carousel`; blog = `article`; product = product templates.
- Front end: `ContentStudio.tsx` landing replaced by new `CreateHome` and `ReadyToMake` components; `useReadyIdeas` hook (paginated, RLS); `StudioEditor` gets a single-step phone layout; `PlanTheWeekStrip` removed from `WaitingOnMe.tsx`; `ownerNav.ts` label and `PHONE_PRIMARY`; rules in a new `src/lib/createContent.ts`; AGENTS.md rule added.
- Tests: extend `scripts/tests/content-slots.test.mjs` (tap writes one job with `spend_approved`, no duplicate on second tap, lock run unchanged, helper scope, hold blocks scheduling, cancel) plus unit tests for ranking and the cost rule.
