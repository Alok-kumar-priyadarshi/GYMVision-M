# 03. Tech stack

## Tools

| Part | Tool | Why |
|---|---|---|
| Frontend | React with TypeScript, Vite | Chosen by the user. TypeScript finds mistakes early |
| Pages | React Router | The usual choice for React |
| Styling | CSS Modules and CSS variables | Simple light and dark theme, no extra library |
| Body tracking | MediaPipe Pose Landmarker | Free, runs in the browser, finds 33 body points |
| Backend | Python 3.12, FastAPI | Chosen by the user |
| Database | PostgreSQL 18, SQLAlchemy, Alembic | Chosen by the user, with the usual Python tools for tables and migrations |
| Login | PyJWT, argon2-cffi | Tokens and safe password hashing |
| Calls between services | HTTPX (package `httpx2`) | Simple HTTP client |
| Speech | Kokoro-82M from Hugging Face, with kokoro-onnx, ONNX Runtime and soundfile | Free (Apache 2.0) and small (92 MB). Runs inside our service, without an account |
| AI feedback | Groq, model `openai/gpt-oss-120b` | Free tier. The larger of the two gpt-oss models, with the same free limits |
| Tests and lint | pytest, Ruff, Vitest, ESLint | The usual tools |

All versions are pinned in `requirements.txt` and `package-lock.json`. TypeScript stays at 6.0, because the lint tool does not support version 7 yet.

## Run it locally

All steps are in the [main README](../README.md): create the databases and the `.env` files, install the packages, create the tables, and start each service in its own terminal.

The ports of the services are in [02-architecture.md](02-architecture.md). FastAPI creates a test page for each service at `/docs`, for example `http://localhost:8001/docs`.

## Settings

Each service has its own `.env` file. `.env.example` shows what it contains.

| Setting | Used by |
|---|---|
| `JWT_SECRET` | All services, the same value |
| `FRONTEND_URL` | All services, for CORS |
| `DATABASE_URL` | All except Speech |
| `PROFILE_URL` | Auth, Workout |
| `WORKOUT_URL` | Auth, Instructor |
| `INSTRUCTOR_URL` | Auth |
| `GROQ_API_KEY`, `GROQ_MODEL` | Instructor |

The frontend works without settings. For other addresses it has `VITE_AUTH_URL`, `VITE_PROFILE_URL`, `VITE_WORKOUT_URL`, `VITE_SPEECH_URL` and `VITE_INSTRUCTOR_URL`.

## Daily workflow

1. Take the next step of the [build plan](11-build-plan.md).
2. If an endpoint or a table changes, change the document first.
3. Write the code and its tests.
4. Run the checks: `ruff check .` and `pytest` in the service, `npm run lint` and `npm test` in the frontend.
5. Try it in the browser.
