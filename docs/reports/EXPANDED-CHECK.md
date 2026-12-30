# Expanded opening review

PASS for exact CC0 source matches, legal moves, note coverage and evaluation coverage. Each ECO, name and PGN tuple occurs intact in the corresponding Lichess table. chess.js replayed each route in strict mode.

- extra — 4 routes, 43 plies, 23 move notes
- vienna — 3 routes, 31 plies, 24 move notes
- caro — 3 routes, 31 plies, 23 move notes

Reviewed all plans and notes against the resulting positions. The corrected Caro-Kann Exchange note accounts for the empty c7 square. The Hungarian Defense note distinguishes capture from exchange. Additional checks verify the Fried Liver fork and legal king capture, the Vienna knight’s double duty on d6, and the Caro-Kann bishop diagonal.

## Engine coverage

58 positions include 47 new entries. All 1899 legal move entries appear once per position at depth 14, ordered by mover score. This checks stored Stockfish output without repeating the search.

### Course choices more than 30 centipawns below the highest score

- Fried Liver Attack, Lolli Attack — 5...Nxd5 (-102) trails Na5 (7) by 109 cp
- Lolli Attack — 6.d4 (70) trails Nxf7 (124) by 54 cp
- Hungarian Defense — 5...Nf6 (-94) trails Na5 (-28) by 66 cp
- Develop on the long diagonal — 5...d5 (-48) trails a5 (1) by 49 cp
- Attack f7 together — 5.Bb3 (-36) trails Qxe5+ (9) by 45 cp
- Attack f7 together — 6.d4 (-54) trails Nb5 (90) by 144 cp

These estimates flag choices for discussion. The source documents moves played in named openings and does not guarantee their strength.

## SHA-256

- data/sources/opening-source.tsv `EBAE9B555B1D2B9384865F6085EE51C30779AA5D4572D447901B43D173A3F571`
- data/sources/opening-b.tsv `1CAF6E1D6C95BB98A146D2FBD762AEC8509941BC690629A7B32A97A236D7F6E1`
- content/openings/italian/extra-lines.json `7BAF0C100B02728A05017788873672A76B4CBE1121B162462A08AC61C8C38CDD`
- content/openings/italian/extra-notes.json `01F9F72498F886181ADB9F34EDF4716B273E636CBB4554BCAA099860D1FE5EC4`
- content/openings/vienna/vienna-lines.json `916E6BCE394FC1976C5FA4989224CDFC8A73B240E03926825E344DBA96DC0207`
- content/openings/vienna/vienna-notes.json `A10A2071C541A2D5FC5B4784EF619CC51099754019ACF32738157EB8F33623E3`
- content/openings/caro-kann/caro-lines.json `97C031BDE57D0F48C33E4CC8DD4AAB9A3CA0D42D7C72088325C66FB0D6FD090D`
- content/openings/caro-kann/caro-notes.json `165264410D58D0143ECDD6E24739D1C5A534E3D2183A0126C0618F53A1657893`
- data/evaluations/opening-evals.json `9742C8A34A770B4FA1FC56B29CF59F2DAFAE58B17F54725EDB093F23135606CC`
- data/evaluations/expanded-evals.json `BC73D841F6B95C355635EC006593F837E51D61366B389B52B7D89CCBEC68A396`

Run `node scripts/verify/expanded-verify.cjs` to check the approved source and content hashes and refresh this report. Re-review changed lesson text before approving new hashes.
