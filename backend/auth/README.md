# Auth service

Accounts: register, log in and delete the account. After login, the user gets a token that all services accept.

| Endpoint | What it does |
|---|---|
| `POST /auth/register` | Create an account |
| `POST /auth/login` | Log in and get a token |
| `GET /auth/me` | The current user |
| `POST /auth/delete-account` | Delete the account and the data in all services |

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
.venv\Scripts\python -m uvicorn app.main:app --port 8001 --reload
```

Open http://localhost:8001/docs to try it.

Deleting an account needs the Profile, Workout and Instructor services to run.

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
