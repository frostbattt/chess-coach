# Lichess opening data

[Original c.tsv](https://github.com/lichess-org/chess-openings/blob/468fab651fdf9d85683f1536b60a90c069b45c32/c.tsv) from lichess-org/chess-openings, [CC0 1.0](https://github.com/lichess-org/chess-openings/tree/468fab651fdf9d85683f1536b60a90c069b45c32). Saved without changes as opening-source.tsv. SHA-256 EBAE9B555B1D2B9384865F6085EE51C30779AA5D4572D447901B43D173A3F571.

Columns give ECO, name and PGN. The C50 Italian Game starts 1. e4 e5 2. Nf3 Nc6 3. Bc4. The table identifies 3...Bc5 as C50 Giuoco Piano, 3...Bc5 4. d3 as C50 Giuoco Pianissimo, 3...Bc5 4. b4 as C51 Evans Gambit and 3...Nf6 as C55 Two Knights Defense.

Engine scores are separate local calculations. Run node scripts/engine/opening-engine.cjs to replay content/openings/italian/opening-lines.json and evaluate every legal move with Stockfish 19 lite single, depth 14, MultiPV. Positive scores favor the mover. Mate scores use signed 100000 minus distance in absolute value. A 30-centipawn window is a training threshold and can change with search settings.
