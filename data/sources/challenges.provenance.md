# Challenge source records

The nine selected rows in challenges.csv are from the [Lichess CC0 puzzle database](https://database.lichess.org/#puzzles), 2026-12-01 export. They use the same local archive prefix as technique.csv. The optional command `node scripts/content/challenges.cjs` checks the prefix hash and compares the selected rows byte for byte. It requires the 40,000,000-byte prefix at artifacts/rook-large.zst. Builds and training use only the saved records.

Keep the IDs in the source table stable. Stockfish 19 Lite depth 14 results are stored in lure, pursuit and nets evaluation batches. The published verifier checks each mate distance against both the best move and the recorded move. Explanations use general chess principles and are independently reviewed. The trainer and checkmate picker share exercise IDs.
