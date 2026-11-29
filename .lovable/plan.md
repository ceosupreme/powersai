# Faster Drive screens in HQ (read-only, same safety rules)

## The idea in plain words
Today every request re-proves a file from scratch: look up every brand folder, read every Agent Desk and task row, then walk up the file's folders. The new way proves a file **once**, when its folder is opened, and hands the phone a sealed pass for each picture. The pass is encrypted by HQ, lasts 30 minutes, names the person, the brand and the exact folder that proved it, and cannot be edited or reused by someone else. Each later load checks the pass and that the person still has that brand. It does not redo the Drive walk.

## What changes where
1. **Find the brand from the file, not by checking all 26.** If a link arrives without a brand (Agent Desk proof links, Content Studio, folder list, documents, Save to phone), HQ walks up from the file through its parent folders. It compares each folder ID with the saved brand folder IDs, which are already in HQ's database, so no Drive request is needed for that. It stops at the first match. Only the matched brand folder is fetched from Drive, to confirm it is a real folder and not in the trash. Team members are only compared with their own brands' folders.
2. **Agent Desk and task links are read only when needed, and only for the admin.** The brand check runs first. Only if it fails for the admin does HQ look for the file's folder IDs in the Agent Desk and task rows, using a targeted database lookup instead of downloading every row. Team members still never get this exception.
3. **Passes for pictures come with the folder.** Opening a folder returns each picture's thumbnail pass and thumbnail address in one go. That removes the extra "get a link" request per picture.
4. **The pass names the person, not their sign-in token.** On each load HQ checks that the account still exists and still has that brand. That check uses HQ's database, not Drive. The link works for its full 30 minutes even if the phone's sign-in token is refreshed, and it stops at once if the person loses the brand.
5. **Videos and seeking.** A video's pass already holds the proof. Each seek sends only the video data request to Drive. A file recheck (still in the proven folder, not in the trash) runs at most once a minute per video.
6. **Browser caching.** Pictures and video pieces are marked private and kept by the phone for the life of the pass, so reopening a folder doesn't reload them. Folder lists and documents stay uncached.
7. **No refresh every 30 seconds.** Open folders and documents refresh when you come back to the screen, plus a manual Refresh button. They are kept for 5 minutes instead of being reloaded every 30 seconds.
8. **Brand with no saved folder.** Instead of listing every folder in the Drive, HQ makes one exact-name folder lookup for that brand and saves the result for the request. The name-matching rule stays the same.
9. **No change** to `safety.ts` rules or its tests, the Nov 28 changes, Mark posted (it still runs the full check on the exact brand and day folder), and read-only Drive.

## Expected Drive requests (50-picture folder)
| Case | Today | After |
|---|---|---|
| Admin from Agent Desk (no brand) | about 3,000 (26 brand lookups + chain, times 2 per picture) | about 5–6: the folder, 2–4 parent steps up to the brand folder, the brand folder, 1 list |
| Admin from brand page | about 150–250 | about 4–5 |
| Team member, own brand | about 150–250 | about 4–5 |
| Opening one full picture | 2 full checks | 1–2 (file recheck + the picture) |
| Each video seek | full check + data | the data request only |

Thumbnails load from Google's image server, which does not count toward the Drive connector's 1,000-a-minute limit, so 50 thumbnails add 0 connector requests. The rule in the project notes says the pass rechecks the person **and the file** on every request. Thumbnails would recheck only the person, and full files and videos would recheck the file at most once a minute. **Owner decision:** approve this, or keep a file recheck on every thumbnail. That costs 1 request per picture, so about 55 total for the folder, which is still far under the limit.

## Tests to add (the existing safety tests stay as they are)
- A request counter on a fake Drive. It confirms the counts in the table above: admin from Agent Desk, admin from a brand page, team member, a video with 5 seeks, and opening a folder twice.
- A file outside the person's brands still fails for a team member: by direct ID, through a pass made for another brand, and through a link in Agent Desk or a task row.
- A pass that has been edited, has expired, was made for someone else, or belongs to someone who lost the brand after it was made is refused.
- Shortcuts are still refused, the shared libraries stay admin-only, and the admin-only Agent Desk link exception is used only after the brand check fails.
- Mark posted still refuses the wrong brand or day folder.
- A brand with no saved folder makes one name lookup, not a whole-Drive listing.

## Technical notes
- `brand-drive/index.ts`: lazy root resolution (IDs parsed from `brand_kit_links`, metadata fetched only for the matched root), an ancestor walk with a per-request cache, a targeted query for stored references (`ilike` on the ancestor IDs, admin only), and `list` returns `{id, thumbTicket, thumbUrl}`. The ticket payload becomes `{fileId, userId, projectId, provenRoot, provenParent, mode, exp}` with AES-GCM. On GET it reloads the user with the service client, rechecks brand visibility with the same rule as the brand query, and uses a 60 s in-instance memo for media metadata. `Cache-Control: private, max-age=<ttl>` applies only to ticket GETs.
- Frontend Drive hooks: remove `refetchInterval`, set `staleTime` to 5 min, refetch on focus, reuse tickets from list responses, and send `projectId` when it is known.
- Update the `AGENTS.md` Drive rule to describe proof-carrying tickets.

## Credit estimate
About 7–10 credits.
