# 02. Architecture

## Overview

```mermaid
flowchart TB
    subgraph browser["React app in the browser"]
        CAM[Camera] -->|video stays here| POSE[MediaPipe<br/>body tracking]
        POSE --> RULES[Exercise rules<br/>count and corrections]
    end

    browser -->|login| AUTH[Auth]
    browser -->|personal details| PROFILE[Profile]
    browser -->|plan and results| WORKOUT[Workout]
    browser -->|sentence| SPEECH[Speech<br/>Kokoro model]
    browser -->|session ID| INSTRUCTOR[Instructor]

    WORKOUT -->|read profile| PROFILE
    INSTRUCTOR -->|read session| WORKOUT
    INSTRUCTOR -->|numbers only| GROQ[Groq AI]

    AUTH --> DB[(PostgreSQL<br/>one schema per service)]
    PROFILE --> DB
    WORKOUT --> DB
    INSTRUCTOR --> DB
```

The heavy and private work, body tracking, runs in the browser. The backend only stores small results and helps with plans, speech and AI feedback.

## Services

| Service | Job | Port |
|---|---|---|
| **Auth** | Accounts, login, account deletion | 8001 |
| **Profile** | Personal details and goal | 8002 |
| **Workout** | Exercises, plans, sessions, history | 8003 |
| **Speech** | Turns a sentence into audio. Has no database | 8004 |
| **Instructor** | AI feedback after a workout | 8005 |

Each service is a complete small app with its own code, packages and settings. It can be started, tested and deployed alone.

**The "intelligent agent" has two parts.** During an exercise, rules in the browser give corrections at once. After the workout, the Instructor asks an AI model for feedback. An AI call during a rep would be too slow, and the free limit is about 100 calls a day.

## Folders

```
GYMVision-M/
├── CLAUDE.md
├── features.md
├── docs/
├── frontend/
│   ├── public/mediapipe/       pose model files
│   └── src/
│       ├── api/                one file per service
│       ├── components/         layout, inputs, error box
│       ├── pages/              one file per screen
│       ├── pose/               tracking, plain TypeScript without React
│       │   ├── detector.ts     gets body points from MediaPipe
│       │   ├── smoother.ts     calms the points, follows one person
│       │   ├── pictureCheck.ts light, visibility, second person
│       │   ├── angles.ts       angles and distances
│       │   ├── measurements.ts all values that the rules use
│       │   ├── repCounter.ts
│       │   ├── holdTimer.ts
│       │   ├── mistakeFinder.ts posture mistakes
│       │   ├── setTracker.ts   puts the parts together for one set
│       │   ├── drawSkeleton.ts
│       │   ├── exercises/      one rule file per exercise
│       │   └── figure/         a stick figure that does the exercises
│       ├── speech/             loads and plays sentences
│       ├── workout/            camera, order of the sets, saving
│       └── styles/             light and dark colours
└── backend/
    ├── auth/
    ├── profile/
    ├── workout/
    ├── speech/
    └── instructor/
```

Every folder has a short README. If a file is added or removed, its README is changed too.

Every service looks the same inside:

```
backend/workout/
├── app/
│   ├── main.py        starts the app
│   ├── config.py      reads settings
│   ├── security.py    checks the login token
│   ├── routes.py      endpoints
│   ├── service.py     business rules
│   ├── schemas.py     request and response shapes
│   ├── models.py      tables
│   └── database.py    database connection
├── migrations/
├── tests/
├── requirements.txt      packages the service needs
├── requirements-dev.txt  also the test and lint tools
├── vercel.json           region on Vercel
└── .env.example
```

- Speech has no `models.py`, `database.py` or `migrations/`, and adds `synthesizer.py`.
- Workout also has `plan_rules.py`.
- Requests go through three layers: `routes.py` (HTTP), `service.py` (rules), `models.py` (data).
- `config.py`, `security.py` and `database.py` are short and repeated in each service. This small repetition is on purpose: it keeps the services independent.

## System design principles

| Principle | How we use it |
|---|---|
| Single responsibility | Each service, layer and exercise file has one job |
| Loose coupling | Services talk only through their APIs. No shared code and no shared tables |
| Stateless services | All lasting data is in PostgreSQL, so a service can restart or run in several copies |
| Privacy by design | The video is processed in the browser and never sent |
| Fault isolation | If Speech or Instructor is down, the workout still works |
| Caching | Audio is kept in memory and not created twice. The browser remembers loaded data until something changes, so a page opens at once the second time |
| Connection pool | Each service opens its database connections when it starts, so no user waits for them |
| Idempotency | Sending the same workout twice saves it only once |
| Open for extension | A new exercise needs a database row and a rule file |

## Design patterns

| Pattern | Where | Why |
|---|---|---|
| Strategy | One rule file per exercise | The counter works for all exercises without a long `if` chain |
| State machine | Rep counter | A rep is a fixed order: rest, peak, rest |
| Schema per service | PostgreSQL | Each service owns its data, but we need only one free database |
| Fallback | Instructor, speech | A ready-made text replaces the AI, and text replaces the voice |

## Speech must be prepared early

Creating one short sentence takes about 1 second on the development laptop. That is too slow in the middle of a rep. So the browser asks for an exercise's sentences **before** the exercise starts, and keeps the audio in memory. The sentences are still created live by the model. If one is not ready in time, only its text is shown.

## Security

- Passwords are hashed with Argon2.
- After login, the user gets a token (JWT) that is valid for 24 hours. All services share one secret and check the token themselves.
- The user ID always comes from the token, so nobody can read another user's data.
- After 5 wrong passwords, the account is locked for 15 minutes.
- Each service accepts browser calls only from our frontend address (CORS).
- The browser may connect only to our own services (Content Security Policy). This also blocks the usage statistics that MediaPipe would send to Google.
- Pydantic checks all input. SQLAlchemy protects against SQL injection.
- Groq gets only exercise names and numbers, never personal details.

## Deployment

The frontend and each service are deployed separately, on Vercel, with the database on Neon. The steps are in the [main README](../README.md). The design makes this easy:

- All addresses, keys and the database connection come from settings.
- Services do not write files and run no background jobs. Only Speech puts its model into a temporary folder.
- The services run in the same region as the database, because one request needs several trips to it.
- The frontend knows each service by its own address.

**Open problem:** the Speech service may use up the free processor time quickly. Without it, the app shows the text and has no voice. See [12-decisions.md](12-decisions.md).
