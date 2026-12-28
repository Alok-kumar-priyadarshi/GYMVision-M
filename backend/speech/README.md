# Speech service

Turns a sentence into spoken audio (MP3). It uses the free Kitten TTS Nano model from Hugging Face, which runs inside this service. This service has no database.

| Endpoint | What it does |
|---|---|
| `POST /speech` | A sentence in, an MP3 file out |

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

This service needs no other service.

## The model

- [Kitten TTS Nano](https://huggingface.co/KittenML/kitten-tts-nano-0.8-int8) is about 28 MB and needs no graphics card. A sentence takes about 0.6 seconds on a laptop.
- It is stored in the temporary folder of the computer. If it is missing there, the service downloads it again by itself.
- The package `kokoro-onnx` only turns letters into sounds. Its own speech model is not used.
- The voice is `VOICE` in `app/synthesizer.py`. The model has eight voices: `expr-voice-2` to `expr-voice-5`, each with `-f` (woman) or `-m` (man).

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
| `vercel.json` | Settings for Vercel, such as the region |
