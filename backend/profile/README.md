# Profile service

Personal details such as age, height, weight and goal. The Workout service uses them to create a plan.

| Endpoint | What it does |
|---|---|
| `GET /profile` | Read the profile |
| `PUT /profile` | Create or replace the profile |
| `DELETE /profile` | Delete it. Called by Auth when an account is deleted |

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
.venv\Scripts\python -m uvicorn app.main:app --port 8002 --reload
```

Open http://localhost:8002/docs to try it.

This service needs no other service.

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
