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

## Rendering of the 3D walk
`js/render.js` (global `Render`, loaded right after `three.min.js`) draws the 3D walk for `js/walk.js`. Three.js is r160, WebGL 2, the global build. There are no modules and no build step.

- **Colour.** Textures with colour are sRGB and data maps (roughness) are linear.
  - Low draws straight to the screen with ACES filmic in the renderer.
  - Medium and up draw the scene in linear light into a half-float target. The final pass applies exposure, ACES filmic and the sRGB curve once.
- **Passes** (`Render.current().passes`, each with `enabled`): scene > `ao` > `aoBlur` > `bloomPre`/`bloomDown`/`bloomUp` > `adapt` > `final` > `fxaa`.
  - `ao`: ambient occlusion from depth, half or full resolution.
  - `bloom`: soft glow with a soft-knee threshold.
  - `adapt`: eye adaptation in a 1 × 1 target, limited to 0.8–1.2 × the exposure.
  - `fxaa`: Medium only. High and Ultra use 4× MSAA on the HDR target instead.
- **Presets** (`Render.PRESETS`): Low, Medium, High, Ultra, plus a resolution of Automatic or 50–150 %.
  - The choice is stored in `localStorage['itpark-graphics']`. The **Graphics** button in the 3D view changes it.
  - On a first visit the game picks Low for touch devices and machines with up to four CPU cores, Medium for integrated GPUs and High for others.
- **Light.** Each floor has a hemisphere sky, the daylight of the career clock (`DAYLIGHT` in walk.js) and a fill light. From Medium up there is also an overhead office light that casts PCF shadows.
  - Its shadow camera starts at 2.33 m, so the ceiling does not shade the room.
  - The shadow map is drawn once per floor. Ultra redraws it every second frame so that people cast shadows too. On the other presets people keep their soft decal.
- **Environment.** `Render.environment()` is a procedural HDR interior: dark slatted ceiling, light strips, daylight windows, warm floor. It is prefiltered with PMREM.
  - `Render.hdr(engine, arrayBuffer)` reads a Radiance `.hdr` file.
  - A page opened with a double-click cannot fetch files, so an HDRI can instead be put in `window.ITPARK_HDR` as base64 from a script file.
- **Measuring.**
  - `Render.stats()` gives programs, draw calls, triangles, CPU ms and pixel ratio.
  - `Render.bench(n)` gives frame times with the GPU waited for.
  - `python tools/test_render.py [folder] [label] [presets] [--fast]` takes screenshots from fixed camera spots and measures frame rate. The pictures go to `tools/shots/render/`.

## Materials of the 3D walk
`js/materials.js` (global `Materials`) is the material library.
- `Materials.get(name, colour, options)` gives one shared physically based material for each name and colour.
  - The names are oak, walnut, concrete, marble, tiles, paint, leather, carpet, fabric, steel, aluminium, plastic and rubber.
  - `Materials.glass({frosted})` gives architectural glass.
- The maps are CC0 textures (see SOURCES.md), packed by `tools/build_materials.py` into `assets/materials.js`: about 1.3 MB of WebP as data URLs. A page opened with a double-click cannot give image files to WebGL.
  - Each material has a colour map, an OpenGL normal map and an ORM map (R occlusion, G roughness, B metalness).
  - Paint, fabric, carpet, leather, plastic and rubber are grey detail maps tinted by the object's colour. Wood, stone, tiles and metal keep their real colour.
- **Mapping.** The floors are stretched boxes, so all maps are projected in world metres along the face's main axis, where one tile is the material's real size.
  - Normal maps use the screen-space tangent frame, so they work with this mapping.
  - A shared imperfection map adds fingerprints and scratches to the roughness of glossy materials and slowly varies the colour against visible repeats.
  - Sliding parts use `{moving:true}`, so the grain moves with them.
- **Where materials come from.** In `js/walk.js` the builders choose materials by meaning:
  - chairs are fabric (black seats) or leather, with rubber casters
  - desk frames are powder coat, glass frames black aluminium, mullions aluminium and lift doors steel
  - lift and lobby floors are marble, kitchens tiles, offices carpet and the lobby core concrete
  - Plain colours go through `SEM`, colour to material; anything not listed there is satin plastic.
- **Fallback.** Without `assets/materials.js` the old procedural surfaces are used.
- **Testing.** The daylight can be morning, midday, afternoon or evening; the evening has artificial light only and a dark city. `python tools/test_materials.py [preset] --sheet` photographs every material under morning, afternoon and evening light.

## Architecture kit of the 3D floors
`js/arch.js` has `Arch(kit)`, the shared components of every floor. walk.js creates it once (`kit()`) with its own drawing helpers and materials. Sizes are real metres. The ceiling is at 3.0 m.

- **Components:**
  - `duct` is a round duct with joint bands, hangers, diffusers and risers into the slab.
  - `tray` is a cable tray, `sprinklers` adds sprinkler heads, and `linear` is a pendant LED profile used for all `light()` calls.
  - `column`, `socket`, `pull` (a door pull handle), `callPanel`, `signEdge`, `reception`, `kitchen`, `loungeTable`, `display` (meeting room) and `deskPower`.
- **Where they go:**
  - Corridors get a duct, a tray and sprinklers.
  - Rooms deeper and wider than 2.8 m get a duct.
  - Every lift lobby gets a reception counter in front of the IT-PARK wall and call panels.
  - Glass and wooden doors get pull handles. Solid partitions get sockets every 2.6 m. Facades get a transom.
  - Every third mullion becomes a column, only where no furniture stands (`placeColumns()`, after all rooms).
  - Kitchens get units, a sink and a splashback. Meeting rooms get a display at the table end away from the door. Lounges at least 3.6 m deep get a table.
- **Collision.** Everything solid calls `wall()`, so the route grid, staff and visitors go around it. The plan, the doors and the lifts are not moved.
- **Checks.** `Cine3D.check()` reports rooms without a route, entries pushed away from their door, and lifts or the start spot inside a solid. `python tools/test_arch.py [label] --sheet` takes pictures from fixed spots (floor 6 first), runs the check on every floor and walks to every room of floor 6.

## Office objects of the 3D floors
`js/props.js` has `Props(kit)`, the detailed procedural models of the office. walk.js creates it once (`props()`).

- **Geometry.** Parts are bevelled rounded boxes (`rbox`), turned profiles and cylinders from a cache, so the instancing in `batch()` turns every copy on a floor into one draw.
  - Screens, keycaps, documents, ID cards and slides are textures drawn in code.
  - No GLB or glTF files are used: see `assets/LICENSES.md`.
- **Variation.** `seeded(x, z)` gives every desk and chair its own fixed random choices, so the result is the same on each visit.
  - Desks: one or two monitors, or a laptop and monitor; mugs, notebooks, papers, phones, headphones, bottles, plants, pen holders, ID cards, frames, sticky notes.
  - Chairs: seat colour, headrest and swivel angle.
- **Level of detail.** Geometry with `userData.lod` (metres) is drawn only within that distance of the camera. `updateLOD()` refreshes the instance list four times a second, and these small items cast no shadows.
  - From one end of floor 5, about 630 of 3,130 small items are drawn.
- **Anchors.** Models call `anchor(name, ...)`. When a floor is batched, the anchors get world positions and facing directions: `Cine3D.anchorsAt(name)`.
  - The names are `seat`, `desk`, `screen`, `printer-output`, `water` and `fridge`. They are the points for future animations and interactions.
  - The existing ones (own desk, coffee machine, water) did not move.
- **Collision.** Desk and chair footprints are as before. New large objects (printers, fridge) are placed with `freeSpot()`, only at free spots away from the door, and register `wall()`.
- **Checks.** `python tools/test_props.py --sheet` photographs every category through its anchors, checks the anchors, the variation and the level of detail, and walks to rooms for meeting, lounge, kitchen and office storage.

## Reflections and glass
`js/reflections.js` (global `Reflections`, loaded right after three.min.js) adds reflection layers from cheap to costly. Each preset uses what it can afford:

| Layer | Low | Medium | High | Ultra |
|---|---|---|---|---|
| Procedural interior environment | yes | until a probe is ready | until a probe is ready | until a probe is ready |
| Reflection probes, box-projected | – | yes | yes | yes |
| Screen-space reflections | – | – | 24 steps | 40 steps |
| Planar floor reflection | – | – | – | lobby, lift, kitchen |

- **Probes.**
  - There is one cube per room (its box is the room) and a 5 m grid over corridors and the lobby (boxes of ±2.6 m). They are 256 px, PMREM-filtered, and set up in walk.js by `setupProbes()`.
  - They are captured one face per frame, the camera's own zone first, so a new floor does not stall. The probe changes only when the camera enters another zone.
  - Library materials box-project their reflection vector into the active probe's box (`Reflections.patch`), so floors reflect the lights above them and glass reflects its room.
- **Screen-space reflections.**
  - Opaque library materials write their reflectivity into the alpha of the HDR scene target (`ssr` in `Materials.SPEC`; screens 0.3), so no extra geometry pass is needed. Normals come from depth.
  - The pass ray-marches at half resolution. It is then resolved over frames: reprojection, clamping to the current neighbourhood and an 85 % blend, against flicker and ghosting.
  - Rays that leave the screen fade out, and the probes cover what is missing.
- **Planar.** A mirror camera with an oblique near plane renders at half resolution every second frame. Only floors marked `planar` (marble, tiles) use it, and only when walk.js says a polished floor can be in view (`pipe.planarHint`).
- **Glass** (`Reflections.glass`, `Materials.glass`) is a thin pane:
  - The reflection is three's Fresnel specular.
  - The transmission is (1 − F) × absorption over the refracted path through 10 mm (windows 24 mm), with a slight green.
  - Frosted bands scatter 62 %.
  - The output is set up so the blend gives reflection plus transmission × background.
  - Glass instances are sorted back to front four times a second. Glass does not write depth.
- **What reflects** (glossy and metal only, never everything): polished floors, steel (metalness 0.8, brushed), aluminium, glass, screens, glossy plastic. Wood barely reflects; paint, fabric, carpet and concrete do not.
- **Checks.** `python tools/test_reflections.py [presets] --sheet` takes pictures of the corridor glass, windows, lobby floor, lift doors, kitchen and floor. It also checks that a still camera gives a still picture once probes and exposure have settled, walks routes and rides the lift, and measures frame times.

## Characters
`js/characters.js` (global `Characters`, loaded before folk.js) is the character system.
- **Description.** `Characters.describe()` gives the description of a person, version `v: 1`: id, name, role (staff, founder, developer, visitor, player), unit, female, skin, hair style and colour, glasses, beard and stubble, outfit (top, colour, dress), shoes, accessories (badge, lanyard) and ID card.
  - It is filled from the game's data (`forStaff`, `forFounder`, `forPlayer`), and every person in 3D carries one (`o.desc`).
  - `toJSON` / `fromJSON` check it, so it is the identity a multiplayer server would send.
- **Providers.** `Characters.register(name, {ready, build})`. `Characters.build()` prefers `glb` and falls back to `procedural` (folk.js).
  - A provider returns the object `folk.gait()` animates: root, body, upper, head, arms, legs, details, blink, speak, feel.
- **Rendering of the procedural figures.**
  - Skin uses wrapped diffuse light with a warm terminator, a subsurface approximation; highlights keep the true angle.
  - Eyes have a wet cornea.
  - Cloth has a woven normal map projected in each body part's own space, so it moves with the person.
  - Heads are 1/7.1–1/7.4 of the height (it was about 1/6.8).
  - Staff and developers wear a lanyard with a photo ID card.
- **Level of detail.** Eyes, lids, the face and glasses are hidden beyond 9 m (`Characters.LOD`). The saving is small (about 4,500 triangles in a corridor view), because the figures are light.
- **Realistic people.** 12 Microsoft Rocketbox avatars (MIT) are in `assets/characters/`: base64 GLB and WebP in scripts, built by `tools/build_characters.py`, listed in `assets/characters/index.js`, parsed by `js/three-gltf.js`.
  - `Characters.preload()` loads them when the 3D view opens. Then `Characters.dress(o)` puts an avatar (chosen by role and gender) on each procedural figure and hides the figure's meshes.
  - `o.retarget()` copies the figure's joint rotations to the avatar's Biped bones every frame. The rest offsets are taken once, after the T-pose arms are lowered.
  - Staff get a lanyard and card on the chest bone. Far people (over 12 m) update every third frame.
  - See `docs/CHARACTER_ASSETS.md`.
- **Animation** (`js/animator.js`). Motion-captured clips from the Rocketbox library (MIT, the same Biped skeleton) are in `assets/characters/anim_f.js` and `anim_m.js` (12 MB), built by `tools/build_animations.py`: 24 fps, int16 rotations of only the bones that move.
  - `Animator.create()` gives each avatar an AnimationMixer and a state machine with crossfades (0.25–0.6 s). walk.js decides the activity (`activityOf`): walk, type, talk, listen, handshake, wave, phone, documents, drink, press (lift button), idle with variations; present, door and knock are available too. The animator chooses the clip.
  - The walk clips' forward travel is taken out of the root and kept as their natural speed (about 1.0–1.2 m/s). Playback is scaled to the person's real speed, so feet do not slide; slow and fast walks take over below 0.75 m/s and above 1.45 m/s.
  - The lower toe is locked to the floor in every state (no floating or sinking). Seated, this brings the hips onto the chair.
  - Desk staff and developers take the nearest free chair (props anchor `seat`), sit down and stand up with their own clips, and type: both hands go to the keyboard by two-bone IK, and the right hand sometimes goes to the mouse. Rocketbox has no seated typing clip, so the hands are procedural.
  - The handshake and the lift-button press are IK, with targets taken from the shoulder. The phone, cup and document folder are put in the hand.
  - The face: the head and neck turn towards the player within 3.6 m; the eyelids blink every 2–6 s; the jaw moves while talking; `o.feel()` moods (happy, cross, unsure) move the mouth corners, cheeks and brows.
  - `snapshot()` / `apply()` give the state, the clip time and sitting, for a future multiplayer build. Multiplayer itself is not built (MULTIPLAYER.md).
  - Without the clips, the old guide retarget (`o.retarget`) still works.
- **Checks.** `python tools/test_animations.py --sheet` makes a person do every state in the floor-6 lobby and measures the feet on the floor, the hips on the seat and the walk speed against the clip; the pictures are in `tools/shots/animations/`. `python tools/test_characters.py --sheet` checks the proportions, the JSON round trip, the LOD saving and talking to a colleague, and takes face and body close-ups.

## Known limits and decisions
- **Two clocks.** The tower keeps `S.day` (8 seconds a day while it runs); the career has `S.career.clock`. They are separate on purpose for now: the tower clock runs in real time and would break career deadlines. Phase 4 should join them into one world clock (see `ROADMAP.md`).
- **Companies.** The career makes its own invented companies in `S.career.firms`. The founders of the tower live in `S.park.people`. Joining them is Phase 4.
- **3D hooks.** `walk.js` asks `Career` and `Work` for three spots (own desk, coffee machine, water) and for in-person answers of a colleague. It changes nothing else in the walk.
- **Multiplayer** is not built. The plan is in `MULTIPLAYER.md`. A Node server cannot be opened with a double-click, so it will be an extra folder `server/` and the single game keeps working without it.
- **Not in one big file.** The new code is four files of 200 to 500 lines with one job each.
