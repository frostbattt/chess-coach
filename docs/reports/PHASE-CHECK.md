# Opening and practice review

PASS for exact CC0 source matches, legal moves, note coverage and evaluation coverage. Each ECO, name and PGN tuple occurs intact in the corresponding Lichess table. chess.js replayed each route in strict mode.

- spanish — 3 routes, 32 plies, 22 move notes
- italianmore — 1 route, 12 plies, 12 move notes
- london — 3 routes, 30 plies, 27 move notes
- queensmore — 1 route, 10 plies, 10 move notes
- Practice: 12 setups and 48 follow-up plies matched raw.csv exactly.

Reviewed all plans and notes against the resulting positions. Additional checks replay Qxb2 and Nb5 in the London and verify the Spanish pin and legal response to Qa5+. The two mating lines also passed a forcing-mate check against every legal defense. Opponent replies in the practice positions illustrate the original puzzle line and can differ from the engine choice. Setup moves establish each puzzle and are excluded from engine comparisons. Scores with magnitude above 99000 encode mate distance rather than centipawns.

## Engine coverage

105 positions include 94 new entries. All 2372 legal move entries appear once per position at depth 14, ordered by mover score. This checks stored Stockfish output without repeating the search.

### Course choices more than 30 centipawns below the highest score

- Use a pin in the center — 3...d6 (-58) trails Nf6 (-23) by 35 cp
- Trade with check — 5.Bxc6+ (-9) trails d4 (29) by 38 cp
- Build a broad center — 4...d6 (-72) trails Nf6 (-21) by 51 cp
- Pterodactyl check — 1...g6 (-64) trails Nf6 (-24) by 40 cp
- Pterodactyl check — 2.Nf3 (30) trails e4 (64) by 34 cp
- Pterodactyl check — 3.Bf4 (15) trails e4 (56) by 41 cp
- Albin Countergambit — 2...e5 (-73) trails dxc4 (-30) by 43 cp
- Albin Countergambit — 5...Qe7 (-104) trails Nge7 (-49) by 55 cp
- 0wInZ reply — 20...Ke7 (-256) trails Kf8 (-220) by 36 cp
- 0tvKj reply — 25...Qxc2+ (-523) trails Qf5 (-435) by 88 cp
- 0xVZ4 reply — 57...Kd4 (-1135) trails Kf5 (-906) by 229 cp
- 0SOAL reply — 72...Kf2 (-842) trails Kf1 (-628) by 214 cp
- 0mi1o reply — 46...f5 (-7369) trails Kd4 (-856) by 6513 cp
- 0mi1o reply — 48...f3 (-884) trails Kd5 (-746) by 138 cp
- 0mi1o reply — 49...f2 (-1130) trails Kf4 (-822) by 308 cp

These estimates flag choices for discussion. The source documents moves played in named openings and does not guarantee their strength.

## SHA-256

- data/sources/opening-source.tsv `EBAE9B555B1D2B9384865F6085EE51C30779AA5D4572D447901B43D173A3F571`
- data/sources/opening-d.tsv `1CF4057A8AECE94F27BB3F278AD410EE2844831A642364EECEAAFA091DBCCEDA`
- data/sources/raw.csv `E13E9517258C612AA2DF363E8CACE1E280A86480A66DA57378AA5661D498D953`
- content/trainers/core/phase-positions.json `12B74D35243F65B121BEB2426FBA80A38CB7F30E7AB2F64546C6BB8B9FF986B5`
- content/trainers/core/phase-notes.json `DE7501B840A7E97458CCD9D3B675B502D387FC61E279194D7C9C630D9ECA3138`
- content/openings/ruy-lopez/spanish-lines.json `D8FDE72E136AE170FC3A8781FC0998AB6BB71D09F61DE3A5CC9AD6B04EF9CBD5`
- content/openings/ruy-lopez/spanish-notes.json `1039F9118B2AC6D216202AD42FBD434EE0C75D485F242C18F249CF2AE2B28CF0`
- content/openings/italian/italianmore-lines.json `0894F9D6CBD2CADBE0FDFEFBCAD64D90E19C8BBF05FAE7AE22E06FDA1E39B03E`
- content/openings/italian/italianmore-notes.json `7F654DBF30637B038F16D31B440D6F4E9634B29F86C33AB15C2E31E32278E6D1`
- content/openings/london/london-lines.json `7E5876CC0EF19DED804A183676B8E7B33E57AAEB652147E288D67B6294AEB313`
- content/openings/london/london-notes.json `96117C6496D63188D1F6F3E1852DB7B9BB044BA9D3A43B4AF0DDEF3381672DA6`
- content/openings/queens-gambit/queensmore-lines.json `429915B0EA78D547FC8D8A97FD5BC4AC6CC3CBBE89EB13A88A697DB650971F7B`
- content/openings/queens-gambit/queensmore-notes.json `2B4E46C3DC827593A46BDFF6BD6C598E84B71291BCDBE4D771D971654712CFF4`
- data/evaluations/opening-evals.json `9742C8A34A770B4FA1FC56B29CF59F2DAFAE58B17F54725EDB093F23135606CC`
- data/evaluations/expanded-evals.json `BC73D841F6B95C355635EC006593F837E51D61366B389B52B7D89CCBEC68A396`
- data/evaluations/repertoire-evals.json `1A4D7ECA04D85727257F5C680C8A4F457572A35F5EF2680CFD32B0065CB4D293`
- data/evaluations/phase-evals.json `457A5C0FD716818AE0569912D21ED5781D45EA201B8DE894F469635591B636D4`

Run `node scripts/verify/phase-verify.cjs` to check the approved source and content hashes and refresh this report. Re-review changed lesson text before approving new hashes.
