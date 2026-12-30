# Offline chess coach licensing review

Step 2 covers candidate dependencies and data sources. No release versions are selected. This review does not grant a license to the coach itself or replace the notices shipped with a build.

## Code and graphics

| Candidate | Use and obligations |
|---|---|
| [React and React DOM](https://github.com/react/react/blob/main/LICENSE) | MIT. Include copyright and permission notices with distributed copies. |
| [TypeScript](https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt) | Apache-2.0. Keep the compiler in development. If redistributing covered material, include the license, retain applicable notices and NOTICE attribution, and mark modified files. Audit runtime helpers separately. |
| [chess.js](https://github.com/jhlywa/chess.js/blob/master/LICENSE) | BSD-2-Clause. Preserve copyright, conditions and disclaimer in source and accompanying distribution materials, including for minified builds. |
| [react-chessboard](https://github.com/Clariity/react-chessboard/blob/main/package.json) | MIT board component. Include its full MIT notice. Use plain CSS squares and custom pieces. Inspect the built bundle for embedded default artwork even when hidden. Remove or separately clear any such assets before shipping. |
| [Kmar’s Livius SVG set](https://github.com/kmar/chess_svg_piece_sets) | The creator identifies Livius as an original design in a CC0/public-domain collection. Select only those twelve pieces. Archive the declaration and credit the artist voluntarily. |

## Stockfish distribution

For later analysis, evaluate the [single-threaded lite WebAssembly port](https://github.com/nmrugg/stockfish.js/releases) in a dedicated worker using standard UCI text commands. Delivering JS and WASM to browsers for offline caching distributes copies. Follow the [port license](https://github.com/nmrugg/stockfish.js), [upstream instructions](https://github.com/official-stockfish/Stockfish#terms-of-use) and [GPLv3 §§1, 4–6 and 10](https://www.gnu.org/licenses/gpl-3.0.en.html).

1. Retain engine and port copyright, license and warranty notices. Include the full GPL text offline. Identify modifications and dates, license covered changes under GPLv3 and preserve recipients’ redistribution rights.
2. With each downloadable build, provide equally accessible, no-extra-charge Complete Corresponding Source alongside the binaries under §6(d). Link it clearly from the download page and app credits. Keep each matching archive available while serving that build. Include it directly in offline release bundles.
3. Capture exact upstream and port revisions, JS glue, patches, build and installation scripts, flags, required non-system dependencies and neural network files. Verify network provenance and redistribution terms. Test rebuilding from the archive. A moving project homepage cannot identify matching source.
4. Review whether the engine and coach form one combined work. A worker alone does not settle this. If combined, release the whole covered work on GPL-compatible terms under GPLv3 with corresponding source, or omit the engine until resolved. Check compatibility before committing to distribution.

## Offline study material

- **Practice** uses the [Lichess puzzle export](https://database.lichess.org/#puzzles) under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Keep snapshot date, puzzle ID, original FEN, complete move list, rating, themes and GameUrl. Play the first move before asking the learner to respond. Validate the line and write independent hints and explanations.
- **Connected game study** uses [CC0 standard rated game exports](https://database.lichess.org/#standard). Match GameUrl to game ID and ply, replay the PGN and verify the position against the puzzle. Retain only needed moves and provenance. Omit player profiles and comments. If the game is missing or mismatched, skip the connection. Keep exercises tied to verified puzzle IDs.
- **Openings** use [Lichess chess-openings](https://github.com/lichess-org/chess-openings) CC0 TSV files. Pin the commit and retain ECO, name and line. Match by replayed position, accounting for transpositions. These labels give no permission to copy course explanations, book annotations or commercial databases.

Use local subsets for offline study. CC0 applies to the named exports. Check separate terms for site assets, studies and API responses. For future live requests follow [Lichess API guidance](https://lichess.org/page/api-tips), serialize requests and pause at least one minute after HTTP 429.

## Personal imports and release checks

Accept a user-selected [Chess.com PGN export](https://support.chess.com/en/articles/8598090-how-do-i-view-my-own-games) of their own completed games for private on-device review. Import moves and essential headers only. Exclude third-party commentary, reports and lessons. Keep imports out of shared datasets and training. The [User Agreement](https://www.chess.com/legal/user-agreement) restricts automated reuse and competitive uses. [PubAPI documentation](https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it) describes read access and rate limits. Obtain clearance for any proposed automated integration or redistribution before enabling it.

Before release, pin versions and checksums, archive license evidence, inspect transitive dependencies, service worker, fonts and icons, and include all required texts in an offline notices screen. Verify source downloads and artwork in the actual release. These checks remain open pending implementation.

## Master games

Use [official Lichess broadcast archives](https://database.lichess.org/#broadcasts) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Verify the event, players, master status and game record individually. Preserve supplied credits and notices, source URL and license link, mark edits and distribute adapted game material under the same license without added restrictions. Keep these records separate from CC0 puzzles and opening data. Do not assume every broadcast features masters.
