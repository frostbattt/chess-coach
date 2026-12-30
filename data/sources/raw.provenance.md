# Lichess puzzle candidates

[Lichess open database](https://database.lichess.org/#puzzles) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · [CSV export](https://database.lichess.org/lichess_db_puzzle.csv.zst)

Retrieved 2026-12-30 from the 2026-12-01 export with ETag `6b0f3441-128994a6`. The first 5,000,000 compressed bytes yielded 99,280 complete puzzle rows after skipping the initial 12-byte Zstandard skippable frame and dropping the header and incomplete final line.

The sample retains records with popularity ≥80, plays ≥50 and puzzle rating ≤1200. In ascending rating order with ties in source order, take up to 400 per theme for mateIn1, hangingPiece and oneMove, then up to 150 each for defensiveMove, promotion, fork and pin. The castling and enPassant tag queries yielded no matches. Deduplicate the union. Puzzle ratings do not measure student level.

`raw.csv` contains 1,345 distinct IDs, including 722 mateIn1, 414 hangingPiece and 150 defensiveMove records. Themes overlap. The original columns are PuzzleId, FEN, Moves, Rating, RatingDeviation, Popularity, NbPlays, Themes, GameUrl and OpeningTags. Only DailyDate and the header were omitted. Play the first UCI move from FEN before asking for the learner's reply. Lesson suitability and move verification require separate review.
