# MO OS | Game save v1
Public UI: game.html. Private data must never be committed to this repository.

Create a separate **private** repository named mo-os-save (initialize with README, no Pages). Grant the GitHub connector access. The Game Master should verify visibility is private before creating game-save.json. Do not put secrets in the website.

The canonical JSON is schemaVersion 1:
```json
{
  "schemaVersion": 1,
  "updatedAt": null,
  "transactions": [],
  "days": {},
  "plans": {},
  "goals": [],
  "achievements": [],
  "adventures": [],
  "rules": [],
  "rewards": [],
  "season": null,
  "periods": {}
}
```
A dated plan (plans["YYYY-MM-DD"]) may contain focus, breakfast, lunch, dinner, movement, household, outfit, enjoyment, extra (strings). A day may contain completed (array of strings), capacity, win, carryForward (strings). Keep sensitive notes out of any public output. Each transaction: {id,date,kind,title,lp,xp}. Kinds: earn (both nonnegative), redeem (negative lp, zero xp), correction (explicit adjustment), opening (only first; verified prior balance). IDs stable and unique; don't overwrite history. Append corrections. Rewards: {title,cost}; goals: {title,current,target}; achievements/adventures/rules: {title,date,status,note}; season: {title,mode}; periods reserved. Unknown balances are not zero until initialized by explicit agreement. Update updatedAt as ISO timestamp. Never add points until economy and actual activities are confirmed. Save a date once; subsequent corrections append unique transactions and update dated records.

Nightly workflow: in same daily ChatGPT conversation say Save my game; verify private repo visibility, read game-save.json plus blob SHA; reconcile user-confirmed activity and approved rates; summarize changes; after approval append only new transactions and update day/plan fields, then write with current SHA. Read back and verify. If permission/confirmation fails, return JSON export and say unsaved. Never write data to public life-os. Scheduled reminders may not access separate conversations; use same daily chat for the save. No silent inference or duplicate awards.

On phone: import game-save.json using Save & sync. Browser stores a local snapshot, not live sync; import after new saves. Outfit photos can be added on-device and are local only. Photo selection in chat can be saved as text; transfer actual photo using device file picker. Never put tokens in public JavaScript. Scriptable can download the private JSON and display point totals with read-only access; see scriptable/mo-os.js. No token required for manual import. Browser printing: Archive > edition > Print or Save as PDF. Original routine, menus and trackers remain reachable; legacy randomizers are archived, not deleted.

Period plans: periods["week:YYYY-MM-DD"] (Sunday start), periods["month:YYYY-MM"], periods["quarter:YYYY-Q1"], periods["year:YYYY"] may contain string or string-array fields such as priorities, responsibilities, meals, outfitPrep, adventures, review, nextFocus. These render in Life Seasons and print editions. Unknown goal progress can be null. A compact approved outfit image may be included only in a private plan as outfitPhoto (JPEG data URI, max 160,000 characters); imported photos are displayed locally. Keep the whole JSON under 2 MB; archive old photos separately rather than filling the snapshot. No personal image is included in the public release.

## Read-only release 2.1
The private JSON is authoritative. The public dashboard loads the existing public book/TV/movie reference lists as an explicitly disconnected preview (never personal progress). The browser's optional read-only credential is limited to the current tab session; it is never sent to the website server. Scriptable uses its Keychain token and fetches the latest private JSON on each open. The normal site has no data-entry/import controls. All decisions and ledger changes are written through ChatGPT. Do not publish personal records. The private periods.routine and periods.library objects supply the established schedule and media plans; dated plans override routine defaults. Current day and weekly print reports display confirmed records, not inferred completions.