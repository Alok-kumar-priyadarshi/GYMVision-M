# GYMVision: instructions for Claude

GYMVision is a free laptop website. It coaches 30 exercises that need no equipment: it tracks the body with the camera, counts reps or time, and says how to fix the posture.

It is the user's **portfolio project**. The user must be able to explain every part of it in an interview.

## Current stage: the full app is built, next is tuning the exercises

The order is **discuss, then docs, then code**. New work starts only when the user says so. Then update this heading.

## How to work

- **Keep it simple.** Choose the solution that is easiest to explain. If a part needs a long explanation, it is too complex.
- Do only what was asked. No extra features, files, services or libraries. Suggest an idea in one sentence and wait.
- What is done and what is open is in [docs/11-build-plan.md](docs/11-build-plan.md). After each piece of work, explain in a few simple sentences what was built and why.
- If something is unclear, or a request conflicts with the docs, ask.
- If a decision changes, update the docs in the same piece of work.
- Do not edit `features.md`. Do not commit, push or deploy unless asked.
- Write to the user in short, simple English.

## Rules that must never be broken

1. **Video never leaves the device.** Never send camera pictures or body points to any server.
2. **Everything is free.** No paid services and no payment features.
3. **Five services:** Auth, Profile, Workout, Speech, Instructor. Each one is a standalone app that can be deployed alone. A service never imports code from another service or reads its tables.
4. **Speech is created live** by the Hugging Face model in the Speech service.
5. **Laptop only, no equipment.**
6. **Not in scope:** email verification, password change, password reset.
7. **No deployment work and no Docker** until the user asks.
8. **No secrets in the code.** They go in `.env`, which is never committed.

## Where to look

| Working on | Read |
|---|---|
| Features and screens | [01-requirements](docs/01-requirements.md) |
| Services, folders, principles | [02-architecture](docs/02-architecture.md) |
| Tools and commands | [03-tech-stack](docs/03-tech-stack.md) |
| Order of calls | [04-sequence-flows](docs/04-sequence-flows.md) |
| Endpoints | [05-api-contracts](docs/05-api-contracts.md) |
| Tables | [06-database-design](docs/06-database-design.md) |
| Camera, reps, timer, colours | [07-pose-tracking](docs/07-pose-tracking.md) |
| Rules of one exercise | [08-exercise-catalogue](docs/08-exercise-catalogue.md) |
| Creating a plan | [09-workout-plan-rules](docs/09-workout-plan-rules.md) |
| Code style and tests | [10-coding-and-testing](docs/10-coding-and-testing.md) |
| Why something was chosen | [12-decisions](docs/12-decisions.md) |

If they disagree, this order wins: the user's latest message, `features.md`, then the docs.

## Before saying something is done

1. Run the lint and tests for the part you changed.
2. Run the app and try it, in light and dark mode if it is visible.
3. Say honestly what was checked and what was not. Never claim an accuracy that was not measured.
