# Cleared to publish: HQ makes the call for daily posts

The generations plan (shot list) from Dec 3 is set aside. I can bring it back after this one.

## In plain words
Right now an agent can make a piece, score it, and pass it along. After this change, HQ writes one answer for every daily post: Cleared, Not opened yet, Fix and check again, Held to tomorrow, or Pulled by owner. A piece is Cleared only when a different reviewer opened the real files, wrote down something specific they saw, and scored it 80 or more with no fails. Every publisher reads that same answer.

## What HQ can truly enforce, and what stays advisory
- **Enforced in the database:** the clearance answer itself. Only one database function can write it, and it follows the rules: the reviewer is not the maker, there is proof the files were opened, the score is 80 or more with no fails, the version matches, and the owner has not pulled the piece. A maker score saved anywhere else never changes that answer. Changing a file, the slide order or the caption clears it again automatically.
- **Advisory:** agents use the service role, which can technically write any row and post to platforms outside HQ. HQ cannot stop an agent that ignores the answer. It can make ignoring it visible: anything posted while not Cleared is flagged "Posted without clearance" on Posts and on the Agent Desk. Agents also cannot fake an opened-files proof without writing a false record, and that record shows who wrote it.
- The proof that files were opened comes from HQ's own Drive streaming. The reviewer must ask HQ to open each file, so HQ records when, who and which version. A reviewer's say-so is not enough.

## Build order

### Step 1 - Version identity and review records (about 3-4 credits)
- **Database:** every daily post gets a version fingerprint built from its media file ids and versions, its slide order and its caption. A new review record table links each review to that fingerprint and holds the reviewer, the files opened with times, a specific "what I saw" note, the score, the fails, and the result (cleared, fix, replace, could not open). The table is tied to `content_items`. It is not a new board and not a second posting record.
- An owner pull flag with who and when.
- Nothing is blocked yet, and no screen changes.

### Step 2 - Open-file proof through brand-drive (about 2-3 credits)
- A review mode in the existing `brand-drive` function. It streams every slide, plus a video's frames and sound, and writes a dated open receipt for each file and version. The same safety rules apply.
- When a file cannot be opened, HQ saves the error and "retry needed", and gives no score.
- This becomes the dependable route to the files, instead of Drive's own connector, which refuses images some nights.
- Text-only posts need no file receipt and are judged on their words.

### Step 3 - The one decision function, compare-only (about 3-4 credits)
- `hq_daily_post_clearance(item)` returns the state and the reason. The record function `hq_record_review(jsonb)` checks the rules above.
- Scores of 80 or more with no fails count as Cleared. Scores from 70 to 79 go to Fix and check again, and scores under 70 go to Replace. These cut-offs are my assumption; see question 1.
- The hold-a-day rule: a video or carousel that is not cleared by posting time becomes Held to tomorrow, and the text post goes out as usual. If it fails again, it is marked Replace.
- **Compare-only:** the answer is saved next to what really happened, and nothing is blocked. The "best version goes out" rule keeps running for now.
- The maker's `agent_handoffs_c_social_review` stays as it is: it can still close the production job, but it no longer counts toward clearance.

### Step 4 - Replay proofs and tests (about 2 credits)
- Replay of Dec 4 must clear 0 of 70, because none of the 44 media packages was opened and the evening check scored text it had not seen.
- A known good package clears exactly once, even after a retry, and replacing its artwork resets it.
- A maker score of 95 with an unreadable file stays uncleared.
- A 74 goes to Fix and a 61 to Replace, the reviewer cannot be the maker, and an owner pull wins over everything.
- I report the compare-only results for a few real nights before anything switches on.

### Step 5 - One answer for every publisher (about 2-3 credits)
- Posts screens and cards show the five plain states with a one-line reason, such as "Not opened yet: slide 3 could not load, retry needed". The owner gets a Pull button.
- The Agent Desk shows the same state on the post jobs.
- One read for agents (a view or a function) that Muse, Claude's tasks and ChatGPT all call.
- The READY TO POST Drive copy keeps working as it does today. Its instructions say to check HQ's answer before posting, because HQ cannot change Drive (read-only).

### Step 6 - Maker packet before making (about 2 credits)
- `hq_maker_packet(brand, format)` returns, in one read, the current brand kit content (not only a link), the owner's decisions for that brand, and one cleared example in that format with its "what made it work" note.
- If no cleared example exists, the packet says so, and the maker sets `original_experiment: true`.

### Step 7 - Switch on (about 1 credit, only after the owner says go)
- The best-version rule is retired for media posts. Publishers post only Cleared pieces, plus the daily text post.
- "Posted without clearance" flags become live.

**Total:** about 15-19 credits. Step 6 is optional and could ship later (about 13-17 credits without it).

## What stays alone
- How anything publishes, until step 7.
- `brand-drive/safety.ts` and its tests.
- Mark posted, Undo and live-link rules.
- The daily-post status (posted or partly posted).
- Scheduling receipts and links, which are kept as history across versions.
- Current agent payloads to `hq_upsert_daily_post`, which keep saving. Their score is stored as the maker score only.
- Public pages.

## Risks
- Agents with the service role can still post outside HQ. Enforcement means visible flags, not a hard stop.
- A version fingerprint depends on Drive file versions. If an agent replaces a file under the same name, HQ must read Drive's version or edit time, or it will miss the change.
- Reviewing every slide and every video uses more Drive requests in the evening. This is planned under the existing per-minute limit, but a heavy night could slow down.
- Fewer media posts may go out at first, because most of them are not cleared today.

## Questions only the owner can answer
1. What is the score cut-off between "fix and check again" and "replace"? The two given examples are 74 (fix) and 61 (replace). I assumed 70.
2. Who may be the independent reviewer: any agent other than the maker, or only the evening check agent? Can a helper review?
3. When a held piece is replaced, should the replacement be made the same day for the next day's slot, or should that format be skipped for the day?
