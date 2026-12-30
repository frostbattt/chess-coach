# Chess content verification

PASS

- Read the board — PASS (5 exercises)
- Follow the pieces — PASS (5 exercises)
- Protect your king — PASS (5 exercises)
- Piece safety — PASS (5 exercises)
- Finish the game — PASS (5 exercises)

SHA-256 of concatenated lesson JSON bytes in filename order

0a3f6a87ea19288b5f73050638ed50cb743ce9d38f796d9cc5497fbf12772999

Run `node scripts/verify/verify.mjs` to refresh this report. Source checks cover the setup and first puzzle reply only. chess.js replays both moves and every stored engine variation, compares positions and metadata, and tests answer uniqueness under the lesson prompt. Checks cover piece names, squares, recapture claims, mate, alternative moves and displayed scores. The Stockfish log is evidence at depth 14, not a fresh search or proof of optimal play.

The five introductory texts and explanation templates were reviewed separately for the initial release. Future wording changes need human review. The movement overview covers ordinary captures and omits special rules such as castling and en passant. No UI testing is included.
