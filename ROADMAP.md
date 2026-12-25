# Roadmap

Status words: **done** (built and tested), **partly**, **planned**, **blocked**.

## Phase 0: audit and repair (done)
- Read the rules, docs, code and tests. All 10 existing test scripts pass (results in `TEST_REPORT.md`).
- Four bugs found and fixed, one design question open (`BUGS.md`).
- Architecture written (`ARCHITECTURE.md`).

## Phase 1: employee identity and shared state (partly)
- Done: main menu on the first visit, registration, avatar from the 3D people, unit and position, ID card, employee profile, career saved in `S.career`, version check and safe handling of a broken save, one rules module for all career actions.
- Done: real posts of each unit from its regulation. Planned: permissions per post beyond the five ranks; a check against the staff list (shtat jadvali) for the units whose numbers do not add up.

## Phase 2: office (partly)
- Done: "Use computer" at the own desk, coffee machine (choose, wait, take, drink, tray), water, lower camera while seated, in-person answer from a colleague.
- Planned: doors with access rights, printers, phones, booking meeting rooms, better lighting and materials, real chairs to sit on (now the camera only lowers), shoes and accessories in the avatar.

## Phase 3: professional work (partly)
- Done: Workplace OS with Tasks, Mail, Companies, Calendar, Regulations, Profile, all on one state. Two deep task kinds (resident applications, monthly indicators) with requests to another unit, a manager's review, revisions and a follow-up company task. Request triage for the other 34 units. Evaluation in four parts with a pass rule.
- Done: original duties, rights and posts of all 37 units from `nizom/` (local only).
- Planned: deep tasks for Compliance, Legal, Infrastructure, Investment, Startups; a document editor with versions; a spreadsheet view.

## Phase 4: living organisation (planned)
One world clock for tower and career; the career companies and the founders of the tower as one registry; NPC schedules (arrive, lunch, meetings, leave); visitors at reception; events connected to company history.

## Phase 5: multiplayer (planned)
See `MULTIPLAYER.md`. Needs decisions on hosting and accounts.

## Phase 6: advanced simulation (planned)
Leadership screens for heads (assign, review real players), budgets, regional work.

## Phase 7: polish (planned)
Graphics presets, sound volume per channel, accessibility review, security review, full regression.

## Next step
Deepen one more unit with its real clauses (Compliance or Legal), join the two clocks, and ask HR to answer the problems listed in `NIZOM_MAPPING.md`.
