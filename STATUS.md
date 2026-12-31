# Chess Coach working memory

Read this first. English, Windows computer, 20–30+ minutes daily. Beginner learning complete systems. No uploaded books. Chess.com PGN review stays local.

- Run release/Chess Coach/Chess Coach.exe. F11 toggles fullscreen. Share only release/Chess-Coach-Windows-x64.zip. Keep personal and Community profiles separate. Never change origins, user-data folders, saved route numbers or puzzle IDs during updates.
- 25 beginner puzzles, 68 opening lines across 13 families, 42 middlegame and 39 endgame drills, six Best Move exercises, Observation and profile tracking.
- Use npm run -s find -- TERM for relevant files. PROJECT.md covers build commands. docs/AUTHORING.md covers source-backed drafts, engine checks and independent review. Research is in docs/SOURCES.md.
- Use npm run -s check during development and npm run -s release for both Windows builds. Keep everything offline. Do not copy drafts, backups, user sounds or profiles into shared packages.
- Stages 12–13 add Four Knights, Philidor and Petrov lines. Checkmate reuses 14 drill IDs. Keep generated reports and all nonessential files local. Popular Lichess positions may skip individual offline playthroughs. Retain all chess checks and verify offline app behavior.
- Last full release passed 12 content checks, eleven browser suites, offline WebView2, ZIP integrity and unchanged personal profile fingerprints. Isolated automation fixture passed.

- Daily plans use src/daily.ts and per-profile optional daily state. Learn starts a fixed 4/5/6-step path. Both builds use coach.png and expressions.png offline. Optional coachName is per profile, default Sheik. Keep original photos local.
