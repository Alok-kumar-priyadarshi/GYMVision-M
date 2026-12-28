# 10. Coding and testing

## For all code

- Write the simplest code that works and is easy to explain.
- Use clear names: `completed_reps`, not `cr`.
- One function does one thing.
- Comments explain why, not what.
- Give important numbers a name, for example `MIN_VISIBILITY = 0.5`.
- No unused code, and no new library without a good reason.

## Backend

- `routes.py` handles HTTP, `service.py` has the rules, `models.py` has the tables. Do not mix them.
- Use type hints everywhere, and Pydantic models for every request and response.
- Endpoints are normal `def` functions. FastAPI runs them in threads, which suits the database and the speech model.
- Every query on user data filters by the `user_id` from the token.
- Calls to other services have a time limit of 10 seconds.
- Expected problems raise `HTTPException` with a clear message. Never hide an error with an empty `except`.
- Never log passwords, tokens or personal details.
- Python uses `snake_case`, and classes use `PascalCase`.

## Frontend

- Function components and hooks only.
- TypeScript in strict mode, without `any`.
- Code in `src/pose/` does not use React, so it can be tested alone.
- Do not update React state on every camera frame. Draw on the canvas, and update React only when the count or the message changes.
- Colours come from CSS variables, so that both themes work.
- Variables use `camelCase`, and components use `PascalCase`. API fields keep their `snake_case` names.

An exercise is a small object with its own rules (the Strategy pattern):

```ts
export const squat: RepExercise = {
  id: "squat",
  isStart: isStanding,
  progress: (m) => [progressBetween(m.near.knee, 160, 100)], // 0 at rest, 1 at the peak
  halfReps: [{ code: "go_lower", text: "Go lower. Bring your hips down to knee level.", parts: ["leg"] }],
  mistakes: [
    {
      code: "chest_up",
      text: "Lift your chest. You are leaning too far forward.",
      parts: ["trunk"],
      isWrong: (m) => m.lean > 50,
    },
  ],
};
```

This is shortened. The real object also has the camera view and the explanation.

## Tests

| What | How |
|---|---|
| Angles, rep counter, timer, picture checks | Vitest, with body points made by hand |
| All 30 exercises | Vitest, with a stick figure that does full reps, half reps and every mistake |
| Voice, order of the sets | Vitest, without a server and without sound |
| Plan rules | pytest, with many different profiles |
| Endpoints | pytest with a local PostgreSQL. Groq and the speech model are replaced by fakes |
| Whole app | By hand in the browser after each build step |

Always test these:

- A user cannot read another user's data.
- Sending a session twice saves it once.
- Deleting an account removes the data in all services.
- Without Groq or Speech, a workout still works.
- During a workout, the browser sends no pictures and no body points.

## Measuring accuracy

1. For each exercise, record at least 10 sets from at least 3 people, with correct and wrong reps. A development page (not built yet) saves only the **body points**, not the video.
2. A person writes down the true number of reps and which ones were wrong.
3. A script runs the recordings through the rules and prints the accuracy of each exercise.
4. If an exercise is under the [target](01-requirements.md), adjust its limits and measure again.

Report the numbers together with the number of sets. With 10 sets, the result is only a rough estimate, and it looks better than it is if the same sets were used for adjusting.
