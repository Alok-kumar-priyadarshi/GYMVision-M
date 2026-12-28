# 11. Build plan

The user asked for the full app at once, so all steps were built together.

| Step | Built | State |
|---|---|---|
| 1 | Folders, tools, empty app | Done |
| 2 | Camera, skeleton, counter and timer | Done |
| 3 | Database, Auth and Profile, with their pages | Done |
| 4 | Workout service: exercises, plan, plan page | Done |
| 5 | Speech service, voice in the browser | Done |
| 6 | Full workout: sets, rest, saving, history | Done |
| 7 | Instructor service and summary page | Done. Not tested with a real Groq key |
| 8 | All 30 exercises | Built. **Accuracy is not measured yet** |
| 9 | Account deletion, final tests | Done |
| 10 | Exercises page: do any exercise alone | Done |

## Next: tune the exercises

Try the exercises in front of the camera, a few at a time, and adjust the limits in the rule files. Then measure the accuracy as described in [10-coding-and-testing.md](10-coding-and-testing.md).

The files for Vercel are ready. The user does the deployment, with the steps in the [main README](../README.md).

## Needed from the user

- A laptop camera with 2 to 3 metres of space
- The password of the PostgreSQL on the laptop, typed by the user into the `.env` files
- A free Groq API key, for AI feedback
- At least 3 people for the recordings
