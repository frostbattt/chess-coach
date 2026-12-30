# Chess Coach delivery plan

## Learning loop

Design for a roughly 100-rated learner using a computer in English. Let the learner choose a 20- or 30-minute daily session and continue longer if desired. Repeat short activities within the session. Show one idea, let the learner try it, explain the result and offer a related independent attempt when time allows. Pause anywhere. Offer extra practice and a shorter 10-minute option without a countdown or penalty. See UI.md for screens and interaction.

Prioritize mistakes due for review, then new material. Give hints in stages from a question to a highlighted area to a move. Record assisted solves separately. Bring missed items back after a short gap, then at increasing day intervals after unaided successes. Reward accurate first attempts and later recall. Avoid repeat XP for replaying familiar puzzles.

## Architecture

- React and TypeScript installable PWA. Cache a versioned app shell and approved content for offline use after first load. Provide a simple local launcher for first use and installation instructions. No backend, login or paid API. Keep the same local origin across updates.
- Wrap an openly licensed board and piece set behind a board interface. Use chess.js for rules, SAN notation and PGN. Run Stockfish WASM in a worker for later interactive analysis. Precompute lesson results during content checks so early exercises respond instantly.
- IndexedDB stores versioned records with stable IDs for attempts, moves, resume state, completed lessons, mistakes, review dates, settings, streaks, freezes, XP and achievements. Commit each attempt and related progress together. Migrate without clearing history. Validate JSON backup version and contents before confirming restore. Local storage can be lost if browser data is cleared.
- Keep one data file per module separate from code. Store FEN for each position, SAN lines, puzzle ID and source link, original puzzle setup, theme, difficulty, hint steps, accepted moves and individual Why notes. Distinguish the position source from the teaching source. Tag each lesson general, secondary or book-verified according to actual access.

## Content release checks

1. Researcher maps each idea to approved sources. With no owned files, use traceable Lichess puzzles for exercises, reusable opening databases for opening lines and openly licensed master games for game study. Preserve the setup move and verify whose turn it is. Omit unsupported topics or drills and record gaps.
2. Scripts replay all branches, compare positions and verify the stated tactical goal. Analyze every recommended move and alternatives with Stockfish. Log engine build, settings, depth, evaluation perspective, scores or mate distances and principal lines. Recheck close calls deeper. Propose a 0.30 pawn tolerance for comparable non-mating outcomes, subject to the exercise goal. Accept all immediate mates for mate-in-one. Explain equivalent moves that achieve a different goal without scoring them as blunders.
3. Each recommendation and accepted solution needs a 1–3 sentence explanation of what changes, why it matters here and supporting source. Check tempting alternatives with the engine before explaining them. Flag book conflicts explicitly and withhold disputed items.
4. A separate verifier checks every position, move, explanation and source against the board and script output. Require a per-item pass report tied to content version. Block missing, changed or failed items from the release build.

## Milestones and owners

1. Orchestrator and UI designer deliver PLAN.md, UI.md and STATUS.md. Wait for plan approval.
2. Researcher delivers SOURCES.md and CURRICULUM.md. Rank all proposed books and useful additions including openings by independent recommendations, level fit and teaching value. Record access, links, evidence strength and buying advice once per book. Check current code, asset, data and API terms including Stockfish GPL distribution, corresponding source and notices before choosing versions. Wait for research approval.
3. Programmer builds Level 1 only, one module at a time. Cover rules, piece safety, avoiding free losses and mate in one. Include interactive lessons, themed puzzles by difficulty, hints, Why feedback, saved progress, mistake review and backup. Use only passed content.
4. Independent verifier and QA tester deliver pass/fail records, bug list and retest. Check legal and illegal input, alternatives, hints, dark mode, keyboard, mouse, touch and narrow phone layout. Test closing mid-exercise, offline reopening, migrations, backup round trips and invalid imports. Verify installation and plain-language launch instructions. Report untested devices and remaining gaps before release.
5. Expand in order after Level 1 passes. Import Chess.com PGN locally, identify up to three largest verified errors by the learner and link explanations to matching lessons. Then add sourced opening drills, engine endgames and computer play. Test beginner settings against weak baselines and with learner feedback before claiming suitability. Use controlled mistakes if minimum strength is too high. Separate learner game analysis from published practice positions.
6. Add placement, skill map, theme accuracy, weak areas, training estimate, XP, achievements and forgiving streak freezes as progression expands. Unlock each new level through unaided success on unseen tasks and delayed recall, with placement as a shortcut. Set thresholds in the curriculum. Repeat content checks and QA for each level.

## Curriculum scope for research

Ratings guide topic order only. Level 2 covers forks, pins, skewers, mates and opening principles. Level 3 combines tactics, pawn endings and planning. Level 4 adds structures, activity, rook endings and repertoire. Level 5 demands candidate comparison, opponent threats, prophylaxis and complex endings. Level 6 requires deep branching calculation, strategic tradeoffs and annotated master-game decisions. Confirm lawful sources for game study and eligible practice positions before committing to modules.

## Connected study

Organize each course around a sequence of related decisions. Introduce the whole idea, demonstrate how it develops, practice in context, then test recognition in unfamiliar positions. For tactics, connect the setup, warning signs and defense. For endings, connect the starting plan to the opponent’s defenses and the finish.

For each repertoire opening, start from move one and teach a coherent main line before adding one common reply at a time. Show a linked variation tree with the current path, shared positions reached by different move orders, plans for both sides, typical pawn structures and middlegame goals. Explain where and why plans diverge. Let learners replay from the start, return to a branch point and eventually face unannounced replies. Track recall by branch and test understanding of plans. Distinguish repertoire coverage from exhaustive theory.

During research identify legitimate theory sources and check coverage independently from practice eligibility. Book descriptions cannot establish exact lines. Keep sourced instructional overviews separate from playable drills. Require allowed provenance for every drill position, including opening branches. Flag gaps for the curriculum approval gate before promising full playable lines. Engine approval alone cannot establish opening theory or position provenance.

