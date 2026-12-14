# The Great Communication Festival: Level 2 Language & Communication EOS

A gamified End of Skill assessment: 3 chapters (milestones), 6 missions each, 18 in all.

## Run it

Open `index.html`. It needs no internet connection, build step or server.

- Built for landscape screens. A phone held upright is asked to turn sideways.
- `index.html?qa=1` adds an **LMS payload** button to the report, for reviewers.
- Reloading starts a new attempt when there is no LMS, as in the original.

## Missions

Each mission is a game layer over one original question. The answer options keep their original wording and marks.

| # | Mission | Activity | Item | Marks |
|---|---|---|---|---|
| 1 | The Listening Challenge | Pin a badge on a volunteer | L2-LC-001 | 4 |
| 2 | The Meeting Detective | Stamp Sam's record | L2-LC-002 | 6 |
| 3 | Resolve the Conflict | Choose a speech balloon | L2-LC-003 | 10 |
| 4 | Message Delivery | Fly a paper plane into the chat | L2-LC-004 | 4 |
| 5 | The Official Email | Fit a jigsaw piece | L2-LC-005 | 6 |
| 6 | Communication Inspector | Turn the scanner dial | L2-LC-006 | 10 |
| 7 | The Visitor Guide | Hand over a book | L2-LC-007 | 4 |
| 8 | The Food Explorer | Flip drafts and print one | L2-LC-008 | 6 |
| 9 | The Confused Visitor | Finish a comic | L2-LC-009 | 10 |
| 10 | The Action Poster | Plug in a cable | L2-LC-010 | 4 |
| 11 | The Missing Library Book | Put an announcement in order | L2-LC-011 | 6 |
| 12 | Fix the Announcement | Pick a repair tool | L2-LC-012 | 10 |
| 13 | The Commentary Studio | Push up a mixer channel | L2-LC-013 | 4 |
| 14 | The Goal Replay | Hit a buzzer | L2-LC-014 | 6 |
| 15 | The Final Minute | Point a crowd camera | L2-LC-015 | 10 |
| 16 | The Speech Rehearsal | Swing a spotlight | L2-LC-016 | 4 |
| 17 | The Surprise Question | Open a plan, then order its steps | L2-LC-017 | 6 |
| 18 | The Grand Finale Speech | Catch a thought cloud | L2-LC-018 | 10 |

Two missions collect more than they score:

- **Mission 11** scores only which part is placed first.
- **Mission 17** scores only the plan chosen, not the order of its steps.

The full order is kept in the saved state (`activityLog`). It is not in the LMS payload.

## Question audio

Each mission reads its question out on arrival. The options are on screen, but nothing can be tapped, dragged or typed until the clip ends. The bar in the footer follows the clip's real length, so replacing a file in `vo/` needs no other change.

- Muting silences the question but does not shorten the wait.
- If a clip is missing, blocked or stuck, a timer takes over, so the mission always unlocks.
- **Hear it again** replays the question without locking the options again.

## Scoring

The question bank (`js/content.js`) and scoring code (`js/assessment.js`) come from the original assessment: 120 Rank Points, the same bands and the same `ulipsu.eos-result.v1` payload. Learners see no right or wrong feedback until the report. A choice can be changed until Next locks it.

## Before going live

- **LMS submission is a placeholder.** `LMSAdapter.submit` in `js/assessment.js` is the original's stub: it waits briefly and reports success, but sends nothing. Connect it to your LMS.
- **Voice-over clips.** Recorded clips for Ms. Maya (`open1`–`open3`, `ch1`–`ch3`, `m1`–`m3`, `finale`) and the 18 missions (`L2-LC-001`–`L2-LC-018`) are stored in `vo/<clip id>.mp3`; any missing clip falls back to the browser's own voice.

## Files

- `js/missions.js`: the 18 activities
- `js/main.js`: screens, navigation, report
- `js/kit.js`: drag and tap, sound, background music (`BGM.mp3`), voice
- `css/shell.css`, `css/missions.css`: layout and mission styles
- `Assets/Images/`: artwork generated with Codex
- `Assets/Fonts/`, `Assets/Logo/`: copied from the sample project
