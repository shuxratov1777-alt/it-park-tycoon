# Bugs

Found in the Phase 0 audit on 25 December 2026. Each bug was reproduced in headless Chromium (Playwright) before and after the fix. The script is `repro.py` in the audit notes; the same checks are in `tools/test_career.py` and the existing tests.

| ID | Severity | Status |
|---|---|---|
| B1 | High | Fixed, verified |
| B2 | Medium | Fixed, verified |
| B3 | Medium | Fixed, verified |
| B4 | Low | Fixed, not reachable from the screen |
| B5 | Design question | Open, needs a decision |
| B6 | Medium | Fixed in the new code before release, verified |

## B1. "Next day" gave free money
- **Steps:** open Campus, click "Next day →" 50 times.
- **Expected:** days pass, nothing is paid for free.
- **Actual:** 50 days passed at once, +1 430 credits and +7.5 reputation, even with the speed on Pause.
- **Cause:** `newDay()` in `js/2-rules.js` pays income, reputation and project work. Campus (`wait`, `picnic`, `clinic`, `wrap`) and the 3D directory (`advance`) called it without a limit.
- **Fix:** `newDay(true)` moves only the calendar. Campus and the 3D walk use it. Files: `js/2-rules.js`, `js/campus.js`, `js/walk.js`.
- **Check:** after the fix, 50 clicks give 50 days, 0 credits, 0 reputation. `tools/test_grow.py` still shows the same balance.

## B2. A returning founder skipped the waiting time
- **Steps:** a founder with a company is planned for work day 2. Before they arrive, take their next step in Campus (they are now due on a later day). Call them in the lobby and answer.
- **Expected:** they have nothing to ask today.
- **Actual:** they moved forward two steps on one day.
- **Cause:** the guest list of the day is made in the morning and is not checked again. `Park.decide` did not check `due`.
- **Fix:** `Park.decide` refuses a founder whose `due` is later than today. `Day.call` lets such a founder go with a short message. Files: `js/campus.js`, `js/day.js`, row in `js/language.js`.

## B3. A finished founder blocked the lobby
- **Steps:** as in B2, but finish the company (step 3) in Campus first.
- **Expected:** the visit is skipped.
- **Actual:** the answer button did nothing. The founder lost patience, left, cost 2 reputation and a complaint.
- **Fix:** the same check in `Day.call` as in B2.

## B4. Campus charged twice for the same partnership
- `S.cash -= cost` ran before the check that the partnership already exists. The screen redraws, so a player could not click twice. The money is now given back in that case. File: `js/campus.js`.

## B5. Replaying a solved case pays again (not changed)
- `finish()` in `js/4-story.js` pays the credits and reputation of a case each time it is solved, also in a replay. The chapter bonus is paid only once. This can be farmed. It may be on purpose, so it was not changed. **Decision needed:** pay only for better stars, or pay less for a replay.

## B6. Wrong decisions could still be approved (new career code)
- Found by `tools/test_career.py` during development: sending every application to the Expert Council scored 72 of 100 and the manager approved it.
- **Fix:** each task kind now also has a pass rule (all decisions right, the other unit asked). Points alone are not enough. File: `js/work-rules.js`.

## Checked and not bugs
Double clicks on result and check buttons, re-entering a phase, the chapter bonus, the Office hunt prize, duplicate company records or appointments, `Day.end` paying twice, duplicate global names across the 29 scripts, event listeners added on every redraw, career XP in Campus, and `JSON.parse`/`localStorage` without try/catch. There are three day counters (`S.day` tower days, `S.days.n` work days, the real date in Training); they are kept in step on purpose. The career has its own clock, see `ARCHITECTURE.md`.
