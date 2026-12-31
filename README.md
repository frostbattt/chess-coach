# Chess Coach for Windows

Open **release/Chess Coach/Chess Coach.exe**. Send friends only **release/Chess-Coach-Windows-x64.zip**. See [desktop instructions](desktop/README.md).

## Name your coach

Open the gear icon and edit **Coach name**. Changes save automatically for this player and travel with their progress backup. Use **Reset to Sheik** to restore the default. Sheik tilts their head for hints, encourages retries, smiles at success and gives a high five when the daily path is complete. These reactions run locally in both editions.

## Your daily path

Open Learn and press **Continue training**. Your illustrated dog coach introduces the next exercise. Solve the position, read the explanation and choose **Next exercise**. You can leave through Learn and resume the same day. The last step finishes the session.

The 10, 20 and 30 minute goals give you four, five and six steps respectively. They are pacing guides. Every path includes a basic puzzle, an opening, a middlegame position and an ending. Longer paths add puzzles. Due reviews come first. The coach favors unfinished work and moves from guided play toward recall. Finishing a step with help advances the path without awarding clean recall credit.

The list stays fixed once started and refreshes on the next local day. Each profile saves its own path with progress and backups. Practice remains available for exploring on your own. The illustration ships in both editions. No photos, online coaching service or network requests are needed for training.

## Browser edition


Double-click **Start Chess Coach.cmd** in this folder. This Windows computer already has Node.js. Leave the small command window open while you play. If the browser does not open, visit http://127.0.0.1:4173/ in Edge. Press Ctrl+C in the command window when finished. If a copy is already running the launcher opens the same address.

Choose **Continue training**. Find the piece, select it and then select the destination, or drag between squares. Use Get a hint if stuck. The second hint draws an arrow. Under the board instructions, expand Rules & notation for special rules. Practice lets you retry one exercise. Change your daily goal with the sliders beside Daily goal. A lesson ends after five exercises. Start another if you have time.

After the first load you can install from Edge’s app menu if available. The app caches the current version for offline use. To update, close old tabs, launch from the same folder and address, load once online locally, then close and reopen. Keep using the same browser profile. Opening dist/index.html directly is unsupported.

Under Progress → Settings & backup, export a copy regularly and before updates. Import replaces your profile after confirmation. The daily stopwatch is local to this browser and excluded from backup. Clearing browser data removes progress. Avoid simultaneous editing in different tabs.

## Personalize the board

Use the gear at the top right to choose Sage, Ocean or Walnut and switch coordinates, legal move indicators and dark mode on or off. These preferences save with your profile and are included in backups.

## Review a game

Choose Play, then open or paste one completed standard PGN from Chess.com. Choose the side you played and press Review game. Keep the launcher running. The app removes headers and comments before local analysis. There is no account connection. The imported game stays in the tab until you reload or choose New game. The raw PGN and review results are excluded from backups.

Compare You played and Better move, then Their reply and Best line. The arrows show possible moves from each position. The engine reply may differ from what actually happened. Click Practice to revisit the linked lesson. Stockfish 19 Lite searches at depth 12. The app ranks drops above 0.80 pawns and changes in forced mate outcome, ignoring changes in mate length. Analysis can miss deeper lines. The limit is 150 full moves and five minutes of analysis per game.

## Maintenance

Node 22.18 used on Windows. The shipped dist folder needs no npm install. To rebuild with npm ci installed dependencies, run npm run build. This runs node scripts/verify/verify.mjs, TypeScript, Vite and scripts/postbuild.mjs. Run npm start then node tests/qa.cjs and node tests/reopen.cjs with Edge installed. The local launcher uses the installed node_modules copy of Stockfish for private game analysis, separate from the browser bundle. The app does not download the full puzzle database or ship the engine.

See [the project map](PROJECT.md) for authoring, source files and verification.


## Opening roadmap

Open Practice and choose Start guided line. The first stage uses the Italian as White and the Caro-Kann and Queen’s Gambit Declined as Black. Follow the arrows for your side, then play from memory without hints. Continue roadmap brings you to your next step. A step counts when recalled with the suggested color. Prior progress from the opening library counts automatically for the matching side.

Expand Browse all 11 stages and select a numbered stage to preview it. Selecting a row launches that line directly. The most recent unfinished line can resume from its saved position. All openings and puzzles remain available below the roadmap. The move and capture clips are personal project assets. Check rights before distributing them.

## Choosing a defense

Try stage 9 as Black to defend e5 with a pawn. In stage 10, answer the same knight attack by attacking e4 instead. Compare the positions after White takes on e5 and after White plays d4. Stage 11 revisits the Dragon and Tarrasch. Before following the arrow, name one square the next move will control.

The progress bar fills with unaided recalls. A guided finish counts toward your study total. Return to Practice to pick up the last unfinished stage or choose Back to my step for the earliest gap.

## Offline opening courses

Open Practice, expand All openings and choose Italian Game, Vienna Game, Caro-Kann Defense, Sicilian Defense, French Defense, Queen’s Gambit, Ruy Lopez, London System, Scotch Game, Scandinavian Defense, Philidor Defense or Petrov Defense. Choose White or Black and select a line. Your side appears at the bottom. The opponent moves automatically. Moves & reasons shows the explanations for both sides. Mixed practice chooses among recorded replies that match the moves so far. Where there is only one reply, it repeats. The gear menu has a Move sounds switch. The highlighted move and arrow show where to go. Select a previous move in the notation to revisit it in guided mode. Use Last branch to compare continuations, or choose another branch directly in the Why panel. Play from memory removes the arrows. Asking for a hint makes the current recall run assisted. The tree tracks study and unassisted recall separately. First completion earns 5 XP for study and 15 for recall.

The twelve courses cover 62 selected lines. Engine scores are from the side moving, in pawn units. Good alternatives within 0.30 of the top evaluation are acknowledged. To complete a specific line, play its recorded moves. All course data ships with the app. External references require internet access. If an older version appears, reload once, close all Chess Coach tabs and reopen with the launcher to activate the updated cache.

Use the gear for Forest, Coast or Plum app colors. Board colors and dark mode remain independent.

Source records are in data/sources and build checks in docs/reports. Run node tests/italian-qa.cjs with the production server running for the offline browser test.



### Opening and sound details

For a quieter start as White try the Queen’s Gambit Accepted and compare how Black handles the offer in the two Declined lessons. As Black try the two Sicilian setups that begin with d6. The Vienna and Caro-Kann courses include longer branches. Use Compare at the end of a related short line to revisit the point where they diverge.

Moves and captures use six clips from your supplied chess recording, bundled for offline use. Captures add a softer first contact. In memory practice a low double tap means try again. A close alternative or a move from a different recorded branch does not trigger the mistake cue. The Move sounds switch controls all of these effects.



## Middlegame and endgame

Open Practice and choose Middlegame or Endgame at the top. Each roadmap has twelve stages with three Lichess positions per stage. In stages 7 through 12, choose a plan before moving. Review the idea opens the lesson during practice. What to remember summarizes it at the end. Memory replay skips the quiz. Continue training opens the suggested drill. Use Browse all 12 stages to explore another topic. Stage 11 teaches protected blocks against checks in Middlegame and when to exchange rooks into a winning pawn race in Endgame. Stage 12 pairs knight and bishop forks with rook checkmates. Look for a second target in Middlegame and count the king’s exits in Endgame. After solving, use Replay from memory to earn 5 extra XP once per position for a clean run without hints or mistakes. Find the moves in order or use Get a hint twice for a highlighted piece and then an arrow. The puzzle plays recorded responses. The notes flag engine preferences where the recorded continuation differs by more than 0.30 pawns.

Free play from start lets you try another plan. Play on from here continues the position on the board, including after a solved line. Take back undoes your last turn and the reply. Return to puzzle restores your guided position and leaves the free-play line. Leaving through Practice keeps the last state per exercise. Both modes are in the browser cache after first load.

Free play uses an original, time-limited local search in a web worker. It is an imperfect training partner. Stockfish 19 Lite depth 14 verified the stored lines separately. The practice game treats threefold repetition and the 50-move limit as automatic draws. The practice limit is 600 half-moves. Run node tests/phase-qa.cjs with the launcher running for offline browser tests.

## Observation

Choose Practice → Observation for ten squares. Find the named square or name the marker by typing a letter and number and pressing Enter. You can also tap the letter and then the number. Mixed alternates the tasks. Flip board changes perspective and Labels changes just this exercise. Misses reveal the crossing column and row. Review missed squares repeats those targets. Your current round and first-try totals are included in backups.



## Best move

In Practice, choose Best move. Consider at least two candidates before moving. Both top moves earn credit. If you find the second choice, try again to get the highest score or compare both moves. Select either explanation to see its move. A dot marks a good answer and a check marks a top answer. Scores are estimates from the mover's point of view. Small differences can change with search depth. The positions come from the Lichess CC0 puzzle records before the setup move. This is a separate exercise from the published Lichess solution.

## Fullscreen

Use the expand icon at the top or F11 in Windows. Escape leaves desktop fullscreen.
