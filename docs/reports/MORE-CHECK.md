# Additional middlegame and endgame drills

PASS for exact CC0 source matches, legal moves, note coverage and evaluation coverage. chess.js verified each move against the legal move list and replayed the corresponding SAN in strict mode.

- Reviewed all 12 stage goals. Each of the 36 drills appears once in its corresponding phase.
- 0BQS5 legal mating finishes after the recorded defense — Rxd8#
- 0eeZ4 legal mating finishes after the recorded defense — Rxc1#, bxc1=R#, bxc1=Q#
- 0AEXb legal mating finishes after the recorded defense — exd1=R#, exd1=Q#
- Practice — 24 setups and 96 follow-up plies matched raw.csv exactly.

Reviewed the titles, goals and move explanations against the relevant boards. The three mating lines also passed a forcing-mate check against every legal defense. Opponent replies in the practice positions illustrate the original puzzle line and can differ from the engine choice. Setup moves establish each puzzle and are excluded from engine comparisons. Scores with magnitude above 99000 encode mate distance rather than centipawns.

## Engine coverage

96 positions include 96 new entries. All 1327 legal move entries appear once per position at depth 14, ordered by mover score. This checks stored Stockfish output without repeating the search.

### Course choices more than 30 centipawns below the highest score

- 0EMw5 reply — 20...Bf6 (-572) trails Qc4 (-507) by 65 cp
- 0d4en reply — 18...Kb8 (-506) trails Rhe8 (-421) by 85 cp
- 0hL8c reply — 46.Kc5 (-876) trails Ka3 (-843) by 33 cp
- 0jcW1 reply — 54...Kf6 (-935) trails Ke7 (-825) by 110 cp
- 0PMEr reply — 35...e5 (-766) trails h5+ (-410) by 356 cp
- 0f1F2 reply — 61...Nf6+ (-1144) trails Ng7 (-886) by 258 cp
- 0f1F2 reply — 62...Kxb6 (-895) trails Nd5 (-836) by 59 cp
- 0z0t2 reply — 52...h3 (-593) trails Kc6 (-538) by 55 cp
- 0m0Cp reply — 71...g5 (-5925) trails Kf4 (-1031) by 4894 cp
- 0m0Cp reply — 72...Kh3 (-1086) trails Kf3 (-792) by 294 cp

The threshold applies to mover-relative scores. Solution moves are learner turns. Replies are illustrative opponent moves.

## SHA-256

- data/sources/raw.csv `E13E9517258C612AA2DF363E8CACE1E280A86480A66DA57378AA5661D498D953`
- content/trainers/practice/more-positions.json `6E606A30411A444587A0FBE76CF731804573C836A0E929F1C932406F61449610`
- content/trainers/practice/middle-notes.json `47A6BEC592841C4F0BD12678C652C886CB1A5F42689422EAD88CA7CD75C1637D`
- content/trainers/practice/ending-notes.json `21CEA32CC111A13E1301C92AFEBA36901F511B5442B2D705E2D808CDD6149798`
- content/trainers/core/phase-paths.json `DE44B083F8ABC976856C11F99BDCDC05C99A3998312B32F21A357F4A2593EFBF`
- data/evaluations/more-evals.json `1107C49AE6ACA8C2DA026724938D95D0EBED9B8B0AB9B66AB0E4A26845A14325`

Run `node scripts/verify/more-verify.cjs` to check the approved source and content hashes and refresh this report. Re-review changed lesson text before approving new hashes.
