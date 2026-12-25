# From nizom to gameplay

How the regulations of the units (nizom) become work in the career.

## Where the text lives
- `nizom/` holds the 37 regulations and the approval order as Word files. **It is internal and is not committed** (`.gitignore`).
- `python tools/read_nizom.py` reads the Word files without extra packages, writes plain text to `nizom/_text/` and checks each file against the SHA-256 prefix that `js/missions.js` cites. On 25 December 2026 all 37 were the same files the game already cites.
- `python tools/build_nizom.py` writes `js/nizom-data.js` (not committed), so the game keeps it when `nizom/` is deleted: official title, kind of unit, reporting line, staff sentence, posts with counts, the duties of the "tasks and functions" section and the rights, all verbatim in Uzbek, plus problems found in the text.
- `index.html` loads `js/nizom-data.js` when it is on the computer. Without it (for example a copy from GitHub) the game uses the short game summaries and general position titles, and still works (tested).

## What is checked and what is not

| Part | Source | Checked? |
|---|---|---|
| 37 units, file, hash | the files in `nizom/` | Yes, hashes match |
| Official Uzbek title of each unit | first lines of each file | Yes, verbatim; used in `UNITS` and on screen |
| Kind of unit (section, department, centre, service, office, branch) | the title | Yes |
| Duties (tasks and functions) and rights | the sections of each file | Yes, verbatim; the script was checked against Resident Registration line by line |
| Reporting line | 1.4 (1.5 in Compliance and Audit) | Yes, verbatim |
| Posts and their numbers | the staff sentence (1.5 or 2.1), copied by hand into `nizom/posts.json` (not committed) | Yes, verbatim titles; see the problems below |
| Ranks of posts (head, deputy, "bosh", "yetakchi", 1st category) | the words of the title | Game rule |
| English and Russian names of units and posts | written for the game | **No. Need a check** |
| Floor and room of each unit | the plans (`PLAN` in `js/1-floors.js`) | Partly: several units share a room |
| Approval | the approval order in the folder has no date and no number | **Not approved in this copy** |
| Salaries, minutes, the 10-day target, companies, colleagues | invented | Marked on screen |

## Problems found in the regulations
Nine points for HR or Legal (an unsigned approval order, staff numbers that do not add up, a missing staff sentence, typing errors). They name internal staff numbers, so the list is in `nizom/REVIEW.md`, which is not committed. `python tools/build_nizom.py` prints them too.

## Posts in the game
Each unit offers the posts of its staff sentence (for example *Bo‘lim boshlig‘i* and *Bosh menejer*). The posts and their numbers are in `nizom/posts.json` (not committed). The most common post is chosen by default. A department made of sections (Resident Affairs, Analysis and Strategy, IT Services Export) offers only its head; its staff are in the sections. A head is exclusive in multiplayer. An older save with a general title moves to the closest post of its unit.

## Task kinds and the clauses they use
The brief of each task shows these clauses marked, in the original text.

| Kind | Unit | Clauses (verbatim beginnings) |
|---|---|---|
| `reg` | Rezidentlarni ro‘yxatga olish bo‘limi | duty 2 "…arizalari muddatini nazorat qilish"; duty 6 "…Yagona reyestrini yuritish"; duty 7 "…biznes-rejalarni … Ekspert kengashiga taqdim etish"; right 2 "…zarur bo‘lgan hujjatlar va maʼlumotlarni olish" |
| (in `reg`) | Nazorat, ijro intizomi va ish yuritish bo‘limi | "Kirish va chiqish hujjatlarni o‘z vaqtida ko‘rib chiqish…"; "“e-xat” dasturi orqali hujjatlarni qabul qilish…" |
| `data` | Analitik va tadqiqotlar bo‘limi | "…rezidentlari faoliyatini baholash uchun indikatorlar va hisobotlar tizimini ishlab chiqish"; "Analitik va informatsion hisobotlarni tayyorlash…"; "…yakuniy hisobotlarni…" |
| (in `data`) | IT-xizmatlar eksportini rivojlantirish boshqarmasi | "yuqori turuvchi tashkilotlarga hisobot va taxliliy ma’lumotlarni tayyorlash" |
| `notify` | Rezidentlarni ro‘yxatga olish bo‘limi | duties 2, 6, 7; Resolution 589 points 10, 12, 14 |
| `enrol` | Rezidentlarni ro‘yxatga olish bo‘limi | duties 1, 6; Resolution 589 points 12, 13, 14, 19 |
| `monit` | Rezidentlarni monitoring qilish bo‘limi | duties 1, 3, 4, 5; Resolution 589 points 18, 21. Accounting confirms an unclear payment |
| `coi` | Komplayens-nazorat … xizmati | duties 18, 19, 28, 29. HR confirms whether a declaration is on file |
| `recruit` | HR va kadrlar bo‘limi | duties 2, 12, 15, 16, 17; the staff requirement of section 4.2 of the vacancy's unit |
| `triage` | the other units | the request is matched to the unit by the existing cases; the full regulation is in Regulations |

The `reg` task also follows Resolution 589: forward within 3 working days (p.12), 5 working days to fix defects and no extra documents (p.10), refusal grounds (p.14), business plan contents (p.9(c)). The companies, the mix of situations and the Expert Council's conclusions are invented and say so on screen.

## Next units to deepen
Legal (draft review), Infrastructure Development (site work), Investment Attraction (venture deals), Startup Ecosystem (registry). Their duties are now in the data, so each new task can cite real clauses from the start.
