# Chess Coach project map

Read STATUS.md first. Run these from the project root using Node 22.18 or newer. In Windows PowerShell use npm.cmd if npm is blocked.

- `npm run -s find` lists the current modules and stages.
- `npm run -s find -- Vienna` finds course files and saved route numbers.
- `npm run -s find -- 09iFa` finds one puzzle by ID. Search by theme or title too.
- `node scripts/verify/catalog.cjs` checks IDs, course groups and roadmap coverage.
- `npm run build` runs content checks, TypeScript, Vite and the offline cache build.
- Run `npm run -s check` for a build and affected browser tests. QA starts its own local server.

## Where to work

| Change | Files |
|---|---|
| Five introductory lessons | content/basics |
| Opening lines, explanations and order | content/openings, one directory per family |
| Guided and strategic trainers | content/trainers/index.json and the named pack |
| Components, persistence, offline opponent | src |
| Audio, pieces and app icons | public |
| Provenance, CSV and TSV | data/sources |
| Calculated scores | data/evaluations |
| Source extraction and engine runs | scripts/content and scripts/engine |
| Build checks and browser tests | scripts/verify and tests |
| Curriculum, research and checks | docs and docs/reports |

Avoid reading bulk scores, source tables, dist, node_modules, artifacts or archive for routine edits. Filter by ID or FEN. Historical migrations in archive are retained for reference and target the old layout. Never run them against the current tree.


## Workflow

- [Author one opening or trainer pack](docs/AUTHORING.md). Use the draft workflow for new packs. The published file ledger rejects unexpected content changes.
- Preview browser selection with `npm run -s qa -- --changed --plan`. Use `npm run -s check -- --full` for all suites. Unknown shared changes select everything.
- Run `npm run -s test-tools` to exercise generation and review on a separate fixture under artifacts. Windows must permit a temporary dependency junction.
- Close Chess Coach, then run `npm run -s release` from PowerShell with Node, PowerShell 7, Edge and the desktop prerequisites installed. This forces all content checks, rebuilds offline assets, runs all browser suites, tests WebView2, checks the ZIP and compares player records before and after deployment. Previous packages stay under artifacts/previous. See desktop/README.md for prerequisites.
- Logs stay in artifacts/logs. Check only the failed step. Cached checks require unchanged inputs and reports. The release always replays the checks against saved evaluations. Stockfish analyzes new positions during authoring.
- Historical notes live in docs/HISTORY.md and docs/archive. Keep STATUS.md short and move superseded notes there.

## Local files

Git excludes player records, backups, generated builds, drafts and private sound samples. The two tracked PGNs are public Lichess QA fixtures. For the original desktop sounds restore the six WAV clips in public/sounds from your local copy before building. Keep that folder and your progress backups on your own device. GitHub is only for source history. Installed builds run independently.
