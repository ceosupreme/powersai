# Outside review: Supreme Team HQ vs. the daily floor-post goal

This review covers only what I checked in the live database and the code on Dec 4, 2026. Nothing was changed. It brings in my two earlier plans ("cleared to publish" and "generations to make") at the points where they fit.

## Your numbers, checked
- **Confirmed:**
  - 231 tables, 156 functions and 115 channel records.
  - Content pieces: 307 idea, 269 ready, 68 design, 19 record and 13 published. The rest are small stages: 6 scheduled, 6 parked, 5 script, 2 edit and 1 thumbnail. 412 have no score.
  - Channel placements: 238 planned, 185 draft, 118 scheduled and 102 published, plus 26 withdrawn that you did not list.
  - Schedulers: 27 Content360, 13 Metricool, 4 manual, and 71 with none set (32 "none" plus 39 blank).
  - Jobs: 38 new and never picked up, 22 waiting on you, 13 failed.
- **Corrected:**
  - There are 145 triggers, not 159.
  - Project knowledge is not empty. The project has a 10.8 KB architecture rules file and a project rules list. They cover the code, not how content should be made.
- **Scheduled jobs:** there are 10, and you are right. Each one does setup scores, trend collect or ingest, log cleanup, the email queue sweeper, email stop conditions, weekly recovery report, checkout reconcile, lead stale sweep or weekly numbers. **None makes, scores, schedules or verifies a post.**
- **Posting tools:** no backend function talks to Metricool or Content360. Those names appear only in guide text and screen labels. The function `content-publish-automation` only fires a follow-up when a long-form piece is published. It does not post anything.

## A. Audit: flaws ranked by how much they block the floor

1. **Nobody owns the daily loop (blocks everything).** No scheduled job, no backend function and no state machine says "this channel needs today's post, it was made, cleared, scheduled and confirmed live, or someone retries". The 10 scheduled jobs prove it.
   - Your suspicion 3 is right. Suspicion 1 is mostly right: HQ is a record book that agents write into after the fact.
2. **Most channels cannot be posted to at all.** 71 of 115 have no scheduler, so the floor cannot reach them even if a post exists.
   - The goal "every active channel" is not defined in data. There is no active/inactive field the loop could count.
3. **Quality is self-graded.** The trigger `agent_handoffs_c_social_review` accepts any non-empty score. `hq_upsert_daily_post` stores whatever it is sent.
   - In the last 7 days, 156 of 156 maker scores were 81 or higher, while the independent check passed 14.
   - Suspicion 2 is right. My earlier clearance plan fixes exactly this.
4. **Layout and image quality are left to each agent.** There is no renderer and no layout library. The content templates table holds Content Studio recipes, not visual layouts.
   - That explains the repeated carousel image, the tiny text and the "words on a blank screen" videos.
   - Suspicion 4 is right.
5. **No duplicate or count guard per channel per day.** Daily posts allow several pieces per brand per day by design (Nov 27 change), and nothing caps one per channel.
   - Two agents with the same job can both write one. That explains the 3-a-day issue.
6. **Proof of posting is weak.** 102 published placements, but `post_results` mostly cannot attach: 137 of 172 results matched no published placement.
   - "Confirmed live" therefore depends on an agent pasting a link.
7. **Research is stored but never fed in.** Radar, trend watch and niche/format research live in tables and knowledge pages. The maker reads a brand kit and standards text, and no one-read "maker packet" pulls winning examples or research.
   - The Content Studio worker reads Start Here, the guide and the rules, but not research results.
8. **Rules drift.** Standards are prose in knowledge pages and brand-kit rules that any agent can edit. There is no owner-approved version and no record of who added a rule.
   - Suspicion 5 is right. Several standards pages overlap (content standard, quality gate, platform standards, best practice, visual/headline, hooks), and agents read different subsets.
9. **The idea backlog is unmanaged.** 307 ideas and 269 "ready" pieces are rotting, and many will never post. "Ready" means "the maker said so".
10. **Clutter.** The bar app (labor, shifts, logs, staff, Toast/7shifts functions and roughly 40 backend functions), the agency site and HQ share one project. This slows every change and confuses helpers, but it does not block the floor directly.

**Where your suspicions are wrong or overstated:**
- HQ is not only a library. Posting status, Mark posted, link matching, the Agent Desk and Drive streaming are real and reusable.
- The research pass was saved. It was simply never wired into making.

## B. If I built it from scratch

**Data, the minimum set:**
- Brand
- Channel: active, platform, posting route, daily quota
- Format: text, image+text, carousel or short video, with rotating layout templates
- Daily slot: channel + date, the unit of "did it post?"
- Piece and version: caption + media fingerprint
- Review: independent, with opened-file proof
- Posting attempt: route, time, response
- Live proof: URL + matched post id
- Exception: what failed and what was done

**The daily loop, owned by the backend:**
1. At 6 pm Pacific, a scheduled job creates tomorrow's slot for every active channel.
2. For each slot it builds a maker packet: kit, mix gap, winning examples, research for that platform and format, and the next layout in rotation.
3. A maker writes the copy. The images are rendered from layout templates with AI-generated art. The maker never hand-designs layout.
4. A different checker scores the exact version, opening the files through HQ.
5. Cleared pieces go to the posting route. Each route is a direct connection where possible, with an agent-driven browser as backup.
6. A verify job the next morning confirms the live URL and post id. If there is none, it retries on the backup route, then replaces the piece with a cleared text post.
7. The owner sees only the exceptions that remain after the retries.

The slot table makes duplicates impossible: one cleared piece per slot.

## C. Fix in place: shortest path, in phases

1. **Phase 1: the daily slot and the loop owner (about 6-8 credits).**
   - Add an active flag and posting route per channel, plus a daily slot record (channel + date) with one piece allowed per slot.
   - A scheduled job creates tomorrow's slots and a morning job marks each slot Posted, Missing or Failed from existing placements and links.
   - Missing slots become Agent Desk jobs, with a backup agent after a delay.
   - **You see:** one "Today's floor" line per brand and on the Portfolio, "24 of 31 channels posted, 3 retrying, 4 not connected". Duplicates stop.
2. **Phase 2: independent clearance (about 13-17 credits). This is my Dec 4 plan, unchanged.**
   - Covers version fingerprint, opened-file proof through brand-drive, compare-only replay (Dec 4 must clear 0 of 70), then switch on.
   - **You see:** Cleared, Not opened yet, Fix and check again, Held to tomorrow, Pulled by owner.
3. **Phase 3: one maker packet and one standard (about 4-6 credits).**
   - One backend read per brand, format and platform that returns:
     - the kit text
     - your decisions
     - winning examples measured by results
     - the matching research rows
     - the next layout
   - Merge the overlapping standards into one owner-approved standard with versions. Brand-kit rules show who added them, and agent-added rules start as "proposed" until you accept them.
   - **You see:** a "Rules" list per brand with proposed rules waiting for one tap.
4. **Phase 4: rendered layouts (about 8-12 credits).**
   - A small library of layouts per format: about 6 carousel layouts, 4 image-with-text and 3 short-video caption styles. Each uses brand colors and fonts.
   - A backend function renders the slides from text plus AI art. Rotation is tracked per channel, so no channel repeats a layout within N posts.
   - The art itself is generated outside HQ by agents (no paid service in HQ). The generations list from my Dec 3 plan becomes the top-tier lane later.
   - **You see:** readable, varied carousels with real hooks.
5. **Phase 5: posting routes and live proof (about 5-8 credits plus the provider's cost).**
   - A direct Metricool connection if your plan includes its API, which needs an account check. Content360 has no public API I could confirm, so it stays agent-driven with browser proof.
   - Live proof: the verify job matches each post's id, and the backup route covers failures.
   - **You see:** "confirmed live" counts that do not depend on pasted links.
6. **Phase 6: cleanup (about 3-5 credits).** Retire the items in E and archive stale ideas older than 60 days that never moved.

**Total:** about 39-56 credits. You see the biggest change after Phases 1 and 2 (about 19-25 credits).

## D. Inside the app vs. with outside agents

**Move inside HQ:**
- the daily slots and the schedule
- retry and backup routing
- duplicate guard
- clearance decision
- maker packet
- layout rendering
- live-proof matching
- exception list
- the Metricool posting call, if its API is available

**Keep outside, with the agents:**
- writing the copy (AI writing could also move inside through the built-in AI service if you prefer, which adds usage cost)
- making the AI images and video
- the independent review
- posting by browser on Content360
- research collection

**Honest limit:** agents act with full database rights. HQ can make every rule visible and refuse to mark anything Cleared or Posted without proof, but it cannot physically stop an agent posting outside HQ.

## E. Delete, merge or retire
- **Retire the bar app routes and functions:**
  - pages: labor, operations, guest-experience, sales, insights, logs, staff, employees, shifts
  - backend functions: Toast, 7shifts, inventory CSVs, Sculpture, scoring, briefings
  - Do this only if no venue still uses them. That is question 1.
- **Merge** the overlapping standards pages into one versioned standard, keeping the platform pages as reference.
- **Merge** /content, /production-board and the Posts views around the daily slot, so there is one list per brand.
- **Keep:** the Agent Desk, brand-drive, Posts and Mark posted, link matching, Content Studio product runs, Radar (as research input), Leads and the public site.
- **Retire** the "best version goes out when nothing passes" rule once Phase 2 is switched on.
- **Archive** the 307 stale ideas by age and put a cap on "ready".

## F. Recommendation: fix in place, do not rebuild
The missing part is a loop owner and a few real checks. Storage, screens and the agent contract are mostly there and working.
- A rebuild would cost more than 60 credits and weeks of re-teaching three agents.
- Phases 1 and 2 alone close the biggest gaps.
- Split the bar app out later, only if it is still used.

## G. Questions for you
1. Is any bar venue still using the labor, shifts or logs features? (a) Yes, keep them (b) No, retire them (c) Not sure
2. Which channels count as "active" for the floor? (a) Every channel with a scheduler set (b) A list you will mark (c) All 115
3. Does your Metricool plan include API access? (a) Yes (b) No (c) Not sure
4. Where should a missing floor post be fixed first? (a) The same agent retries (b) A different agent covers (c) Go straight to a cleared text post
5. How long can a layout stay out of rotation per channel? (a) 5 posts (b) 10 posts (c) Let the results decide
