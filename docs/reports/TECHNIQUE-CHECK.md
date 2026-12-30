# Technique lesson review

I replayed 12 setup moves and 58 continuation moves in chess.js. Every move matched its stored coordinates, notation and board positions. I checked the four stage goals, all 12 lessons, quiz choices, feedback and move explanations against the boards.

In 0XUWV the corrected lesson shows how a2–a4 blocks the queen’s retreat. In all three pawn traps, every legal move by the attacked piece allows its capture. In 0HADi and 0RwoN, each of the five legal replies to the final check allows the checking rook to take its counterpart safely.

These checks do not prove optimal play in every variation.

## Automated results

scripts/verify/technique-verify.cjs checked all 1,282 legal alternatives at depth 14. Every learner move shared the highest score. Three recorded replies were more than 30 centipawns below the engine choice. In 01V4g the engine prefers e5 to Qb5. In 0L2xO it prefers Ra1 to g3, and in 0HwEu it prefers Rf2+ to h1=Q. Both rook-ending replies still lose with optimal play. The app identifies the preference alongside the recorded reply.

The cached tablebase covers every legal move at each of the 34 rook-ending decision points. All 20 learner turns had exactly one winning move. Each opponent turn began in a loss. Source and regeneration notes are in data/sources/technique.provenance.md.
