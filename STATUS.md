# Chess Coach working memory

Read this first. English, Windows computer, 20–30+ minutes daily. Beginner learning complete systems. No uploaded books. Chess.com PGN review stays local.

- Run release/Chess Coach/Chess Coach.exe. F11 toggles fullscreen. Share only release/Chess-Coach-Windows-x64.zip. Keep personal and Community profiles separate. Never change origins, user-data folders, saved route numbers or puzzle IDs during updates.
- 25 beginner puzzles, 84 opening lines across 16 families, 63 middlegame and 54 endgame drills, six Best Move exercises, Observation and profile tracking.
- Use npm run -s find -- TERM for relevant files. PROJECT.md covers build commands. docs/AUTHORING.md covers source-backed drafts, engine checks and independent review. Research is in docs/SOURCES.md.
- Use npm run -s check during development and npm run -s release for both Windows builds. Keep everything offline. Do not copy drafts, backups, user sounds or profiles into shared packages.
- Opening stages 17–19 cover the King’s Gambit, deeper Evans Gambit and Vienna lines. Middlegame stage 21 covers active defense. Endgame stage 18 covers skewer preparation with exact tablebase results. Checkmate reuses 29 drill IDs including 10 mates in three and 9 in four. Both rook mates in 0GAbv are tested. Middlegame stages 15–16 cover coordination and mate in two. Endgame stage 14 covers rook versus passer with tablebase results. Keep generated reports and all nonessential files local. Popular Lichess positions may skip individual offline playthroughs. Retain all chess checks and verify offline app behavior.
- Last full release passed 12 content checks, eleven browser suites, offline WebView2, ZIP integrity and unchanged personal profile fingerprints. Isolated automation fixture passed.

- Daily plans use src/daily.ts and per-profile optional daily state. Learn starts a fixed 4/5/6-step path. Both builds use coach.png and expressions.png offline. Optional coachName is per profile, default Sheik. Keep original photos local.
- Mobile PWA build and setup in docs/MOBILE.md. Test with node tests/mobile-offline.cjs. Mobile Stockfish runs inside a worker without the launcher.
- v1.2.0 updates Windows only. v1.1.0 includes the daily journey, unassisted challenge, XP feedback, Windows Community ZIP and signed Android APK. See docs/ANDROID.md. Do not publish future releases or update mobile unless requested. Local Android signing material stays in LocalAppData/ChessCoachSigning outside the project. Preserve for future updates and never share it.
- v1.3.0 Windows language support in src/i18n and src/pt-*.json. See docs/PORTUGUESE.md. Advanced machine translations are optional. Keep international SAN and English source data stable.
