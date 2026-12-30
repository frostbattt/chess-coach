# Stage 11 · Active defense and Trade into a win

General chess explanations. All six positions use public Lichess CC0 puzzle records in data/sources. Stockfish 19 Lite depth 14, all legal moves. Scores are relative to the side moving. Recorded replies can differ from best defense.

## Turn a check into a chance to improve a piece. Find a protected blocking square that also threatens the queen.

- [0OTCK](https://lichess.org/training/0OTCK) · Develop with tempo · Be6 Qxe6+ Qxe6
- [09d1B](https://lichess.org/training/09d1B) · Build a shield · Rf7 Qxf7+ Qxf7
- [0VTWR](https://lichess.org/training/0VTWR) · The king can defend too · Re7 Qxe7+ Kxe7

All 12 plies and metadata match the three source records. All six solver choices lead engine rankings. 0OTCK and 09d1B now distinguish illustrative queen captures from stronger Qxc4 and f3. Verified ...Qxg2# after Qe8. In 0VTWR both rook blocks are legal but only e7 has king support. Counting defenders and counterattacking while in check fit improvers.

## Before trading rooks, count the pawn moves to promotion and check whether either king can catch the runner.

- [0VuhW](https://lichess.org/training/0VuhW) · Trade with check · Rxd4+ Kxd4 a4
- [0r2vA](https://lichess.org/training/0r2vA) · A file opens · Rxb3+ Kxb3 a5
- [0obvo](https://lichess.org/training/0obvo) · Finish the race · Rxe3 Kxe3 c6 f4 c7 f3 c8=Q

All three source lines and legal moves match. Supplied tablebases show eight unique winning decisions. 0VuhW teaches equal push counts with Black first. In corrected 0r2vA both pawns need three pushes after a5 and Kd1 covers e2 and e1. In 0obvo both f4 and f3 lose just as Ke2 does at each flagged reply. Only c8=Q wins. The contrast between tempo and king coverage suits improvers.

All 13 rook lesson positions and their legal move outcomes matched the Lichess Syzygy standard endpoint. The eight learner positions each have one winning move. These results apply to the stored lines. Free play remains a local search.
