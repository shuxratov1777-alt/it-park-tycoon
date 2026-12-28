# IT Park Simulator: GameDev Challenge trailer

The trailer is 2:50, 1920 × 1080, 30 fps, H.264 + AAC. The footage is recorded from the real game, and every step can be run again from this folder.

## Deliverables (`out/`)
| File | What |
|---|---|
| `IT_Park_Simulator_Trailer_EN.mp4` | The trailer. The English subtitles are a soft track inside the file. |
| `IT_Park_Simulator_Trailer_EN.srt`, `_RU.srt`, `_UZ.srt` | Subtitles. **The RU and UZ lines are machine-written by Claude. A native speaker should read them before publication.** |
| `thumbnail.png` / `.jpg` | The thumbnail, 1920 × 1080. |
| `screenshots/*.png` | Ten gameplay stills, 1920 × 1080. |
| `music_IT_Park_Simulator.wav` | The soundtrack on its own (original, see below). |

## Pipeline
1. `transcribe.py` turns the narration (`Desktop/voices/*.mp3`, converted to `work/voice/scene_NN.wav`) into `narration.json` with faster-whisper. The subtitles come from this file.
2. `music.py` writes `work/music.wav`. Every note is synthesised in numpy: no samples, no AI music service, no licence. It is 96 BPM in D major and follows the brief: pads and piano, then a pulse and bass, then the groove, a lighter part for the coffee break, strings, and a resolution at 2:42.
3. `shoot_ui.py`, `shoot_3d.py`, `shoot_coffee.py` and `shoot_mograph.py` record the clips in headless Chromium through Playwright (`cap.py`).
   - The page clock is virtual: `requestAnimationFrame`, timers and `Date` advance exactly 1/30 s per frame, so the footage is smooth and repeatable.
   - Every recording starts from an empty browser profile with fixed seeds. The player's own save is never read or changed.
   - The UI "camera" zooms by re-rasterising a clip of the page, so zoomed text stays sharp. The 3D view renders at 1.6× and is downsampled.
4. `assemble.py` builds the final video:
   - It cuts the clips with crossfades and adds the captions and labels.
   - It adds the sound effects (all synthesised) and lowers the music under the narration.
   - It normalises the mix to −14 LUFS / −1.5 dBTP in two passes and encodes the MP4.
   - `python assemble.py preview` makes a fast half-size check.

Tools used: Python 3.14, Playwright with Chromium (GPU through ANGLE/D3D11), the static ffmpeg build from `imageio-ffmpeg`, numpy, scipy, Pillow and faster-whisper. The font is Montserrat (OFL, in `fonts/`), the brand's replacement for Gilroy.

Game changes made for the trailer:
- A small `Cine3D` camera hook in `js/walk.js` (set the pose, floor, height, FOV, pixel ratio and daylight).
- PBR materials, ACES tone mapping and image-based light in `js/walk.js` and `js/folk.js`.
- A real espresso machine model in the kitchen, which replaced a plain black box.

## Timeline
| Time | Scene | Narration | Picture | Source |
|---|---|---|---|---|
| 0:00–0:12 | 01 Opening | scene_01 at 0:00.6 | The in-game aerial art of the towers (`assets/towers.webp`), a slow push-in, the question, then the title | Motion graphics over game art |
| 0:12–0:25 | 02 Character creation | scene_02 | Main menu > New career > name > appearance > unit > position > ID card | **Gameplay** |
| 0:25–0:40 | 03 Workplace | scene_03 | Floor 6 corridor > lift > the real lift ride to floor 5 > glass offices of floor 5 | **Gameplay** (routes from the game's path finding, smoothed) |
| 0:40–0:57 | 04 Assignments | scene_04 | Walk to the own desk, E · Use computer, sit, Workplace OS: mail from the head, the task, ask Control and Execution, decide five applications, write the note, send, "Approved 100/100" | **Gameplay** |
| 0:57–1:13 | 05 Founders | scene_05 | Work day: founders wait in the lobby, an interview with Gulnora, the best answer, her walk to Resident Affairs, the steps, the quick check, the result (+80 credits, +3 reputation) | **Gameplay** |
| 1:13–1:30 | 06 Multiplayer | scene_06 | Two player cards, a shared objective, a message, a file, a meeting, completion | **Concept**, marked "MULTIPLAYER CONCEPT — PLANNED FEATURE" on screen |
| 1:30–1:43 | 07 Office life | scene_07 | Kitchen: greeting Nilufar, the coffee machine (Americano, brewing, take the cup, drink +15 energy, tray), then the windows of the floor 5 office | **Gameplay** |
| 1:43–1:58 | 08 Impact | scene_08 | Floor goals and stars, the campus overview, an Analytics task with simulated exports and jobs by region, the company registry after a finished task | **Gameplay**, labelled "ALL FIGURES ARE FICTIONAL DEMO DATA" |
| 1:58–2:12 | 09 Career | scene_09 | Profile (XP, scores, next post), promotion from Leading accountant to Deputy chief accountant, the posts of Accounting up to Chief accountant | **Gameplay** |
| 2:12–2:28 | 10 Vision | scene_10 | Gaming × Education × Professional development, five uses, the proposed business model | Motion graphics |
| 2:28–2:41 | 11 Montage | scene_11 | Eight shots from the scenes above | **Gameplay** |
| 2:41–2:50 | 11 Finale | scene_11 (end) | Evening grade of the tower art: IT PARK SIMULATOR, PLAY. WORK. INNOVATE., Your career…, IT PARK GAMEDEV CHALLENGE · CREATE A GAME | Motion graphics over game art |

## What is real gameplay and what is concept
**Real, recorded from the current build.** The menu and registration, the ID card, the 3D floors, the lift ride, the path-finding walks, the desk, Workplace OS and the resident task with its review, the founder work day and its results, the coffee machine, the greeting, the tower goals, the campus, the simulated Analytics data, the company registry, the profile and the promotion. Everything that moves in these shots is the game running. The camera paths are smoothed versions of the game's own routes. The mouse cursor is drawn by the recorder and clicks the real buttons.

**Concept, labelled on screen.**
- Scene 06: multiplayer is planned (see `MULTIPLAYER.md`) and not built.
- Scene 10: the uses and the business model are a proposal.

**Limits a viewer should know about.** These are shown as the game does them and not dressed up:
- Drinking coffee is a sequence of panel steps. There are no hand or cup animations.
- There is no separate reception desk. The trailer shows the lift lobby.
- Sitting down is a camera move.
- The opening and the end use the game's illustrated tower art, not footage of the real building. The evening look is a colour grade.

**Not in the trailer:**
- A participant name. None was supplied, so the end card has none.
- The IT Park logo in the graphics, so that the trailer does not suggest endorsement. The game UI shows it as the game does.

All people, companies and numbers are the game's invented ones.
