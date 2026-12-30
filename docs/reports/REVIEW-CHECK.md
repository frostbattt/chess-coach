# Game review reasoning check

**Real game passed.** Replayed [Renmay–XZT](https://lichess.org/game/lUevCD37) from short-game.pgn as both sides through parseGame, analysis.cjs (Stockfish 19 Lite depth 12) and explain. chess.js accepted all played moves, alternatives and returned replies. Reviewed board positions and arrow selection in GameReview.tsx by inspection. No browser test.

| Played | Reply | Alternative | Continuation | Mover evaluation |
|---|---|---|---|---|
| 6.Qxb7 | Qxc1# | Qxc4 | dxc4 | +0.41 to opponent mate in one |
| 5.Qb3 | Qxc4 | cxd5 | c6 | +2.48 to +0.32 |
| 3...Qc8 | cxd5 | Bf5 | cxd5 | −0.75 to −2.73 |
| 2...Bg4 | Qb3 | d4 | b4 | +0.16 to −1.08 |

The losing queen raid permits immediate mate. Trading queens prevents it. The c4 pawn can move out of danger on move five. Both Black descriptions match legal moves but give only the evaluation as the reason. Depth-limited scores are estimates.

**Initial edge findings.** A synthetic legal description test after 1.e4 a6 2.e5 d5 with 3.Nf3 played and exd6 supplied as an alternative incorrectly placed the captured pawn on d6. It stands on d5. The fixture tests wording only. Empty-results wording also suggests all mate changes count, although loss() deliberately ignores changes in mate distance.

**Retest.** The exd6 description now correctly names d5 and d6. The pawn attacks c7 as stated. Empty-results wording now matches the threshold. In a separate legal fixture after 1.e4 d5 2.e5 d4 3.c3 dxc3, positionalDetail incorrectly calls alternative 3.c4 safe. chess.js confirms Black can play 3...dxc3 en passant. Compare the captured square, which can differ from the destination.
Final retest passed. The safety checks now use the captured square for en passant. Run node --experimental-strip-types edge-check.mjs for the regression. node review-qa.cjs passed with the two completed games lUevCD37 and C24TIa5U in Edge, including the comparison arrows, lesson links, private request format and narrow layout.
