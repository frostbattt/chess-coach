# Chess Coach UI plan

Chess Coach is a desktop-first, English-language, installable web app. The first release covers Level 1 lessons, puzzles, Why notes and saved progress.

## Navigation

Use a left navigation rail on desktop and a bottom bar on mobile. Show Learn, Practice and Progress at launch. Add Play between Practice and Progress when playable games are available.

- **Learn** opens by default. Show the current Level 1 lesson, completion count and one primary button, **Continue training**. It starts the first lesson on a new profile and resumes the last unfinished step on return. Offer 20- and 30-minute sessions with a clear stopping point and optional extra practice beyond 30 minutes. List the lessons below with current and completed states. After Level 1, use the button to revisit missed puzzles.
- **Practice** lists Level 1 puzzles by lesson. Allow retries without changing the learner’s place in Learn.
- **Progress** shows completed lessons, solved puzzles and items to revisit. Link each item to its lesson or puzzle.
- **Play** will offer beginner games and a route to review them.

## Training screen

Keep the lesson title, step count and a short instruction above a large square board. Put the **Why** panel beside the board on desktop and directly below it on mobile. Keep controls within thumb reach. On narrow screens, use the full available board width and avoid horizontal scrolling.

1. Tap a piece and destination, drag a piece, or select squares with the keyboard. Outline the selected square and mark legal destinations.
2. Show feedback in the Why panel. Pair arrows and square highlights with a plain-language explanation. Reveal solution cues after an attempt or on request.
3. Keep the position available for **Try again** after a mistake. Offer **Next** after success. Save the completed step and resume location locally after every move and step. Explain that progress stays on this device.

Follow the system theme by default and offer a light or dark override. Keep pieces, overlays and focus indicators distinct in both themes. Pair color with shapes or labels and provide accessible square names.

## Later releases

- Offer optional placement before the first lesson. Skipping it starts Level 1.
- Add an optional 10-minute session in Learn. Finish the current puzzle when time expires and offer a summary or continued practice.
- Put XP, achievements, a streak with a visible freeze balance and a skill map in Progress. Link skill areas to focused trainers in Practice.
- Add Chess.com PGN file import to Play for move-by-move review using the same board and Why panel.


## Connected courses

Show the learner’s place in the course and provide a way to revisit the preceding idea. In the opening trainer, show a collapsible tree beside the board with the active path highlighted. Offer replay from move one and return to the last decision. Pair each branch with the opponent’s idea, our response and the resulting plan. Start with guided play before mixing learned replies. Link related puzzles back to their course context.
