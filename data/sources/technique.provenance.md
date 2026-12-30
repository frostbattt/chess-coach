# Technique pack sources

The 12 rows in technique.csv are from the [Lichess CC0 puzzle database](https://database.lichess.org/#puzzles), 2026-12-01 export. Downloaded the first 40,000,000 compressed bytes on 2026-12-30. SHA-256 of that prefix is 6DB27F05DD42B37D61B9B4D4F945F2C9FE4CD857B5FAA2F9B5A870A6BB7B585E. The selection in scripts/content/technique.cjs uses exact puzzle IDs. With that prefix in artifacts/rook-large.zst, --source regenerates the source extract. Normal builds use only the saved records.

Lesson text and plan prompts are original, labeled general. Positions and recorded lines use the puzzle IDs shown in the app. No book excerpts. Stockfish 19 Lite depth 14 scores all legal moves in the 58 teaching positions.

The [Lichess tablebase service](https://github.com/lichess-org/lila-tablebase) supplied the position and move outcomes for the 34 rook-ending plies. scripts/content/tablebase.ps1 queries public puzzle FENs sequentially and saves outcomes locally. The result after a move is from the next side's perspective, so loss means a win for the mover. No user positions are sent. There are no runtime API requests. Exact results apply to the stored positions only.
