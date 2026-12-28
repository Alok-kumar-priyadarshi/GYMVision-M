# Backend

Five small FastAPI services. Each one is a complete app with its own packages and settings, and can run alone. They never share code or tables, and talk only through their APIs.

| Service | Port | What it does |
|---|---|---|
| [Auth](auth/README.md) | 8001 | Accounts: register, log in and delete the account |
| [Profile](profile/README.md) | 8002 | Personal details such as age, height, weight and goal |
| [Workout](workout/README.md) | 8003 | The 30 exercises, the workout plan, finished workouts and the history |
| [Speech](speech/README.md) | 8004 | Turns a sentence into spoken audio (MP3) |
| [Instructor](instructor/README.md) | 8005 | Short feedback after a workout |

## Run all services

Each service runs in its own terminal. The commands are in the [main README](../README.md).

While a service runs, `http://localhost:<port>/docs` shows a page where you can try every endpoint.

## Online

The `vercel.json` in each service says in which region it runs. It must be close to the database, because one request needs several trips to it. All steps are in the [main README](../README.md).

## Database

All services use one PostgreSQL database, but each one has its own schema (a separate area) in it. Speech has no database.
