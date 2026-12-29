# Realistic characters

**Status (29 December 2026): in the game.** The people of the 3D floors are 12 realistic rigged avatars from the Microsoft Rocketbox Avatar Library (MIT): 7 business avatars for staff and 5 business-casual adults for founders. They are about 9,000 triangles each, with 1024 px colour, normal and roughness maps. They are built by `tools/build_characters.py` into `assets/characters/<name>.js` (13 MB together), loaded when the 3D view opens and parsed by `js/three-gltf.js`.
- **Animation.** Motion-captured Rocketbox clips (MIT) play on the avatars' own skeleton through `js/animator.js`: a state machine with crossfades, walk speed matched to playback, ground lock, chairs, typing and handshake IK, props in the hands, head turn, blinking, jaw and expressions. See ARCHITECTURE.md. Without the clips, the procedural guide figure of js/folk.js drives the avatar as before (`retarget()`).
- **Identity.** Who wears which avatar comes from the person's description (role and gender).
- **ID card.** Staff wear the IT-Park card on a green lanyard, fixed to the chest bone.
- **Not done yet:**
  - more avatars, so that fewer people look alike
  - separate LOD meshes: far people only update their skeleton every third frame, and nobody is drawn beyond 18 m

The rest of this document is the specification for adding avatars or replacing the set.

## 1. Assets needed

| Item | Amount | Notes |
|---|---|---|
| Rigged adult base bodies | 4 at least: 2 female, 2 male, different builds | One shared skeleton for all |
| Heads or face variants | 16 or more | Different ages, Central Asian, European and other appearances; texture swaps on shared heads are fine |
| Hairstyles | 8 | Short, curls, long, long and wavy, long curls, bob, tied up, headscarf (the letters `s c l w k b u r` of `Characters.ENUM.hair`); hair cards with alpha, normal map |
| Facial hair | 2 | Stubble and short beard, as textures or cards |
| Professional clothing | 6 or more | Suit jacket with shirt and trousers, blazer with blouse, with and without tie |
| Business-casual clothing | 6 or more | Shirt, knit, hoodie, chinos |
| Shoes | 4 | Oxford, loafer, pump, sneaker (`Characters.ENUM.shoes`) |
| Accessories | as attachments | Lanyard with ID card (front texture is drawn in game), glasses (clear, tinted, sun), watch, phone in hand |
| Facial blendshapes | per head | Blink L/R, jaw open and visemes (for `speak`), smile, frown, brow up/down (for `feel('calm' / 'happy' / 'unsure' / 'cross')`) |
| Animations | shared clips | Idle, walk (1.3 m/s), sit, sit and type, stand and talk, phone, check watch, cheer, arms crossed; these are the poses of `folk.gait()` |

## 2. Possible sources (check every licence file before use)

- **Microsoft Rocketbox Avatar Library** — https://github.com/microsoft/Microsoft-Rocketbox
  - 115 rigged, high-definition avatars, many in business clothing, released under the MIT licence in December 2020. Facial blendshapes were added with the HeadBox toolkit.
  - Before use, read the repository's LICENSE and any third-party notices. The avatars were originally made by Rocketbox Studios.
  - The files are FBX; they must be converted to GLB (Blender). LOD tiers were not confirmed and may have to be made (Blender Decimate, or `gltf-transform simplify`).
- **MakeHuman** — https://static.makehumancommunity.org/about/license.html
  - Since September 2020, exported models (base mesh, targets, proxies, rig) are CC0. Assets from the community repositories may be CC-BY; record those separately.
  - This is a good source for bodies and faces; clothing quality varies.
- Any other set (stores, scanned people) only with a licence that allows use in a game and redistribution in the game files. Record each asset in `assets/LICENSES.md`.

## 3. Technical specification

| | LOD0 (under 8 m) | LOD1 (8–20 m) | LOD2 (over 20 m) |
|---|---|---|---|
| Triangles per character | 25,000–40,000 | 8,000–12,000 | 1,500–3,000 |
| Textures | 2048 px: base colour, normal, ORM; skin also a thickness/SSS mask | 1024 px | 512 px, no normal map |
| Blendshapes | all | blink and jaw | none |

- **Format:** glTF 2.0 binary (`.glb`), Y up, metres, the character facing +Z, feet at y = 0.
- **Compression:** KTX2/Basis textures and Meshopt geometry. The budget is 3 MB per character at LOD0 and 25 MB for the whole cast.
- **Skeleton:** one humanoid skeleton for all characters, at most 4 bone influences per vertex. The bones the game drives (any naming, mapped once in the provider):
  - `hips` → `body`
  - `spine2` → `upper`
  - `head` → `head`
  - `upperarm L/R` → `arms[i].a`
  - `forearm L/R` → `arms[i].elbow`
  - `thigh L/R` → `legs[i].leg`
  - `calf L/R` → `legs[i].knee`
  - `foot L/R` → `legs[i].foot`
- **Rest pose:** an A-pose with known local bone axes. The provider stores each bone's rest rotation, so `folk.gait()` can keep adding its rotations on top.
- **Attachment points (empty nodes):**
  - `socket_badge` on spine2, at the left chest
  - `socket_glasses` on the head
  - `socket_phone_R` on the right hand
  - `socket_watch_L` on the left forearm
- **Materials:**
  - skin: metalness 0, roughness about 0.5
  - hair: alpha-tested cards with a normal map
  - cloth: roughness 0.8–0.9 and a detailed normal map
  - The game adds its scattering skin shading (`Characters.shade`) to materials named `skin*`.

## 4. How they plug in

1. **Loading.** One of two ways:
   - A. Serve the game over HTTP (as a multiplayer build would). Vendor three.js's `GLTFLoader` (with `KTX2Loader` and `MeshoptDecoder`) as a plain script that sets `THREE.GLTFLoader`; that is MIT code converted once.
   - B. For a double-click build, put each `.glb` as base64 in a script under `assets/characters/`, loaded on demand. This needs the same loader script.
2. **Provider.** `Characters.register('glb', {ready(desc){…}, build(desc, kind, style){…}})`.
   - `ready()` says whether the assets for this description are loaded.
   - `build()` returns the same object as `folk.human()`: `{root, body, upper, head, arms:[{a,elbow,s}], legs:[{leg,knee,foot,s}], details:[…], blink(k), speak(on), feel(mood)}`.
   - `blink`, `speak` and `feel` set blendshape weights. `details` are the LOD0-only meshes for `Characters.lod()`.
   - `Characters.build()` already prefers `glb` over `procedural` when `ready()` is true. walk.js then needs one line, using `Characters.build(o.desc, kind, style)` in place of `folk.human(...)`.
3. **Identity.** Each person is described by `Characters.describe()`: role, unit, look, outfit, shoes, accessories, card. This is the JSON a multiplayer server sends for each player (`Characters.toJSON` / `fromJSON`, checked on both ends). The provider chooses body, head, hair and clothing from it.
4. **Kept unchanged:** collision (people are not solids), routes and visit points, the dialogue panels (`converse`, `Talk to …`), the roles (`kind`: desk, employee, developer, case, return) and the founders' looks (`LOOKS` in folk.js).

## 5. Acceptance

`python tools/test_characters.py --sheet` must pass with the new provider:
- heads 1/7 to 1/8 of the height
- descriptions survive the JSON round trip
- level of detail lowers the triangle count
- a colleague can be talked to

Also look at the close-ups in `tools/shots/characters/`: no plastic skin, no stiff faces, hair without hard edges.
