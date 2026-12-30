# Repertoire opening review

PASS for exact CC0 source matches, legal moves, note coverage and evaluation coverage. Each ECO, name and PGN tuple occurs intact in the corresponding Lichess table. chess.js replayed each route in strict mode.

- sicilian — 4 routes, 56 plies, 36 move notes
- french — 4 routes, 61 plies, 48 move notes
- queens — 4 routes, 53 plies, 41 move notes
- viennadeep — 3 routes, 44 plies, 37 move notes
- carodeep — 3 routes, 43 plies, 35 move notes

Reviewed all plans and notes against the resulting positions. Additional checks replay the Vienna rook capture and count the attackers and defenders after 7.cxd4 in the French. They verify the Panov pins, the Maróczy queen attack and the queen’s diagonal in the Orthodox Defense.

## Engine coverage

177 positions include 149 new entries. All 5896 legal move entries appear once per position at depth 14, ordered by mover score. This checks stored Stockfish output without repeating the search.

### Course choices more than 30 centipawns below the highest score

- Classical Dragon — 6.Be2 (25) trails f3 (63) by 38 cp
- Keep the center closed — 3...Nf6 (-76) trails c5 (-29) by 47 cp
- Trade a bishop for a knight — 7.Bd3 (25) trails h4 (62) by 37 cp
- Escape a queen check — 5.d3 (-55) trails Nf3 (-15) by 40 cp
- Escape a queen check — 5...Qh4+ (-7) trails Nxc3 (48) by 55 cp
- Recover the central pawn — 5.Bb3 (-36) trails Qxe5+ (9) by 45 cp
- Recover the central pawn — 5...Be7 (-3) trails Nc6 (69) by 72 cp
- A knight for open lines — 3.f4 (-24) trails Nf3 (12) by 36 cp
- A knight for open lines — 5.Bc4 (-89) trails g3 (-43) by 46 cp
- A knight for open lines — 6.O-O (-159) trails d4 (-102) by 57 cp
- A knight for open lines — 7...Ne5 (7) trails Qh4 (130) by 123 cp
- Panov Attack — 6...e6 (-56) trails a6 (-24) by 32 cp
- Panov Attack — 7.cxd5 (19) trails c5 (55) by 36 cp
- Panov Attack — 8...Bg4 (-61) trails Bd6 (-6) by 55 cp

These estimates flag choices for discussion. The source documents moves played in named openings and does not guarantee their strength.

## SHA-256

- data/sources/opening-source.tsv `EBAE9B555B1D2B9384865F6085EE51C30779AA5D4572D447901B43D173A3F571`
- data/sources/opening-b.tsv `1CAF6E1D6C95BB98A146D2FBD762AEC8509941BC690629A7B32A97A236D7F6E1`
- data/sources/opening-d.tsv `1CF4057A8AECE94F27BB3F278AD410EE2844831A642364EECEAAFA091DBCCEDA`
- content/openings/sicilian/sicilian-lines.json `6DE0AD7DCE5945C4FB10A5F83A54100482393DA9D451813200BD6EA3970C5373`
- content/openings/sicilian/sicilian-notes.json `D051119A88BEE7FCDEFC4C6654CA77448F8B42483C813FFB0B84AADA8510FEE9`
- content/openings/french/french-lines.json `D266469051251C56755BD2E9C43FBFA8DCE6074757FF0A49F09181CCCEE7C2C1`
- content/openings/french/french-notes.json `6270DF7C1ADDAEB92BE599FCB1C4CD5862EA9CA0DA594334D047ACE89F07A1E9`
- content/openings/queens-gambit/queens-lines.json `8AB22DEABFD18DE016C36F010543E2028A845FF4FD1CE51F80469117A0D42127`
- content/openings/queens-gambit/queens-notes.json `BA55ECED30702E7CF19A53E2437AEB3AD1A50BC2A0221656046F13CA653C1938`
- content/openings/vienna/viennadeep-lines.json `8A12F22EB5166ED4C35E7D497CF2DF391F380E221C92BF795BCD4386E0136868`
- content/openings/vienna/viennadeep-notes.json `0E7FFB92C122188F2C826D970B8575E29C452CA4AF9F8E0D0F530924FEF14272`
- content/openings/caro-kann/carodeep-lines.json `32FDCDF29F1D9D4CB24E5FD90E76AC20D7450E7258E5E1C5FD5D6C7AC1249033`
- content/openings/caro-kann/carodeep-notes.json `54A211413C98AB8BA25A3B0B41916F8619D6248DA5E6D98CC428B1920860670F`
- data/evaluations/opening-evals.json `9742C8A34A770B4FA1FC56B29CF59F2DAFAE58B17F54725EDB093F23135606CC`
- data/evaluations/expanded-evals.json `BC73D841F6B95C355635EC006593F837E51D61366B389B52B7D89CCBEC68A396`
- data/evaluations/repertoire-evals.json `1A4D7ECA04D85727257F5C680C8A4F457572A35F5EF2680CFD32B0065CB4D293`

Run `node scripts/verify/repertoire-verify.cjs` to check the approved source and content hashes and refresh this report. Re-review changed lesson text before approving new hashes.
