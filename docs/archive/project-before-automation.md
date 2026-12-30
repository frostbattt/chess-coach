# Chess Coach project map

Read STATUS.md first. Run these from the project root using Node 22.18 or newer. In Windows PowerShell use npm.cmd if npm is blocked.

- `npm run -s find` lists the current modules and stages.
- `npm run -s find -- Vienna` finds course files and saved route numbers.
- `npm run -s find -- 09iFa` finds one puzzle by ID. Search by theme or title too.
- `node scripts/verify/catalog.cjs` checks IDs, course groups and roadmap coverage.
- `npm run build` runs content checks, TypeScript, Vite and the offline cache build.
- Launch the app, then run `npm run qa` for the Edge browser suite. For smaller changes run one file such as `node tests/phase-qa.cjs`.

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

## Add a module

1. Use the approved source records. Preserve existing IDs. Edit the smallest relevant lesson files.
2. **Opening** — Add a lines and notes pair to its family. Append its prefix to sets.json and its PGNs to route-ids.json in the same order. Keep old route numbers fixed. Add the new indices to courses.ts and stages.ts. Numeric IDs persist in backups.
3. **Trainer** — Use scripts/content/strategy-positions.cjs as the extraction example. Add a directory with positions, notes and paths, then append an entry to content/trainers/index.json. Use three IDs per stage and both phase keys, with an empty list for an untouched phase. The original core path also includes the practice pack. Each strategy note includes a plan quiz and an explanation per ply.
4. Use a new batch under scripts/engine. The shared batch.cjs collects positions and evaluate.cjs runs Stockfish. Use previous batches to skip duplicate opening FENs. Only place checked results in data/evaluations. Existing batch and extraction scripts accept --check to compare inputs without overwriting results.
5. Add a source, legality, evaluation and explanation check under scripts/verify and register it in npm test. Obtain independent review before publishing. Record checks in docs/reports. Build and test the affected trainers offline. Update STATUS.md briefly.

The launcher, serve.cjs and analysis.cjs stay in the root. Keep the same localhost address and browser profile to retain progress. The server serves dist. Game review uses the local Node process. Trainer data ships inside the cached app.
For Windows, see desktop/README.md. Rebuild both personal and share packages after changing content. Keep runtime profiles, saved games, downloaded backups and personal sounds out of the public ZIP.
