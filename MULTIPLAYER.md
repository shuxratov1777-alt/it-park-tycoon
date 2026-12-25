# Multiplayer

**Status: planned, not built.** Nothing in this file works yet. The single game does not need it.

## What is ready for it
- `js/work-rules.js` runs in Node (`require('./js/work-rules.js')`) and checks every career action. A server can use it as it is.
- Tasks are built from a seed, so the same task can be built on the server and in the browser.
- `Work.CAN` lists the smallest position for each action. `review` already refuses an action that does not come from a head (`byHead`), which the server will set, never the client.

## Plan
1. **Server folder `server/`**, Node 24, no framework at first: `http` plus WebSocket. Socket.IO only if reconnection by hand becomes too much work.
2. **Storage.** Start with one JSON file per organisation, written atomically (write to a temp file, then rename). Move to PostgreSQL when more than one server process or real users are needed. This is a cost and hosting decision for IT-Park.
3. **Accounts.** Password hashing with `crypto.scrypt`, a random session token in an HttpOnly cookie, rate limit on login and on actions.
4. **One organisation = one shared world:** clock, companies, tasks of units, meetings, building. Personal: account, character, career, private mail.
5. **Actions, not state.** The client sends `{type, …}`. The server checks position, owner of the task and version, runs `Work.act()` and sends the change to everybody who may see it. A head's review comes from a head's session only.
6. **Positions.** A head of unit is one per unit and needs approval by the server admin. The server refuses a second head.
7. **Clock.** The server owns it. Only an admin may pause or speed it up.
8. **3D.** Players send position about 10 times a second; others are drawn with interpolation using the people of `js/folk.js`.
9. **Disconnect.** Tasks stay with their owner; a head may give them to someone else.
10. **Confidential files** (`source-materials/`, photos, plans) are never served by the server. Only the game files are.

## Open questions for IT-Park
- Where will a server run, and who looks after it?
- Real accounts (single sign-on of IT-Park) or game accounts?
- Who may be admin and approve heads?
