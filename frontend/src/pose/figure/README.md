# Stick figure

A stick figure that can do all 30 exercises. The pages use it to show an exercise. The tests use it instead of a camera and a person.

| File | What it does |
|---|---|
| `body.ts` | Builds a body from the directions of its arms, legs and trunk |
| `movements.ts` | How each exercise looks: start, full rep and every mistake |
| `animation.ts` | Makes the figure move smoothly and draws it on the pages |
| `player.ts` | Only for the tests: plays a movement to the tracker, picture by picture |

The tests run with `npm test` in `frontend/`.

The stick figure moves perfectly. It proves that the logic is right, but not how accurate the app is with real people.
