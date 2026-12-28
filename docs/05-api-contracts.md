# 05. API contracts

## General rules

- Requests and responses are JSON with `snake_case` names. Speech returns audio.
- Every endpoint needs the header `Authorization: Bearer <token>`, except register, login and `/health`.
- The user comes from the token. IDs are UUIDs, except exercise IDs such as `push_up`. Times are in UTC.
- Errors look like `{"detail": "No plan found"}`. For wrong input, FastAPI puts a list of the wrong fields in `detail`.

These errors can come from any endpoint:

| Status | Meaning |
|---|---|
| 401 | The token is missing, wrong or expired |
| 422 | The input is not valid |
| 503 | The database or another service does not answer |

## All endpoints

| Service | Endpoint | Purpose |
|---|---|---|
| Auth | `POST /auth/register` | Create an account |
| Auth | `POST /auth/login` | Log in |
| Auth | `GET /auth/me` | Current user |
| Auth | `POST /auth/delete-account` | Delete the account and all data |
| Profile | `GET /profile` | Read the profile |
| Profile | `PUT /profile` | Create or replace the profile |
| Profile | `DELETE /profile` | Delete the profile |
| Workout | `GET /exercises` | List the 30 exercises |
| Workout | `POST /plans` | Create a plan |
| Workout | `GET /plans/current` | Read the current plan |
| Workout | `POST /sessions` | Save a workout |
| Workout | `GET /sessions` | History |
| Workout | `GET /sessions/{session_id}` | One workout |
| Workout | `DELETE /workout-data` | Delete the user's plans and sessions |
| Speech | `POST /speech` | Sentence to audio |
| Instructor | `POST /feedback` | Create or read the feedback for a workout |
| Instructor | `DELETE /feedback` | Delete the user's feedback |
| All | `GET /health` | Returns `{"status": "ok"}` |

The three `DELETE` endpoints are called by Auth when an account is deleted. They return `204`, also when there is nothing to delete.

## Auth

### POST /auth/register and POST /auth/login

```json
{ "email": "sam@example.com", "password": "my-long-password" }
```

The email is saved in lower case. A new password has 8 to 128 characters.

Register returns `201`, login returns `200`:

```json
{
  "access_token": "eyJ...",
  "token_type": "bearer",
  "user": { "id": "0d6c1f5e-6f0e-4f53-8b7e-2a1b9b0c7a10", "email": "sam@example.com" }
}
```

| Error | When |
|---|---|
| 409 | Register: the email is already used |
| 401 | Login: wrong email or password (the same message for both) |
| 429 | Login: locked for 15 minutes after 5 wrong passwords |

The token contains `sub` (user ID) and `exp` (24 hours after login). It is signed with HS256.

### GET /auth/me

`200` with the `user` object from above.

### POST /auth/delete-account

```json
{ "password": "my-long-password" }
```

`204` when everything is deleted. `403` for a wrong password, and `429` after 5 wrong passwords, like in login. `503` if a service does not answer, so the user can try again.

## Profile

### PUT /profile

```json
{
  "date_of_birth": "1996-04-18",
  "sex": "female",
  "height_cm": 165,
  "weight_kg": 68.5,
  "goal": "lose_weight",
  "fitness_level": "beginner",
  "days_per_week": 3,
  "minutes_per_workout": 30,
  "avoid_areas": ["knee"],
  "health_confirmed": true
}
```

| Field | Allowed |
|---|---|
| `date_of_birth` | 18 to 100 years old |
| `sex` | `female`, `male`, `other` |
| `height_cm` | 100 to 250 |
| `weight_kg` | 30 to 300 |
| `goal` | `lose_weight`, `gain_weight`, `stay_fit` |
| `fitness_level` | `beginner`, `intermediate`, `advanced` |
| `days_per_week` | 2 to 6 |
| `minutes_per_workout` | 15, 30, 45 |
| `avoid_areas` | Any of `neck`, `shoulder`, `elbow`, `wrist`, `back`, `hip`, `knee`, `ankle`, or empty |
| `health_confirmed` | Must be `true` |

`200` with the same fields plus the calculated `age` and `bmi`, for example `"age": 30, "bmi": 25.2`.

`400` if the goal is `lose_weight` and the BMI is under 18.5, because losing weight is not advised then.

### GET /profile

`200` with the same response, or `404` if there is no profile yet.

## Workout

### GET /exercises

```json
[
  {
    "id": "calf_raise",
    "name": "Calf Raise",
    "category": "legs",
    "difficulty": 1,
    "tracking": "reps",
    "high_impact": false,
    "loaded_areas": ["ankle"]
  }
]
```

`category` is `legs`, `upper_body`, `core` or `cardio`. `difficulty` is 1 to 3. `tracking` is `reps` or `hold`.

### POST /plans

No body. Reads the profile and applies the [plan rules](09-workout-plan-rules.md). `201`:

```json
{
  "id": "7f2b1c58-3a51-4a52-a4b0-6d5f1f7f2f11",
  "created_at": "2027-01-15T07:33:00Z",
  "next_day": 1,
  "days": [
    {
      "day": 1,
      "items": [
        { "exercise_id": "standing_knee_to_elbow", "sets": 3, "target": 12, "rest_seconds": 30 },
        { "exercise_id": "calf_raise", "sets": 3, "target": 12, "rest_seconds": 30 }
      ]
    }
  ]
}
```

The example is shortened. `target` is a number of reps, or seconds for a hold. The newest plan is the current one.

`404` if there is no profile. `400` if fewer than 3 exercises are possible, because too many body areas are avoided.

### GET /plans/current

`200` with the same response, or `404` if there is no plan.

### POST /sessions

```json
{
  "id": "c1a7a0c6-2f0c-4a8e-9a55-0f2f4c2f8a01",
  "plan_id": "7f2b1c58-3a51-4a52-a4b0-6d5f1f7f2f11",
  "day": 1,
  "started_at": "2027-01-16T06:00:00Z",
  "ended_at": "2027-01-16T06:27:10Z",
  "sets": [
    {
      "exercise_id": "standing_knee_to_elbow",
      "set_number": 1,
      "target": 12,
      "completed": 12,
      "half_reps": 2,
      "form_score": 86,
      "corrections": ["knee_higher"]
    },
    {
      "exercise_id": "calf_raise",
      "set_number": 1,
      "target": 12,
      "completed": 12,
      "half_reps": 0,
      "form_score": 75,
      "corrections": ["straight_knees"]
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `id` | Made by the browser, so that sending it twice saves it once |
| `plan_id`, `day` | Both are `null` for a single exercise from the exercises page |
| `sets` | 1 to 30 sets. The same exercise and set number may appear only once |
| `completed` | Full reps, or seconds in correct posture for a hold |
| `half_reps` | Reps without the full movement. 0 for a hold |
| `form_score` | 0 to 100, see [07-pose-tracking.md](07-pose-tracking.md) |
| `corrections` | Codes of the mistakes in this set, without duplicates |

`201` when saved, or `200` if this session was already saved. The response has the same fields plus `"form_score": 81`, the rounded average of the sets.

`404` if the plan does not exist or belongs to someone else. `409` if the ID is already used by someone else. `422` if an exercise is unknown or not in this day of the plan.

### GET /sessions

`?limit=20&offset=0`, newest first:

```json
[
  {
    "id": "c1a7a0c6-2f0c-4a8e-9a55-0f2f4c2f8a01",
    "started_at": "2027-01-16T06:00:00Z",
    "ended_at": "2027-01-16T06:27:10Z",
    "form_score": 81
  }
]
```

`limit` is 1 to 50.

### GET /sessions/{session_id}

`200` with the full session, or `404`.

## Speech

### POST /speech

```json
{ "text": "Move your left leg towards your hip." }
```

`text` has 1 to 200 characters. `200` with an MP3 file (`audio/mpeg`). `503` if the model fails.

## Instructor

### POST /feedback

```json
{ "session_id": "c1a7a0c6-2f0c-4a8e-9a55-0f2f4c2f8a01" }
```

`200`. If feedback already exists, the same feedback is returned and the AI is not called again.

```json
{
  "session_id": "c1a7a0c6-2f0c-4a8e-9a55-0f2f4c2f8a01",
  "source": "ai",
  "summary": "You finished every set and kept good form most of the time.",
  "tips": ["Keep your knees straight during calf raises."]
}
```

- `source` is `ai` or `template`. A problem with the AI is never an error for the user.
- `summary` has up to 200 characters and is also spoken. `tips` has 1 to 3 items.
- `404` if the session does not exist.
