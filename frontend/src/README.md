# Code of the website

| Name | What it is for |
|---|---|
| `main.tsx` | Starts the app |
| `App.tsx` | Which address shows which page |
| `pages/` | One file for each screen |
| `components/` | Parts that several pages use |
| `api/` | Calls to the five services |
| `pose/` | Body tracking: counts reps and finds mistakes |
| `speech/` | The voice |
| `workout/` | Leads through a workout: camera, sets, rest, saving |
| `styles/` | Colours and the light and dark theme |

`pose/`, `speech/` and `workout/` do not use React. That makes them easy to test.

Files that end with `.test.ts` are tests. Files that end with `.module.css` are the styles of the page or component with the same name.

How to run it is in the [README of the frontend](../README.md).
