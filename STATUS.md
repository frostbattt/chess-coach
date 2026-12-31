# Chess Coach working memory

Read this first. English, Windows computer, 20–30+ minutes daily. Beginner learning complete systems. No uploaded books. Chess.com PGN review stays local.

- Run release/Chess Coach/Chess Coach.exe. F11 toggles fullscreen. Share only release/Chess-Coach-Windows-x64.zip. Keep personal and Community profiles separate. Never change origins, user-data folders, saved route numbers or puzzle IDs during updates.
- 25 beginner puzzles, 62 opening lines across twelve families, 36 drills per phase, six Best Move exercises, Observation and profile tracking.
- Use npm run -s find -- TERM for relevant files. PROJECT.md covers build commands. docs/AUTHORING.md covers source-backed drafts, engine checks and independent review. Research is in docs/SOURCES.md.
- Use npm run -s check during development and npm run -s release for both Windows builds. Keep everything offline. Do not copy drafts, backups, user sounds or profiles into shared packages.
- Opening stages 9–11 add Philidor, Petrov and deeper Sicilian and French lines. Existing IDs 0–53 stay fixed. See docs/reports/DEFENSES.md.
- Last full release passed 12 content checks, ten browser suites, offline WebView2, ZIP integrity and unchanged personal profile fingerprints. Isolated automation fixture passed.

- Daily plans use src/daily.ts and per-profile optional daily state. Learn starts a fixed 4/5/6-step path. Both builds use coach.png and expressions.png offline. Optional coachName is per profile, default Sheik. Keep original photos local.
