# Speech service

Turns a sentence into spoken audio (MP3). It uses the free Kokoro model from Hugging Face, which runs on this computer. This service has no database.

| Endpoint | What it does |
|---|---|
| `POST /speech` | A sentence in, an MP3 file out |

Details are in the [API contracts](../../docs/05-api-contracts.md).

## Set it up (only once)

Create the `.env` file as described in the [main README](../../README.md). Then, in this folder:

```powershell
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m app.synthesizer             # downloads the model
```

## Run it

In this folder:

```powershell
.venv\Scripts\python -m uvicorn app.main:app --port 8004 --reload
```

Open http://localhost:8004/docs to try it.

This service needs no other service. If the model is missing, `.venv\Scripts\python -m app.synthesizer` downloads it (about 92 MB).

## Check it

```powershell
.venv\Scripts\python -m pytest
.venv\Scripts\ruff check .
```

## Content

| Name | What it is for |
|---|---|
| `app/` | The code |
| `tests/` | The tests |
| `requirements.txt` | Packages the service needs |
| `requirements-dev.txt` | The same, plus tools for tests and lint |
| `.env.example` | Shows which settings exist. The real ones are in `.env`, which is never shared |
