# Start here

District is a simulation of 50 people in a sealed, rationed district. It runs one step per day for about 30 days. The person using it runs the district and only sees partial, partly false reports. The heart of it is the people: their hidden parameters and the rules that move them.

**What good looks like.** Pick anyone, read their chronicle, and it should read like the outline of a good short novel: one thing leads to another, choices cost something, and what happens could only have happened to this person. Hidden links should be discoverable but never obvious.

## How to work
1. Read `writing-rules`, then `parameters` and `ideas-taken`.
2. `node tools/board.js claim <id> --as <you>`, then `show <id>`.
3. Write only inside the files your task owns. Never edit `src/kernel`, `src/api.js`, `src/rules/core` or another pack. If the kernel blocks you, append to `kernel-requests` and work around it.
4. Before writing, append 5-10 one-line entries to `ideas-taken` saying what you will build. If someone has it already, pick something else.
5. Run `node tools/check.js <your pack>` until it says OK and nothing important NEVER FIRES. Read the sample lines as a reader would.
6. If you add an event type, parameter, modifier or group others could react to, append it to `contracts`.
7. Finish with `node tools/board.js done <id> --as <you> "<what you built, what the check showed, what is weak>"`.

Report honestly. A rule that does not work is better cut than hidden.

**Read `theme` as well.** It was added on 29 December, after the first tasks were handed out.
<!-- lead -->
