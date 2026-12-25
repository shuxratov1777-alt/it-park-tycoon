# Test report

25 December 2026, Windows 11, Python 3.14, Playwright with Chromium headless shell 161, Node 24. All results below come from real runs. Performance was not measured.

## Before the changes (baseline)
All 10 existing scripts ran and passed: test_game (195 games, no problems), test_languages, test_day, test_start, test_grow (good, mixed, lazy: 0 problems), test_campus, test_walk, test_people, test_overview, test_layout.

## After the changes
| Script | Result |
|---|---|
| test_game | 195 games, `problems: []`, no sideways scroll at 1280 and 390 px |
| test_languages | 0 problems |
| test_day | full days played, story kept |
| test_start | 0 problems |
| test_grow | good, mixed, lazy: 0 problems each |
| test_campus | no errors |
| test_walk | lift ride and save of position work |
| test_people | 65 people, 55 staff, no problems |
| test_overview | 1440 and 390 px passed |
| test_layout | 5 floors, 6 lifts each, no errors |
| **test_career** (new) | **0 problems**, at 1280 and 390 px |
| `node tools/work_strings.js` (new) | all career texts have Uzbek and Russian rows |

The existing tests now open `index.html?play=tower`, because a brand-new game shows the career menu first.

## What test_career covers
Menu on the first visit; the first name is required; avatar choices are saved and a portrait is drawn; the original clause is shown for Resident Registration; ID card; Workplace OS without sideways scroll; task opened; request to Control and Execution, answer after waiting, answer in mail; a wrong first try is returned with notes; a right second try is approved with the average of both tries; companies change status; the second coffee gives less than 4 energy; the follow-up notices raise trust; a non-head cannot review and a closed task cannot be changed; every app opens; the library search; end of day pays and gives a new task; the career is identical after a reload and no menu is shown; Uzbek, Russian and Uzbek Cyrillic OS screens contain none of the checked English words; in 3D the prompt "E · Use computer" in the own room opens the OS, and the floor 6 kitchen machine runs the whole coffee flow; an old save sees no menu; a broken career is kept in `S.careerOld`.

## Bugs, checked before and after the fix
B1 to B4 in `BUGS.md` were reproduced and then shown fixed with the same script (50 "Next day" clicks: +1 430 credits before, 0 after).

## Screenshots looked at
`tools/shots/` (not committed): menu, avatar, ID card, revision, profile, desk in 3D, coffee in 3D. Two defects were seen and fixed: the action bar covered the table, and a revision used the success colour.

## Not tested
Real mobile touch in 3D, other browsers than Chromium, long sessions (memory), frame rate, screen readers.

## Second run: with the regulations (25 December 2026)
After the 37 regulations were added in `nizom/` and read into `nizom/nizom-data.js`:
- `tools/read_nizom.py`: all 37 files match the SHA-256 prefixes cited by the game.
- All 11 test scripts pass again (test_game 195 games no problems, test_languages 0, test_day, test_start 0, test_grow good/mixed/lazy 0, test_campus, test_walk, test_people, test_overview, test_layout, test_career 0).
- test_career also checks: the posts offered are the unit's real posts, the most common post is chosen, the ID card shows "Chief manager", the task brief marks at least 5 real clauses including the deadline clause.
- test_career was also run with `nizom/nizom-data.js` moved away: 0 problems, so a copy without the internal files works.
- `node tools/work_strings.js` now also finds strings inside conditions; it found 4 old untranslated ones ("Send again" and others), which were added.
- Screenshots looked at: registration with Accounting posts, task brief with marked clauses, Regulations in Russian. Fixed: a wrong default post and stretched cards in the library.
