# 06. Database design

One PostgreSQL database with one schema per service. Speech has no tables.

- A service uses only its own schema.
- There are no foreign keys between schemas. `user_id` comes from the token.
- Each service creates its tables with its own Alembic migrations.

## How the services' data fits together

```mermaid
erDiagram
    USERS ||..o| PROFILES : "same user ID"
    USERS ||..o{ PLANS : "same user ID"
    PLANS ||--|{ PLAN_ITEMS : contains
    EXERCISES ||--o{ PLAN_ITEMS : "used in"
    PLANS ||--o{ SESSIONS : "done as"
    SESSIONS ||--|{ SESSION_SETS : contains
    EXERCISES ||--o{ SESSION_SETS : "done in"
    SESSIONS ||..o| FEEDBACK : "same session ID"
```

A solid line is a foreign key. A dotted line only shares an ID, because the tables belong to different services. The diagram of each service, with all columns, is in its section below.

## Auth

One table. `PK` is the primary key and `UK` means unique.

```mermaid
erDiagram
    USERS {
        uuid id PK
        text email UK
        text password_hash
        integer failed_logins
        timestamptz locked_until "empty if not locked"
        timestamptz created_at
    }
```

```sql
CREATE TABLE auth.users (
    id            uuid PRIMARY KEY,
    email         text NOT NULL UNIQUE,
    password_hash text NOT NULL,
    failed_logins integer NOT NULL DEFAULT 0,
    locked_until  timestamptz,
    created_at    timestamptz NOT NULL DEFAULT now()
);
```

## Profile

One table, with one row per user.

```mermaid
erDiagram
    PROFILES {
        uuid user_id PK "from the token"
        date date_of_birth
        text sex
        integer height_cm
        numeric weight_kg
        text goal
        text fitness_level
        integer days_per_week
        integer minutes_per_workout
        text[] avoid_areas
        timestamptz health_confirmed_at
        timestamptz updated_at
    }
```

```sql
CREATE TABLE profile.profiles (
    user_id             uuid PRIMARY KEY,
    date_of_birth       date NOT NULL,
    sex                 text NOT NULL CHECK (sex IN ('female', 'male', 'other')),
    height_cm           integer NOT NULL CHECK (height_cm BETWEEN 100 AND 250),
    weight_kg           numeric(4, 1) NOT NULL CHECK (weight_kg BETWEEN 30 AND 300),
    goal                text NOT NULL CHECK (goal IN ('lose_weight', 'gain_weight', 'stay_fit')),
    fitness_level       text NOT NULL CHECK (fitness_level IN ('beginner', 'intermediate', 'advanced')),
    days_per_week       integer NOT NULL CHECK (days_per_week BETWEEN 2 AND 6),
    minutes_per_workout integer NOT NULL CHECK (minutes_per_workout IN (15, 30, 45)),
    avoid_areas         text[] NOT NULL DEFAULT '{}',
    health_confirmed_at timestamptz NOT NULL,
    updated_at          timestamptz NOT NULL DEFAULT now()
);
```

Age and BMI are calculated when needed and not stored.

## Workout

Five tables. `FK` is a foreign key. `PLAN_ITEMS` and `SESSION_SETS` have a primary key made of several columns.

```mermaid
erDiagram
    PLANS ||--|{ PLAN_ITEMS : contains
    EXERCISES ||--o{ PLAN_ITEMS : "used in"
    PLANS ||--o{ SESSIONS : "done as"
    SESSIONS ||--|{ SESSION_SETS : contains
    EXERCISES ||--o{ SESSION_SETS : "done in"

    EXERCISES {
        text id PK "for example push_up"
        text name
        text category
        integer difficulty
        text tracking "reps or hold"
        boolean high_impact
        text[] loaded_areas
    }
    PLANS {
        uuid id PK
        uuid user_id "from the token"
        timestamptz created_at
    }
    PLAN_ITEMS {
        uuid plan_id PK, FK
        integer day PK
        integer position PK
        text exercise_id FK
        integer sets
        integer target "reps or seconds"
        integer rest_seconds
    }
    SESSIONS {
        uuid id PK "made by the browser"
        uuid user_id "from the token"
        uuid plan_id FK "empty for a single exercise"
        integer day "empty for a single exercise"
        timestamptz started_at
        timestamptz ended_at
        integer form_score
    }
    SESSION_SETS {
        uuid session_id PK, FK
        text exercise_id PK, FK
        integer set_number PK
        integer target
        integer completed
        integer half_reps
        integer form_score
        text[] corrections
    }
```

```sql
CREATE TABLE workout.exercises (
    id           text PRIMARY KEY,
    name         text NOT NULL,
    category     text NOT NULL CHECK (category IN ('legs', 'upper_body', 'core', 'cardio')),
    difficulty   integer NOT NULL CHECK (difficulty BETWEEN 1 AND 3),
    tracking     text NOT NULL CHECK (tracking IN ('reps', 'hold')),
    high_impact  boolean NOT NULL,
    loaded_areas text[] NOT NULL
);

CREATE TABLE workout.plans (
    id         uuid PRIMARY KEY,
    user_id    uuid NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX plans_user_idx ON workout.plans (user_id, created_at DESC);

CREATE TABLE workout.plan_items (
    plan_id      uuid NOT NULL REFERENCES workout.plans (id) ON DELETE CASCADE,
    day          integer NOT NULL CHECK (day BETWEEN 1 AND 6),
    position     integer NOT NULL,
    exercise_id  text NOT NULL REFERENCES workout.exercises (id),
    sets         integer NOT NULL,
    target       integer NOT NULL CHECK (target > 0),
    rest_seconds integer NOT NULL,
    PRIMARY KEY (plan_id, day, position)
);

CREATE TABLE workout.sessions (
    id         uuid PRIMARY KEY,
    user_id    uuid NOT NULL,
    plan_id    uuid REFERENCES workout.plans (id) ON DELETE CASCADE,
    day        integer CHECK (day BETWEEN 1 AND 6),
    started_at timestamptz NOT NULL,
    ended_at   timestamptz NOT NULL CHECK (ended_at >= started_at),
    form_score integer NOT NULL CHECK (form_score BETWEEN 0 AND 100),
    CHECK ((plan_id IS NULL) = (day IS NULL))
);
CREATE INDEX sessions_user_idx ON workout.sessions (user_id, ended_at DESC);

CREATE TABLE workout.session_sets (
    session_id  uuid NOT NULL REFERENCES workout.sessions (id) ON DELETE CASCADE,
    exercise_id text NOT NULL REFERENCES workout.exercises (id),
    set_number  integer NOT NULL CHECK (set_number BETWEEN 1 AND 3),
    target      integer NOT NULL CHECK (target > 0),
    completed   integer NOT NULL CHECK (completed >= 0),
    half_reps   integer NOT NULL CHECK (half_reps >= 0),
    form_score  integer NOT NULL CHECK (form_score BETWEEN 0 AND 100),
    corrections text[] NOT NULL DEFAULT '{}',
    PRIMARY KEY (session_id, exercise_id, set_number)
);
```

- The first migration adds the 30 exercises from the [catalogue](08-exercise-catalogue.md).
- The current plan is the newest plan of the user.
- The next day is the day after the last session of the current plan. After the last day it starts again at 1.
- A single exercise is saved without a plan, so `plan_id` and `day` are empty. It does not change the next day of the plan.
- When an account is deleted, all sessions (with their sets) and all plans (with their items) of the user are deleted.

## Instructor

One table, with one row per workout session.

```mermaid
erDiagram
    FEEDBACK {
        uuid session_id PK "ID of a Workout session"
        uuid user_id "from the token"
        text source "ai or template"
        text summary
        text[] tips
        timestamptz created_at
    }
```

```sql
CREATE TABLE instructor.feedback (
    session_id uuid PRIMARY KEY,
    user_id    uuid NOT NULL,
    source     text NOT NULL CHECK (source IN ('ai', 'template')),
    summary    text NOT NULL,
    tips       text[] NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
```
