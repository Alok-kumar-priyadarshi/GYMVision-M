# GYMVision

A free exercise coach for the laptop. The camera follows your body, counts your reps or seconds, and tells you by colour and voice how to fix your posture. There are 30 exercises, all without equipment.

**The video never leaves your laptop.** The body tracking runs in the browser.

## Live Link

[Click Here](https://gym-vision-m-ecka.vercel.app/)

## Set it up (only once)

You need Windows, Python 3.12, Node.js and PostgreSQL 18.

### 1. Create the databases

Open **SQL Shell (psql)** from the Start menu and log in as `postgres`. Choose your own password with only letters and numbers, then enter:

```sql
CREATE ROLE gymvision LOGIN PASSWORD 'your-password';
CREATE DATABASE gymvision OWNER gymvision;
CREATE DATABASE gymvision_test OWNER gymvision;
```

`gymvision_test` is only for the tests on this laptop. It is not needed when the app is deployed.

### 2. Create the settings

Create a random secret in PowerShell, and copy it:

```powershell
py -3.12 -c "import secrets; print(secrets.token_hex(32))"
```

In each of the five folders in `backend/`, copy `.env.example` to `.env`. Then change in every `.env`:

- `JWT_SECRET`: your random secret. **It must be the same in all five files.** Otherwise the services do not accept the login.
- `DATABASE_URL`: replace the word `password` with your database password. Speech does not have this line. Use a database on this laptop, or an online one in the region closest to you. With a far one, every click takes seconds.

For AI feedback, put a free Groq key into `backend/instructor/.env`. Without a key, you get a ready-made text.

### 3. Prepare the services

In `backend/auth`, `backend/profile`, `backend/workout` and `backend/instructor`:

```powershell
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m alembic upgrade head
```

The last command creates the tables. In `backend/speech`, it is a different one, which downloads the speech model (about 28 MB):

```powershell
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m app.synthesizer
```

### 4. Prepare the website

In `frontend`. This also downloads the model that finds the body:

```powershell
npm install
```

## Start it (every time)

Open six terminals in the main folder, and run one line in each:

```powershell
cd backend/auth;       .venv\Scripts\python -m uvicorn app.main:app --port 8001
cd backend/profile;    .venv\Scripts\python -m uvicorn app.main:app --port 8002
cd backend/workout;    .venv\Scripts\python -m uvicorn app.main:app --port 8003
cd backend/speech;     .venv\Scripts\python -m uvicorn app.main:app --port 8004
cd backend/instructor; .venv\Scripts\python -m uvicorn app.main:app --port 8005
cd frontend;           npm run dev
```

Then open http://localhost:5173. Ctrl+C stops a program.

## Put it online with Vercel

Every service and the frontend is its own Vercel project, so there are six. Each folder has a `vercel.json`.

1. Put the code in a GitHub repository. The `.env` files stay on this laptop.
2. In Vercel, import the repository once for each folder in the table. Set the folder as **Root Directory**, and add the environment variables. Start with the five services.
3. Deploy the frontend last, because it needs the addresses of the services.
4. Put the address of the frontend into `FRONTEND_URL` of all five services, and deploy them again.

| Root Directory | Environment variables |
|---|---|
| `backend/profile` | `JWT_SECRET`, `FRONTEND_URL`, `DATABASE_URL` |
| `backend/workout` | `JWT_SECRET`, `FRONTEND_URL`, `DATABASE_URL`, `PROFILE_URL` |
| `backend/instructor` | `JWT_SECRET`, `FRONTEND_URL`, `DATABASE_URL`, `WORKOUT_URL`, `GROQ_API_KEY` |
| `backend/speech` | `JWT_SECRET`, `FRONTEND_URL` |
| `backend/auth` | `JWT_SECRET`, `FRONTEND_URL`, `DATABASE_URL`, `PROFILE_URL`, `WORKOUT_URL`, `INSTRUCTOR_URL` |
| `frontend` | `VITE_AUTH_URL`, `VITE_PROFILE_URL`, `VITE_WORKOUT_URL`, `VITE_SPEECH_URL`, `VITE_INSTRUCTOR_URL` |

- `JWT_SECRET` must be the same in all services.
- Write addresses with `https://` and without `/` at the end, for example `https://my-profile.vercel.app`.
- The services run in Cleveland (`cle1`), next to the Neon database in Ohio. If the database is in another region, change `regions` in the `vercel.json` files.
- After changing a variable, deploy that project again.
- A new database first needs `alembic upgrade head` in every service that has one.
- After a break, the voice needs some seconds, because Speech has to download its model again. Until then, the app shows the text.

## How it works

1. You enter your details, and the app creates an exercise plan.
2. During the workout, the browser finds your body in the camera picture. Rules for each exercise count the reps and find mistakes.
3. The Speech service turns each correction into audio with a small AI model, and the browser plays it.
4. The result is saved, and a coach gives you short feedback.

Built with React, TypeScript, MediaPipe, FastAPI, PostgreSQL and two AI models: Kitten TTS from Hugging Face for the voice, and gpt-oss-120b at Groq for the feedback.

## Folders

| Folder | What it is for |
|---|---|
| `frontend/` | The website, with the body tracking |
| `backend/` | The five services |

Every folder has its own README. Start with [frontend](frontend/README.md) or [backend](backend/README.md).

## State

The app is online and also runs on a laptop. The accuracy of the exercises has not been measured with people yet. GYMVision is not medical advice.
