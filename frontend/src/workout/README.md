# Workout

| File | What it does |
|---|---|
| `camera.ts` | Opens and closes the camera |
| `createSets.ts` | Makes the list of sets, from the plan or for a single exercise |
| `workoutRunner.ts` | Leads through all sets: explain, start position, countdown, exercise, rest |
| `unsavedWorkout.ts` | Keeps the result in the browser until the server has saved it |
| `createSets.test.ts` | Checks the list of sets |
| `workoutRunner.test.ts` | Does a whole workout with the stick figure |

`WorkoutPage.tsx` in `pages/` connects these parts with the screen.
