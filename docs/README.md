# GYMVision documentation

**In one paragraph:** GYMVision is a free website that works like a personal trainer. It creates an exercise plan from the user's details, watches the user through the laptop camera, counts reps or time, and tells them by colour and voice how to fix their posture. The body tracking runs in the browser, so the video never leaves the laptop. The backend is five small FastAPI services with a PostgreSQL database.

**Status:** the whole app is built and works locally. The accuracy of the 30 exercises has not been measured with people yet. See the [build plan](11-build-plan.md).

How to run the app is in the [main README](../README.md).

| # | Document | Content |
|---|---|---|
| 01 | [Requirements](01-requirements.md) | What we build and what we do not build |
| 02 | [Architecture](02-architecture.md) | Services, folders, principles, patterns, security |
| 03 | [Tech stack](03-tech-stack.md) | Tools and how to run them |
| 04 | [Sequence flows](04-sequence-flows.md) | The main actions, step by step |
| 05 | [API contracts](05-api-contracts.md) | Every endpoint |
| 06 | [Database design](06-database-design.md) | Tables |
| 07 | [Pose tracking](07-pose-tracking.md) | How reps, holds and mistakes are found |
| 08 | [Exercise catalogue](08-exercise-catalogue.md) | The rules of the 30 exercises |
| 09 | [Workout plan rules](09-workout-plan-rules.md) | How a profile becomes a plan |
| 10 | [Coding and testing](10-coding-and-testing.md) | Code style and tests |
| 11 | [Build plan](11-build-plan.md) | In what order we build it |
| 12 | [Decisions](12-decisions.md) | Why we chose each thing, and its downside. Useful for interviews |
