# Restriction and passed pawns

space.csv contains six CC0 Lichess records from the [pinned December 2026 puzzle archive](challenges.provenance.md). Use `node scripts/content/challenges.cjs --space` to verify the exact rows locally.

The restrict pack studies controlled escape squares. The rookrace pack stores standard Lichess tablebase results from https://tablebase.lichess.ovh/standard for each position and every legal move in the lines. All nine learner positions have one winning move. In 0Rnfw Stockfish at depth 14 slightly prefers the defending Kd5 over the recorded Kc3 by four centipawns. Both lose according to the tablebase. No internet access is required during practice.
