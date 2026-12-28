# Instructor service

Short feedback after a workout. It is written by an AI model at Groq. Without a key, or if Groq does not answer, a ready-made text is used.

| Endpoint | What it does |
|---|---|
| `POST /feedback` | Create or read the feedback for a workout |
| `DELETE /feedback` | Delete the feedback of a user. Called by Auth |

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
.venv\Scripts\python -m uvicorn app.main:app --port 8005 --reload
```

Open http://localhost:8005/docs to try it.

Creating feedback needs the Workout service to run. For AI feedback, put a free key into `.env` as `GROQ_API_KEY`. Groq gets only exercise names and numbers, never personal details.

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
