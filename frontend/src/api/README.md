# Calls to the services

| File | What it does |
|---|---|
| `client.ts` | Sends every request, adds the login token and turns errors into clear messages. Remembers loaded data until something changes, so pages open at once. Also blocks all addresses except our own services |
| `login.ts` | Keeps the login in the browser |
| `auth.ts` | Register, log in, delete the account |
| `profile.ts` | Read and save the profile |
| `workout.ts` | Exercises, plan, saved workouts |
| `speech.ts` | Sentence to audio |
| `instructor.ts` | Feedback after a workout |

No picture and no body point is ever sent.
