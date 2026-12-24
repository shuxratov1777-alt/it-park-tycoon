# IT-Park Tycoon

**To play:** double-click `index.html`. It opens in the browser. Nothing has to be installed. All visual assets and fonts used for play are local.

The tower overview combines five architectural renders with live navigation and animated characters. Select a letter to focus its answer, then choose the answer in Story. In Build, shaded suites are available to open. The fixed-office furniture and seated staff are part of the illustration. The movable people and furnishings added to flexible rooms use the walkthrough models. The exterior and interiors are reconstructions, with floor 6 as the reference for finishes throughout.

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
| `tools/make_figures.py` | Draws `assets/commute.png` again from the 3D people | After every change of looks in `js/folk.js` |
| `js/campus.js`, `js/office.js`, `css/campus.css` | Campus, visitor history and office photos | Update the simulation or views |
| `js/3-questions.js` | Original 28 people, answers, steps, laws and quick checks | You want new or better questions |
| `js/1-floors.js` | Rooms and division names on floors 5, 6, 9, 10, 11 | A division moves or changes its name |
| `js/2-rules.js` | Money, reputation, building, saving, buttons | You want a different balance |
| `js/4-story.js` | Chapters, the way a case is solved, camera, faces | You want a different flow |
| `js/5-drawing.js`, `6-people.js`, `7-scene.js` | Furniture, lifts, stairs, walking people, the picture | You want a different look |
| `css/style.css` | Colours, sizes, phone layout | You want a different design |
| `tools/check.html` | Finds missing parts in the questions | After every change in the questions |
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
