# Study positions

study.csv contains nine records from the December 2026 Lichess CC0 puzzle export. Run `node scripts/content/challenges.cjs --study` with the same pinned local prefix as challenges.csv to verify the exact rows. See [archive details](challenges.provenance.md).

The rookstudy notes also store standard Lichess tablebase outcomes from https://tablebase.lichess.ovh/standard for each solution position and every legal move. Training requires no network calls. quietstudy focuses on coordinating pieces and pairmates on three distinct mate-in-two patterns.
