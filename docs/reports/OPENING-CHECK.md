# Italian opening review

PASS for source, legal moves, note coverage and evaluation coverage.

7 complete ECO, name and PGN rows match the CC0 Lichess table exactly. chess.js replayed 81 plies and checked 43 distinct move notes across 37 positions. The log contains all 1222 legal move entries exactly once per position at depth 14, sorted by mover score. This checks recorded data without rerunning Stockfish.

## Course moves over 30 centipawns behind the top move

- 4.b4 (-26 cp) trails c3 (14 cp) by 40 cp in Evans accepted, Evans declined.

A gap flags a training choice. The gambit remains a documented opening. The estimate can change with search settings.

## Manual review

Reviewed all plans and notes against the positions, including the relative pin on f6, castling paths, central exchanges, both Evans bishop routes and the knight attack through Be2. The quiet Two Knights route reaches the same board, turn and castling rights as the quiet bishop route after four moves each. The halfmove clocks differ. The revised a4 note correctly describes a later advance to a5.

## SHA-256

- data/sources/opening-source.tsv `EBAE9B555B1D2B9384865F6085EE51C30779AA5D4572D447901B43D173A3F571`
- content/openings/italian/opening-lines.json `4C3AB240D48EFEE30405982FEB27FF5E349F06D307E3F0DEE90BC7B5F292085C`
- content/openings/italian/opening-notes.json `3A6F0299D2B74B3A267E844EB3BDD5A9820728AEA3D4A65CE13270E262B4F2F9`
- data/evaluations/opening-evals.json `9742C8A34A770B4FA1FC56B29CF59F2DAFAE58B17F54725EDB093F23135606CC`

Run `node scripts/verify/opening-verify.cjs` to validate the approved source, lines and notes and refresh this report. Changes to teaching content require another manual review.
