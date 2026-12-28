# Workout service

The 30 exercises, the workout plan, finished workouts and the history.

| Endpoint | What it does |
|---|---|
| `GET /exercises` | The 30 exercises |
| `POST /plans` | Create a plan from the profile |
| `GET /plans/current` | The current plan |
| `POST /sessions` | Save a finished workout |
| `GET /sessions` | The history |
| `GET /sessions/{session_id}` | One workout |
| `DELETE /workout-data` | Delete everything of a user. Called by Auth |

Details are in the [API contracts](../../docs/05-api-contracts.md).

## Set it up (only once)

Create the databases and the `.env` file as described in the [main README](../../README.md). Then, in this folder:

```powershell
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m alembic upgrade head        # creates the tables
```

## Run it

In this folder:

```powershell
.venv\Scripts\python -m uvicorn app.main:app --port 8003 --reload
```

Open http://localhost:8003/docs to try it.

Creating a plan needs the Profile service to run.

## Check it

```powershell
.venv\Scripts\python -m pytest
.venv\Scripts\ruff check .
```

## Content

| Name | What it is for |
|---|---|
| `app/` | The code |
| `migrations/` | Creates the tables |
| `tests/` | The tests |
| `requirements.txt` | Packages the service needs |
| `requirements-dev.txt` | The same, plus tools for tests and lint |
| `.env.example` | Shows which settings exist. The real ones are in `.env`, which is never shared |
| `alembic.ini` | Settings of the tool that creates the tables |
