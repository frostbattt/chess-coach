# Browser checks

2026-12-30T23:13:09.913Z · Headless Edge 159.0.4402.78 · production build on http://127.0.0.1:54546/

Run node tests/qa.cjs with the production server running. Each run uses a temporary browser profile.

- PASS First exercise rejects an illegal destination, gives feedback on b3+, shows both hints and accepts keyboard Bxe1.
- PASS Revealed solution remains assisted after leaving and reloading an unfinished puzzle.
- PASS Dark mode, daily goal, assisted XP, completion and the next exercise survive reload.
- PASS Theme and difficulty filters, drag to solve, session summary and no repeat XP.
- PASS Backup export records attempts, hints and scheduled review. Invalid import rejected. Confirmed restore resets the daily goal.
- PASS Offline reload and touch solve. No page overflow at 360 × 740 on Learn, Practice, board, Progress or Settings.
- PASS All 25 published replies accepted in offline practice with completion recorded.
- PASS No uncaught page exceptions.

These checks use simulated touch. Physical devices, other browsers, OS installation, actual elapsed review intervals and screen reader behavior remain untested. Chess content checks are documented separately.
