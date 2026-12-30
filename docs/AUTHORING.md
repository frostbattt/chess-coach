# Add one reviewed pack

Run from the root with Node 22.18+ and npm.cmd on Windows. The commands below use npm for brevity. Substitute the uppercase arguments. Search the local source snapshots by opening name or puzzle theme.

    npm run -s add-opening -- --search "Scotch Game"
    npm run -s add-opening -- KEY REF [REF ...]
    npm run -s add-puzzles -- --search "rookEndgame"
    npm run -s add-puzzles -- KEY endgame ID1 ID2 ID3

Use a unique lowercase slug for KEY. Opening references identify a TSV and row. Puzzle IDs come from the local Lichess samples. Choose three related puzzles for endgame or middlegame. Search finds candidates only. Choose a coherent teaching progression before drafting.

1. Edit drafts/KEY/lesson.json. Supply author, level, objective and roadmap fields. Keep generated records intact. Match existing course roots, group moves and stage goals exactly when extending them. Recheck suggested notes against the plan. Reuse matches board, side, castling, en passant and SAN, ignoring move clocks.
2. Write concise explanations in your own words for every ply. Explain the effect, why now and important alternatives. Include the supporting source and its label (general, secondary or book-verified). Use book-verified only for text actually read. For puzzles complete the plan question, answer, plausible trap, feedback and goal.
3. Run the following with add-opening or add-puzzles as appropriate.

       npm run -s add-opening -- KEY --check
       npm run -s brief -- reviewer KEY

   The check replays the source with chess.js and reuses recorded depth-14 evaluations by exact FEN. New positions run through local Stockfish. Differences over 30 centipawns appear in differences.json. Learner puzzle moves outside tolerance block publication. Review mating scores separately. Keep any source disagreement explicit. Never silently substitute engine lines.
4. Give the brief and specified files to a different reviewer. Check legality evidence, reasoning on the actual board, alternatives including near-equal choices, attribution, level, and learning value. Resolve discrepancies before approval. The reviewer enters their name, findings and true flags in review.json. The script compares names and data fingerprints. It cannot authenticate a person or judge teaching quality. Rerun checks and review after edits.
5. Publish locally, test the affected screens, then release when ready.

       npm run -s add-opening -- KEY --publish
       npm run -s check
       npm run -s release

Publication appends route IDs or a trainer stage, registers new evaluations and records approval. Failed content or type checks restore changed source files. Keep only one author publishing at a time. Never regenerate the baseline ledger to silence a mismatch. Existing reviewed material is frozen. Corrections need a separately reviewed migration. Drafts and reviewer packets stay outside the app.
