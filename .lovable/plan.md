# Plan the week from Waiting on me: idea slots, 10 AM lock, agent jobs

Earlier plans written this week but not yet shown for approval: the generations list (Dec 3), cleared to publish (Dec 4) and the outside review (Dec 4). This plan fits with all three. Its slots are the "daily slot" from the review's Phase 1.

## What I checked
- 316 pieces sit at the idea stage, and none has a date.
- "Who makes what" (key:agent_roster), the December month plan and 25 brand build sheets exist.
- Build sheets and the month plan are prose, so HQ cannot read reliable slot counts from them each night. Instead, I save one setting per brand, filled once from those pages and shown for the owner to edit.

## Where it lives (no new board or calendar)
- **Cards:** in Waiting on me, as a "Plan the week" group, brand by brand. On a phone it is one brand at a time with a swipe to the next. Each card shows one slot, such as "Tue Dec 8, video".
  - Three one-line options with why each was picked. The recommended one is first and pre-selected.
  - Tap an option to schedule it. A "Write my own" line appears with a text box.
  - "Keep all recommended" for the brand's week clears every card in one tap.
  - Tap the card body for details: hook, prompt and maker.
- **Calendar:** a "Next 7 days" tab on the Production Board, which already has Today and Tomorrow, filtered by brand. The same view shows on each brand's Content tab.
  - Each row: day, slot, idea, "Owner picked" or "Auto-picked", maker, and status (Planned, Locked, Job sent, Made, Posted, which comes from the existing Posts states).
  - Move an idea to another day by dragging on desktop, or with "Move to" and a day picker on a phone. Before lock, the two slots swap.

## Data to add (migrations)
1. **Slot setting per brand:** for each kind (text, image, carousel, video), the posts per week and the days of the week. It is pre-filled once from the build sheets and month plan, and the owner can edit it on the brand's Content tab.
2. **Content slot record:** brand, post date, slot kind, slot number, lock time (10 AM Pacific the day before), state (open, locked, job_sent, made, posted, skipped), recommended piece, two alternative pieces, chosen piece, who chose it (owner, auto or agent), when, and the linked job. Each brand, date, kind and number has exactly one slot, so duplicates and 3-a-day are impossible.
3. **Generation prompt on the idea:** a new field on the content piece, not inside the brief, because briefs get replaced. It holds the full prompt, the maker, and the posting details (channels and caption guidance).
4. **Choice log:** the existing slot record plus a small history of choices, for the per-brand "kept recommended" rate.

Ideas stay as content pieces at the idea stage. Choosing one gives it its date and links it to the slot. The finished-piece approval rule (80+) is untouched; this is a separate "schedule idea" action.

## The 10 AM lock and the jobs
- A scheduled database job runs once an hour, 24 times a day. It is light: it only acts on slots past their lock time. For each one it:
  1. Sets the chosen piece. If nobody touched the slot, that is the recommended piece, marked "auto".
  2. Writes one Agent Desk job to the maker named in the roster, due the day before posting, carrying the prompt and posting details. The slot keeps the job id, so the job is written only once.
  3. For Grok: also writes the day's brief into that brand's Drive brief folder, through a small function. Drive is read-only today, so this needs owner approval to add write access to one folder (question 2).
- Before the lock, no job exists, so a changed idea just changes the slot. After the lock, changing the idea updates the open job's prompt if the agent has not claimed it yet. If it has, the agent gets a note on its job.
- Agents pick up jobs as today. When the piece is finished and posted, the existing Posts and Mark posted flow moves the slot to Made and then Posted.

## The nightly planning run (Claude scheduled task)
It writes only through one function, `hq_plan_slots(jsonb)`, never directly to tables, so bad input cannot break the calendar. For each brand and each open, unlocked slot in the next 7 days, it sends:
```text
{ brand, post_date, kind, slot_no,
  options: [ {piece_id | new_idea:{title, hook, why}, why, prompt, maker, posting}, x3 ],
  recommended: 0 }
```
- New ideas are created as idea-stage pieces, tagged as made by the planner.
- The function never overwrites a slot the owner already picked, never touches a locked slot, and fills any missing prompt.
- If the run fails, the lock still fires using the previous night's options. If a slot has no options at all, the lock marks it "skipped: no idea" and shows it as an exception. This is the only case that shows the owner anything.

## Kept-recommendation stats
On each brand's Content tab and the Portfolio card: "Last 30 days: kept recommended 18, picked another 4, wrote own 2". Brands above about 85% can show a "runs on recommendations" badge.

## What I would do differently
- Lock at 10 AM two days before for video and carousel slots, because AI video and multi-slide work takes longer and the "cleared to publish" plan holds unready media one day.
- Show only the next 3 days in Waiting on me, with the full week behind "Plan further". This keeps the queue short without hiding anything.
- Let agents also fill slots with the planning function, not only Claude, so planning does not depend on one agent.

## Credits (rough)
1. Slot setting, slot record, prompt field and planning function: 4-5 credits
2. Hourly lock, job writing, prompt updates after lock: 3-4 credits
3. Plan the week cards in Waiting on me: 3-4 credits
4. Next 7 days calendar, move, and the brand Content tab view: 3-4 credits
5. Kept-recommendation stats: 1 credit
6. Grok Drive brief (optional; needs Drive write approval): 2-3 credits
7. Guide updates and tests (lock once, never overwrite owner picks, no job before lock, one job per slot): 1-2 credits

**Total:** about 15-20 credits, or 17-23 with the Grok Drive brief.

## Questions only the owner can answer
1. Lock time for video and carousel slots: (a) 10 AM the day before, as asked (b) 10 AM two days before
2. For Grok's daily brief: (a) give HQ write access to a single Drive brief folder (b) Claude copies the brief into Drive from the Agent Desk job
3. When a locked slot's agent fails, should HQ (a) give the job to the backup agent in the roster, or (b) swap in a text post for that day?
