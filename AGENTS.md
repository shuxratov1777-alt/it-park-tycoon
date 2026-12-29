# Instructions for AI assistants (Claude, GPT, Codex)

IT-Park Tycoon is a browser game set in the real IT-Park tower in Tashkent. Founders arrive with a business or legal question. The player asks two questions, chooses one of three answers, goes with the person to the right division, follows three steps and passes a quick check. Every case must end solved.

## Before you change anything
1. Read `CHANGES.md`. Another assistant may be working here too.
2. Read the newest version of the file from disk. Never write a file back from memory.
3. Change only the files the user gave you. Keep edits small. Do not reformat a whole file.

## After you change something
1. Open `tools/check.html`. It must say that all questions are complete.
2. If Python and Playwright are available, run `python tools/test_game.py`. `problems` must be empty.
3. After a change of text run `python tools/test_languages.py`, after a change of the work day `python tools/test_day.py` and `python tools/test_start.py`. All must report no problems.
4. Look at the game at 1280 px and at 390 px wide.
5. Add one line to `CHANGES.md`: date, who, files, what.

## How the code works
- Plain HTML, CSS and JavaScript. No framework, no build step. It must work with a double-click, so do not use ES modules, `fetch` of local files or npm packages.
- The scripts load in the order written in `index.html` and share one global scope. Do not declare the same name twice.
- `S` is the saved state (`localStorage` key `itpark-tycoon-1`). `S.story` is the current case. If you change its shape, raise `v` in `freshStory()` and convert old saves in `start()`.
- Phases of a case, `S.story.ph`: `ask` > `go` > `sent` (wrong door or wrong advice) > `go` > `plan` (three steps) > `check` > `result`. Outside a case: `end`, `menu`, and on a work day `daystart` (the morning), `day` (the lobby), `dayvisit` (a founder with a company) and `dayend`.
- Drawing is a canvas in isometric view: `P(x, y, z)` gives the screen point, `box()` draws a block, `add(L, x, y, fn)` puts a thing in the drawing order. In `box()` use 6-digit colours (`#ffffff`, not `#fff`).

- The map is drawn by `js/overview.js`: floor pictures from `assets/floor-*.webp`, then people, the name plate of the division and the labels. `js/5-drawing.js` is only the fallback while the pictures load.
- Reflections are in `js/reflections.js`. A new glossy material gets an `ssr` value in `Materials.SPEC` (0 = none); do not make matte surfaces reflective. Glass comes only from `Materials.glass()`. Global objects made with `const` are not on `window`: test them with `typeof X!=='undefined'`. After a change run `python tools/test_reflections.py --sheet`.
- Office objects come from `props()` (js/props.js). Make new models there from cached shapes, never with a new geometry for each copy. Small things get a `lod` distance. Give important objects an `anchor()`. List every new asset in `assets/LICENSES.md`. After a change run `python tools/test_props.py --sheet`.
- Architectural details of the 3D floors come from `kit()` (js/arch.js). Build new fittings there, in metres, and register anything solid with `wall()`. Do not change the plan, door positions or lifts. After a change run `python tools/test_arch.py after --sheet`: all rooms must be reached and nothing may be blocked.
- Materials of the 3D walk come from `Materials.get(name, colour)` in `js/materials.js`. Do not create a new `MeshStandardMaterial` for a surface the library has. A new plain colour that is not plastic needs a row in `SEM` in walk.js. A new texture must be CC0, go through `tools/build_materials.py` and get a row in SOURCES.md. After a change run `python tools/test_materials.py high --sheet` and look at `tools/shots/materials/sheet-high.jpg`.
- Rendering of the 3D walk is in `js/render.js` (`Render`): graphics presets, shadows, HDR post-processing. Draw through `pipe.render()` in walk.js, never `engine.render()`. A new lit mesh gets shadows from `Render.shadows(root, on, cast)`. After a change of light or materials run `python tools/test_render.py . after low,high --fast` and compare the pictures in `tools/shots/render/` with the `-before` ones.
- Every person has a description from `Characters.describe()` (js/characters.js). Keep it the one source of identity (role, unit, look, ID card) for NPCs, the player and multiplayer. The people in 3D are Rocketbox avatars (assets/characters, MIT) driven by the procedural figure as an invisible guide; add avatars only with `tools/build_characters.py` and list them in assets/LICENSES.md. Their movement is `js/animator.js` with Rocketbox clips (`tools/build_animations.py`); walk.js only chooses the activity. After a change run `python tools/test_characters.py --sheet` and `python tools/test_animations.py --sheet`.
- 3D people live in `js/folk.js`. `Folk(THREE).human(id, female, kind)` builds a person, `.gait()` moves it, `.feel('calm' | 'happy' | 'unsure' | 'cross')` changes the face. Do not put photos on 3D heads.
- `LOOKS` in `js/folk.js` has one short code per person in the same order as `SIT` (hair, glasses, beard). Keep it like the photo portrait. After a change run `python tools/make_figures.py`.
- `Crew.who(floor, room)` gives the colleague of a division. The map, the story card and the 3D walk use the same one.
- If a founder would stand behind a wall or on the stairs in a floor picture, correct the spot in `doorOf()` in `js/4-story.js`.

- Languages: `LANG` is 0 English, 1 Uzbek (Latin), 2 Russian, 3 Uzbek (Cyrillic). Never write Cyrillic Uzbek by hand: `cyr(text)` makes it from the Latin text, and `byLang([en, uz, ru])` picks the right one. Do not use `row[LANG]`, because there is no fourth column. In Uzbek Latin write o‘ and g‘ with ‘ and the hard sign with ’; `cyr()` needs both. Exceptions are in `CYR_WORDS`, Latin names in `CYR_KEEP`. `Words.use(lang)` in `js/language.js` puts the texts of that language into `SIT`, `FEEL`, `STEPS`, `LX`, `CLUE`, `CHK`, `REF`, `LAW`, `CH`, `FLOORS` and `TYPES`, so all other code simply reads those lists. Never write separate screens for one language.
- New text in the story, the header or a toast: write `tl('English {0}', value)` and add a row `English|Uzbek|Russian` to `UI_ROWS`. New text in the campus or the 3D walk: add a row to `js/text-campus.js`; it is replaced on the screen.
- The work day is `Day` in `js/day.js`. While it is on, `S.story` is the day's case and the normal story waits in `S.shift.other`.
- Growth is `Grow` in `js/grow.js`. `Grow.help()` gives what all open rooms do for a work day, `Grow.steps(floor, room)` the minutes of a division, `Grow.wishes()` the open complaints, `Grow.GOALS` the three goals of each floor. Prices and stars of the floors are in `NEED` in `js/1-floors.js`.
- `Day.pass('ask' | 'right' | 'wrong' | 'miss' | 'done')` moves the clock and notes what cost time. Every number that a player feels must also be written on the screen; do not add hidden rules.
- After a change of prices, goals, minutes or patience run `python tools/test_grow.py`. The mixed player should lose somebody on the first days, help everybody after building, and open floor 11 around day 10. The lazy player should fall behind from day 4.
- First steps: `S.intro` is 1, 2 or 3 in a new game and missing later. What each step hides is in `css/studio.css` (`body.g1`, `g2`, `g3`). In tests call `Guide.finish(true)` first.
- Colleagues and special days are `Team` in `js/team.js`. `Team.add('wait' | 'wrong' | 'steps' | 'pay')` goes into `Grow.help()`; the rooms alone are used to judge complaints. A new colleague needs a name that is not the name of a real employee, a row in `MATES`, in `UI_ROWS` and in `STAFF_RU`.
- Founders with a company are `Homes` in `js/homes.js`. Their state is `S.park.people`, the same as in Campus. `Park.offer(x)` gives the question and the answers, `Park.decide(i, k)` takes an answer.
- People who stand on the map have `w.look` or `w.q`; `Day.pose(w)` gives the pose. Poses are in `gait()` in `js/folk.js`: cheer, cross, low, phone, watch, hands, sit, sitphone, sitwatch.
- `js/finale.js` must not use picture files: a page opened with a double-click may not save a canvas with file pictures on it.
- `Sound.play('click' | 'bell' | 'door' | 'right' | 'wrong' | 'solved' | 'leave')`.

## How to add a person
All lists in `js/3-questions.js` have the same order. Person number `i` needs a row in each of them:

| List | Row |
|---|---|
| `SIT` | `{n, b, h, short, q, niz, a}`: name, business, `h` = i, short text, question, duty of the division, 3 answers |
| `FEEL` | 3 lines, `'h|text'`: h happy (only the best answer), u unsure, a angry, s sad |
| `STEPS` | 3 pairs `[short step, detail]` |
| `LX` | laws: `[key in LAW, [[point, meaning], ...], optional note]`, or `[]` |
| `CLUE` | 2 pairs `[question, reply]` |
| `CHK` | `[question, right answer, wrong, wrong, why]` |
| `REF` | `'i.k': 'text'` for each answer that leads to the wrong division |

Then add the same block to `js/text-uz.js` and `js/text-ru.js`. The 16 lines of a block are explained at the top of `js/text-uz.js`.

An answer is `{t, f, to, st, cr, rep, h, r}`: text, floor, room number, stars, credits, reputation, result title, result text. No `f` and `to` means it is the player's own advice. `st: 3` is the best answer, and there is exactly one. `st: 2` is half right, `st: 1` is wrong. Room numbers are the positions in `PLAN` in `js/1-floors.js`, starting from 0.
Chapters are in `CH` in `js/4-story.js`. Chapters 1 to 4 are in `js/3-questions.js`, chapters 5 to 9 in `js/dispatch.js`.
Men are listed by number in `lookOf()`, because they get short hair.

## Rules for the content
- **Never invent a law, number, date or duty.** Check it on lex.uz or an official IT-Park page and add it to `SOURCES.md`. If you cannot confirm it, leave it out and tell the user.
- A real division never gives wrong advice. If it is the wrong door, it explains its job and names the right division.
- Send each question to the division that has this duty in its regulation (nizom).
- The people are invented. Do not use names, faces or photos of real employees.
- Write IT-Park with a hyphen. Use simple, short English and the en dash or a comma, not the long dash.
- Brand colours: `#7dba28` green, `#1e1e1e` black, `#d9d9d9` grey, white. Font: Gilroy, with Montserrat as the replacement.
- This is not legal advice. Keep the note in the first question.
