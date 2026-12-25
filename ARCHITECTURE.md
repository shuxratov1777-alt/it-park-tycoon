# Architecture

## Today
Plain HTML, CSS and JavaScript in one global scope, no build step, opened with a double-click (see `AGENTS.md`). Scripts load in the order of `index.html`. Everything is saved in `localStorage` under `itpark-tycoon-1` as one object `S`.

```
index.html
 ├─ tower game: 1-floors, 2-rules (S, money, save), 3-questions + dispatch (65 cases), 4-story, day, grow, team, homes
 ├─ pictures: overview (floor renders), 5-drawing, 6-people, 7-scene (start(), main loop), folk (3D people, portraits)
 ├─ campus.js, office.js, tour.js
 ├─ walk.js (first-person 3D, Three.js r160)
 ├─ missions.js + academy.js (Training, own save key)
 ├─ language.js, text-uz/ru/campus.js, locale.js (4 languages)
 └─ career (new):
     text-work.js   texts of the career, wt('English', …) like tl()
     work-rules.js  Work: units, positions, task kinds, act(state, action) → {ok, err, ev}. No DOM. Runs in Node too.
     career.js      Career: main menu, registration, avatar, ID card, header button
     workos.js      WorkOS: the computer (Tasks, Mail, Companies, Calendar, Regulations, Profile)
 nizom/nizom-data.js (local only, not committed): NIZOM, made by tools/build_nizom.py. Work.useNizom() gives each unit
     its official title, kind, real posts and verbatim duties. Missing file = the game uses summaries.
```

## The rule of the career layer
**Every change of `S.career` goes through `Work.act()`.** The screen (Workplace OS, the 3D walk) only builds an action like `{type: 'mark', task, i, value}` and draws the result. `act()` checks the action (position, task state, allowed values), moves the clock, delivers replies of colleagues and companies, and returns events for toasts and sounds.

Why: the brief asks for one authoritative state and for multiplayer later. Because `work-rules.js` has no DOM and ends with `module.exports`, a Node server can load the same file and run the same `act()` on its own copy of the state. The client then sends actions, not results, and cannot claim a score, a promotion or a permission. Tasks are made from a seed with a small seeded random, so the server and the client build the same task.

## State
`S.career` (version `v: 1`):

| Field | What |
|---|---|
| `id, first, last, display, look` | identity and avatar choices |
| `dept, pos, mode` | unit (`u0`…`u36`), position, casual or professional |
| `clock {day, min}` | the career clock, 09:00 to 18:00 |
| `needs {energy, stress}`, `coffee` | light needs; time of the last full coffee |
| `tasks[]` | `{id, kind, unit, duty, status, due, data, tries[]}`; status new → active → review → revise/done |
| `mail[]`, `cal[]`, `wait[]` | messages, calendar, replies that will arrive at a given time |
| `firms{}` | companies met in the career, with status, trust and history |
| `perf[]`, `history[]`, `xp`, `earned`, `skills` | evaluation and career record |

**Save safety.** `Work.migrate()` checks a loaded career. A career that cannot be used is moved to `S.careerOld` and never deleted. A new version must convert the old one in `migrate()` and raise `VERSION`.

## Known limits and decisions
- **Two clocks.** The tower keeps `S.day` (8 seconds a day while it runs); the career has `S.career.clock`. They are separate on purpose for now: the tower clock runs in real time and would break career deadlines. Phase 4 should join them into one world clock (see `ROADMAP.md`).
- **Companies.** The career makes its own invented companies in `S.career.firms`. The founders of the tower live in `S.park.people`. Joining them is Phase 4.
- **3D hooks.** `walk.js` asks `Career` and `Work` for three spots (own desk, coffee machine, water) and for in-person answers of a colleague. It changes nothing else in the walk.
- **Multiplayer** is not built. The plan is in `MULTIPLAYER.md`. A Node server cannot be opened with a double-click, so it will be an extra folder `server/` and the single game keeps working without it.
- **Not in one big file.** The new code is four files of 200 to 500 lines with one job each.
