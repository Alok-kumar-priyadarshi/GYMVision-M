# Voice

| File | What it does |
|---|---|
| `voice.ts` | Prepares sentences early, and speaks one at a time |
| `voice.test.ts` | Its tests, without a server and without sound |

Creating a sentence takes half a second or more. That is too slow during a rep, so the sentences of an exercise are loaded before it starts. If the Speech service does not work, the app shows only text.
