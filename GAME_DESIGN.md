# Game design

IT-Park Simulator puts the player inside the IT-Park tower. There are two ways to play, on one save:

1. **Career** (new): you are an employee of one unit. You register, choose a unit and a position, get an ID card, walk to your desk and work on tasks that come from the duties in the unit's nizom.
2. **Founder desk and tower** (the original game): founders bring questions, you send them to the right division, open rooms and grow the tower.

Training (the academy) stays as it was.

## The first working day (vertical slice)
1. A new player sees the main menu and chooses **New career**.
2. Name, appearance (figure, hair, colour, skin, clothes, glasses, beard), unit, position, casual or professional.
3. The ID card. **Walk to my desk in 3D** starts in the lift lobby of floor 6. The header says "My desk F5". Take the lift.
4. In the own unit's room the action button says **E · Use computer**. The camera sits down and Workplace OS opens.
5. Mail from the head of unit (Nodira, invented) and the first task.
6. Resident Registration: five applications. Decide for each: send to the Expert Council, ask for a document, or ask to correct data. Mark the ones over the 10-day target. One application has no date: ask Control and Execution, by mail (30 minutes) or in person on floor 6 (5 minutes).
7. Write the note and send it. The head reviews at once: four parts (accuracy 50, cooperation 20, deadline 15, document 15) and a pass rule. A wrong answer comes back with notes; a second try counts the average of both tries.
8. Coffee break in the OS or at the machine in the kitchen of floor 6.
9. Follow-up task: tell each company the result. The company registry changes status and trust.
10. Stand-up at 09:30 and lunch at 13:00 in the calendar; finish the day; pay for the day; a new task next morning.
11. Everything is saved. After a reload, **My work** opens the same state.

## Rules that a player can see
Every number that matters is on the screen next to its button: minutes of each action, energy and stress, coffee effects, the target of the exercise, the points of the review, the conditions for promotion.

| Action | Minutes |
|---|---|
| Open a task | 5 |
| Change a decision or mark | 3 |
| Ask a unit or a company | 10 (in person 5) |
| Write the note (once) | 15 |
| Send | 5 |
| Coffee | 10 |
| Stand-up | 15 |
| Lunch | 40 |

Energy falls by 1 every 12 minutes. Below 30, work takes 25% longer. The first coffee in two hours gives 15 energy, another one 3 energy and 3 stress, so coffee cannot be farmed. Lunch gives 20.

## Positions
Each unit offers the posts of its own regulation (for example *Bosh menejer* in Resident Registration, *Yuriskonsult* in Legal), with the number of such posts. Without the regulation data the game falls back to general titles (intern to head). Promotion needs XP (120 × next rank) and an average of 75 in the last three tasks. A head is appointed, not promoted by points. In a single game the head of unit is a character; only a head may review, which matters once multiplayer exists.

## Casual and professional
The same rules and scoring. Casual marks the missing document, the wrong TIN and the unknown date in yellow, and shows the duty in the triage letters. Professional shows the raw table.

## What is invented
Companies, colleagues, the head of unit, salaries in credits, minutes, the 10-day target, the five situations of the task, the simulated data. The screen says so in the brief of each task.
