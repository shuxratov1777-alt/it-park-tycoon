# Changes

Newest first. One line for each change: date, who, files, what.

- 2026-12-25, Claude, js/language.js, locale, academy, walk, index.html, tools/test_languages.py, docs. Fourth language: Uzbek in Cyrillic (ЎЗ). It is made from the Uzbek Latin text by `cyr()`, so there is no second translation to keep up to date.
- 2026-12-25, Claude, new js/grow.js, tools/test_grow.py; index.html, js/1-floors.js, 2-rules, 4-story, 7-scene, day, language, overview, css/studio.css, tools/test_day.py, tools/test_languages.py, docs. Build, Day and Story are one game now. Rooms help the work day (patience, minutes, credits) and the card of every room says how. In the evening founders say what was wrong, with a button to the room that repairs it. A click on a person shows a thought. Each floor has three stars; stars and credits open the next floor, reputation no longer does. A day in the tower takes 8 seconds instead of 2, and a work day pays three days of tower income. Old saves keep their floors and get the stars they already earned.
- 2026-12-25, Claude, new js/language.js, js/text-uz.js, js/text-ru.js, js/text-campus.js, js/day.js, js/sound.js, tools/test_languages.py, tools/test_day.py; index.html, js/2-rules.js, 4-story, 6-people, 7-scene, academy, campus, folk, locale, overview, walk, css, assets, docs. Full Uzbek and Russian stories for all 65 cases, campus, building and 3D (one story code for three languages; the short stories and the hint that showed the answer are gone). Work day in the tower: founders come by lift, wait on floor 5 and lose patience; the old text-only work day in Training now opens it. Sound with an on/off button. The three developers in Analytics are modelled like everybody else, without photos on heads. Pictures are WebP now: the game loads 6 MB instead of 25 MB. No longer used, can be deleted: assets/analytics.js, assets/faces.js, assets/campus.png and the PNG files that have a WebP copy (floor-*, towers, visitors, contacts, commute, kit).
- 2026-12-25, Codex, index.html, js, css, assets and docs. Combined the Desktop office and character updates with training and Analytics.
- 2026-12-25, Codex, walk.js, walk.css, analytics.js and index.html. Added three developer avatars and conversations in floor 6 Analytics and fixed lift detection beyond cabin walls.
- 2026-12-25, Codex, training, missions, locale, story, walkthrough and interface. Added trilingual induction, work shifts, daily sharing, revision and compact localized story routes.
- 2026-12-24, Claude, new js/folk.js, tools/make_figures.py, tools/test_people.py; js/walk.js, js/overview.js, js/4-story.js, js/6-people.js, css/campus.css, css/studio.css, index.html, assets/commute.png, Lift-lobby.jpg, Office-3D.jpg, Tower.jpg, docs. Visual repair. New 3D people with real faces, hair, clothes and feelings instead of photos on heads. Division names over the doors in 3D and on the map. Feelings and the colleague of the division are back in the story. Fixed: rooms shown as "Elevator", signs cut by walls, stretched textures, people behind the lifts or on the stairs, labels under buttons, phone layout upright and sideways. `assets/faces.js` (7 MB) is no longer used and can be deleted.
- 2026-12-24, Claude, CHANGES.md: copied the Codex version from Documents/Codex/2026-12-24/sho/outputs into this folder and tested it. No game code changed. IT-Park-Tycoon.zip was not copied, because it holds the same files.
- 2026-12-24, Codex, overview, story, people, campus, CSS, index, visual assets and documentation. Replaced the tower overview with five interactive architectural renders, 3D character frames, new campus exterior and responsive controls.
- 2026-12-24, Codex, index.html, js/walk.js, assets/faces.js, tools/test_layout.py and docs. Rebuilt five floor layouts, furnishings, lifts and routing, added numbered maps, textured faces, tailored clothing and animated foot placement.
- 2026-12-24, Codex, walkthrough, campus, renderer, assets, tests and docs. Added first-person 3D on five floors with animated people, working lift and in-person follow-ups.
- 2026-12-24, Codex, game, assets, tests and docs. Added 28 return stories, 14 joint projects, career, teams, events, incidents, offices, campus and photo views.
- 2026-12-24, Codex, HTML/CSS/JS, assets, tools and docs. Added 37 duty-based cases, nine chapters total, photo hunt, office lighting, skyline and responsive controls.
- 2026-12-24, Claude, all files: first version of this folder. 28 questions in 4 chapters. The one-file game from claude.ai was split into separate files; it plays the same.

## Working on now

Write here who works on which file. Delete the line when it is finished.

- (nobody)
