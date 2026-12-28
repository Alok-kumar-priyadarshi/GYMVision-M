# Exercise rules

One file for each of the 30 exercises. It says what the start position is, how the movement goes and which mistakes are possible.

| File | What it does |
|---|---|
| `exercise.ts` | The parts that every exercise file has |
| `index.ts` | The list of all exercises |
| `exercises.test.ts` | Tests all exercises with a stick figure |

## Change a limit

Example from `squat.ts`: `progressBetween(m.near.knee, 160, 100)` means that the knee angle is over 160° when standing and under 100° at the lowest point. If a squat should count earlier, make 100 a little larger. Then run `npm test`, and change the same number in the [catalogue](../../../../docs/08-exercise-catalogue.md).

## Add an exercise

1. Describe it in the [catalogue](../../../../docs/08-exercise-catalogue.md).
2. Write its rule file here and add it to `index.ts`.
3. Add its movement to `../figure/movements.ts`, so that it is shown and tested.
4. Add it to the database with a new migration in the Workout service.
