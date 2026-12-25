# IT-Park Tycoon

**To play:** double-click `index.html`. It opens in the browser. Nothing has to be installed. All visual assets and fonts used for play are local.

The tower overview combines five architectural renders with live navigation and animated characters. Select a letter to focus its answer, then choose the answer in Story. In Build, shaded suites are available to open. The fixed-office furniture and seated staff are part of the illustration. The movable people and furnishings added to flexible rooms use the walkthrough models. The exterior and interiors are reconstructions, with floor 6 as the reference for finishes throughout.

## Career: work in the tower as an employee

A new player sees the main menu. **New career** asks for a name, the look of your character, your unit and position, and gives you an ID card. Then walk to your desk in 3D (the action button says **E · Use computer** in your unit's room) or open **IT Park Workplace OS** with the button **My work** in the header.

The computer has Tasks, Mail, Companies, Calendar, Regulations and Profile, all on the same data. Resident Registration and the two analytics units have a full professional task; the other units start with request triage. Every action shows its minutes. Your head of unit reviews each task in four parts and returns it with notes when a decision is wrong. The kitchen on floor 6 has a coffee machine and water. Positions are game titles, and companies, colleagues and numbers in tasks are invented; see `GAME_DESIGN.md` and `NIZOM_MAPPING.md`.

With the regulations on this computer (`nizom/`, not committed), run `python tools/read_nizom.py` and `python tools/build_nizom.py`: each unit then offers its real posts, and the Regulations app and task briefs show the original duties and rights. Without them the game uses short summaries.

Old saves keep playing the tower and see no menu; **Career ↗** in the header starts a career. `index.html?play=tower` opens the tower game directly (the tests use it).

## First Day at IT-Park

Select Training, Ta’lim or Обучение. The language selector in the header changes the whole game: EN English, UZ Uzbek in Latin letters, ЎЗ Uzbek in Cyrillic letters, RU Russian. The Cyrillic text is made from the Latin text automatically, so correct Uzbek mistakes only in the Latin text. If one Cyrillic word is spelled wrong, add it to `CYR_WORDS` in `js/language.js`. The original clauses of the nizom keep the letters of the source. A lawyer should check the translated legal terms before the game is shared (list in `SOURCES.md`).

The first day has two opening checks, a guided meeting with an optional 3D visit, two practice cases, a returning founder and two final checks. Only independent decisions count toward the first-attempt score. The guide links 37 duties to their source sections. Six of them have detailed examples, with three scenarios each. Revision prioritizes decisions that needed help.

The daily case follows Tashkent time, stores results in this browser and shares only the date and score through the device share menu or clipboard.

## First steps
A new player sees one thing at a time: help the first founder, open a room, play the first work day. Then everything opens. The link "Show everything" skips this, for example if you only want Training. Old saves are not changed.

## Work day

Select **Day** beside Story. Founders come in by lift from 09:00 and wait on floor 5. The bar over each head shows how much patience is left. Choose who goes first in the list, or click the person in the picture. Then the case is played as usual.

The clock moves only when you do something, so there is always time to read. The first click on a waiting person in the picture shows what they think, the second one calls them. A founder who loses patience leaves, costs 2 reputation and comes back the next day. The day closes at 17:00. Day 1 has 4 founders, later days have up to 10. You can switch to Story and back; both keep their place.

| What you do | Minutes | What makes it better |
|---|---|---|
| Ask a question | 5 | Meeting rooms: 1 less for each level |
| Go to the right door | 15 | |
| Go to a wrong door | 35 | Directors' offices: 2 less for each level, at least 15 |
| The three steps | 50 if the division is not open, then 35, 24 and 15 at levels 1, 2 and 3 | Open and improve the division; a training lab takes 2 off everywhere |
| A wrong quick check | 5 | |

The Green lounge on floor 6 gives founders 20 more minutes of patience for each level, a kitchen 8. For each helped founder you get 100 credits, 1 more for each point of reputation (up to 300) and more with startup teams and resident offices. If you help everybody, you get 300 more. In the evening the tower also pays its income for three days.

From day 2 a work day starts with the **morning**:
- **Colleagues.** Hire invented colleagues with one skill each (host, guide, document expert, partner manager, adviser, tea master). Two of them work with you on one day, three after floor 9 is open. The adviser and the tea master have a button that works once a day.
- **Special days** on day 3, 5, 7, 9 and so on, with one new rule each: lift repair, foreign delegation, demo day, hackathon night. Two stars or more give an extra prize.

**Founders come back.** A founder with a company takes a desk in the tower after the first solved case, walks on the floors and returns on a work day with a bigger question. After three visits it is a strong company that pays rent. The list is in Build, "Companies in the tower". It is the same story as in Campus, so an answer in one place counts in the other.

## The ending
When every room on five floors is open, the tower is shown at night with your founders in front of it. "Save the picture" makes a PNG to share. The button "Picture of my tower" in Build shows the same picture earlier, after the first work day.

## How the tower grows

1. **Help founders** in Day or Story and earn credits.
2. **Read what founders said** in the evening. Each complaint has a button that takes you to the room that repairs it.
3. **Open or improve that room** in Build. The card says what it changes on a work day.
4. **Collect stars.** Every floor has three goals, one star each. The next floor needs credits and stars: floor 6 needs 1 star, floor 9 needs 3, floor 10 needs 6, floor 11 needs 9.

A division at level 2 or 3 also pays 25% or 50% more for a solved case. Click any person in the tower to read a thought. It always tells something true, for example which room is missing.

## Sound

The speaker button on the picture turns the sound on and off. The game remembers it. The tones are made in `js/sound.js`, there are no sound files.

## Walk in 3D

Select **Walk in 3D** above the tower. Your first visit starts in the lift lobby on floor 6. The lifts are on both sides. Open the Directory to see your position on the numbered plan and choose a destination. The walkthrough needs a WebGL-capable browser. Three.js and the skyline are bundled for local play.

| Control | Action |
|---|---|
| W A S D or touch pad | Move forward, left, back and right |
| Drag or use left and right arrows | Look around |
| Shift while moving | Walk faster |
| E or the action button | Talk, enter the lift or choose a floor |
| Click or tap a person | Approach and talk |
| M or Directory | Walk automatically to a room, colleague, visitor or lift |
| Escape | Dismiss the panel, then exit the walkthrough |

Walk through the centre of each sliding glass door. Select an elevator destination inside the cabin. All five floors can be visited, even when a floor is locked for construction. Move manually to cancel guided walking. If furniture blocks a route, step back to the central aisle and try again.

Talk to the active visitor near the lobby. Interview them, pick a recommendation and follow the route. If the department is on another floor, select it in the lift. Use the action button at the destination. Your results, trust, appointments, credits and staff changes are shared with the tower. Exit 3D to save your position. Time pauses in the walkthrough until you advance the day or choose an activity.

Find ready founders under Directory. Select Next day there to advance appointments. Up to four returning visitors are available per group. Hire or manage Saida, Otabek and Rano directly. Department staff can explain their work.

The five floors follow the supplied plans, with six working lift cabins per floor. Stairs and service spaces are closed. Dimensions and furniture outside the filmed areas are estimates. The people and skyline are fictional. On your first visit after updating from the old layout, your position resets to the lobby. Your story and team carry over in the same browser and save.

## Life on campus

Open **Campus** beside Story and Build. The campus uses your tower budget, reputation, calendar and local save. While this view is open, time advances through Next day and activities. You can leave and resume an event.

- **Founder desk**. Solve a case in chapters 1–4. The result button takes you to that visitor. Each of the 28 visitors has three more meetings. A direct referral brings them back in one day. A detour takes three. Interviews and quick checks affect trust. Launch strategy affects staffing, investor expectations, referrals and future income. Look below the choices for a joint project once you meet a matching partner.
- **Expansion**. Open regional branches or foreign desks and recruit companies. The 37 chapter 5–9 cases add contacts and reduce setup costs. Four trust and a foreign desk unlock exports.
- **Learning centre**. Hire a mentor, producer or trade adviser. Training unlocks promotions. Events and incidents can push morale below 40, temporarily suspending bonuses. Rest or a garden picnic restores morale.
- **Pavilion and garden**. Run competitions, hackathons, investor meetings and mentoring sessions. Respond to urgent issues from the orange notice.
- **Career**. Select your rank to review the journal. Earn XP through cases and campus work. Each promotion adds five credits per day, from intern through CEO.

Replay improves case stars without resetting a visitor's first history. Older saves use previously earned stars for initial trust. Saves are local to the browser and file location. Keep the files together and reload an already open tab after updating.

Select **Office view** during story conversations to explore eight real sixth-floor photographs. **Tower view** restores the isometric floor controls. The campus illustration, locations, visitors and business outcomes are fictional. Photo portraits of visitors are generated. Division staff are 3D characters.

## What is where

| File | What it holds | Change it when |
|---|---|---|
| `js/overview.js`, `css/studio.css` | Tower artwork, walking frames, live room labels and controls | Update the overview |
| `js/walk.js`, `css/walk.css` | First-person office, lifts, doors, signs and controls | Update 3D play |
| `js/folk.js` | All 3D people: faces, hair, clothes, feelings, walking. Also the figures on the map and the staff portraits | You want people to look different |
| `tools/make_figures.py` | Draws `assets/commute.webp` again from the 3D people | After every change of looks in `js/folk.js` |
| `js/campus.js`, `js/office.js`, `css/campus.css` | Campus, visitor history and office photos | Update the simulation or views |
| `js/text-uz.js`, `js/text-ru.js` | Uzbek (Latin) and Russian text of all 65 cases | You correct a translation, or after every change in the English cases |
| `js/language.js` | Texts of buttons, divisions, chapters and laws, and the rules that make Uzbek Cyrillic | You add a button or a division |
| `js/text-campus.js` | Uzbek and Russian text of the campus and the 3D walk | You change text in `campus.js` or `walk.js` |
| `js/day.js` | The work day: how many founders come, when, and their patience | You want the day easier or harder |
| `js/team.js` | Colleagues, their skills and prices, and the special days | You want another colleague or special day |
| `js/homes.js` | Founders who have a company in the tower and come back | You want them earlier, later or more often |
| `js/start.js` | The first steps of a new player | You want another order at the start |
| `js/finale.js` | The ending and the picture to share | You want other numbers or another scene |
| `js/grow.js` | What rooms do for a work day, complaints, stars and goals of the floors, thoughts | You want other goals, or stronger or weaker rooms |
| `js/sound.js` | All tones | You want other sounds |
| `js/3-questions.js` | Original 28 people, answers, steps, laws and quick checks | You want new or better questions |
| `js/1-floors.js` | Rooms and division names on floors 5, 6, 9, 10, 11 | A division moves or changes its name |
| `js/2-rules.js` | Money, reputation, building, saving, buttons | You want a different balance |
| `js/4-story.js` | Chapters, the way a case is solved, camera, faces | You want a different flow |
| `js/5-drawing.js`, `6-people.js`, `7-scene.js` | Furniture, lifts, stairs, walking people, the picture | You want a different look |
| `css/style.css` | Colours, sizes, phone layout | You want a different design |
| `tools/check.html` | Finds missing parts in the questions | After every change in the questions |
| `tools/test_languages.py`, `tools/test_day.py` | Check that no English is left, and play whole work days | After a change of text or of the work day |
| `js/work-rules.js` | Rules of the career: units, positions, tasks, checks. Also runs in Node | You change a task, a check, minutes or positions |
| `js/career.js`, `js/workos.js`, `css/workos.css` | Main menu, registration, ID card, Workplace OS | You change a career screen |
| `js/text-work.js` | Uzbek and Russian text of the career | After every new career text; `node tools/work_strings.js` lists missing rows |
| `tools/test_career.py` | Plays the first career day, 3D desk and coffee, reload, languages | After a change of the career |
| `tools/test_start.py` | Clicks through the first steps, colleagues, special days, visits and the ending | After a change in `js/start.js`, `team.js`, `homes.js` or `finale.js` |
| `tools/test_grow.py` | Plays many days, builds what founders ask for and prints when floors open | After a change of prices, goals, minutes or patience |
| `SOURCES.md` | Where each fact comes from | You check or update a fact |
| `CHANGES.md` | Who changed what | After every change |

## New chapters and photo hunt

Select Chapters and open chapters 5 through 9 for the 37 new cases in `js/dispatch.js`. Each includes an interview, a choice of teams, a handoff, three steps and an evidence check. See SOURCES.md for the internal source index. Team visits and case details are fictional. Some regulations are drafts.

Open Office hunt to find four objects in floor 6 photos. A hint outlines the target. Completing the route earns 120 credits once per saved game. The hunt pauses the simulation. The tour uses photos 01, 02, 07 and 12. Office view also includes 03, 04, 08 and 11, so check permission before sharing this copy outside the organisation.

## Working with Claude and GPT at the same time

1. **Give each one a different file.** For example: GPT works on `js/3-questions.js`, Claude on `js/4-story.js`. Two of them in one file will overwrite each other.
2. **Start every GPT chat with:** "Read AGENTS.md first." In Codex, open this folder and it finds the file itself.
3. **Ask for one line in `CHANGES.md`** after every change. The other one reads it first.
4. **Tell Claude when GPT has changed something:** "Read the tyccon game folder again before you continue." Claude does not see changes by itself.
5. **Copy the folder before a big change.** Then you can always go back.

The game on claude.ai does not change when you change this folder. Ask Claude to update it from here.

## Before you share anything with GPT

`source-materials` holds internal documents: the regulations (nizom), office photos and floor plans with staff names. The game uses only the eight photo copies in assets. Check that you may upload these files to another service.
