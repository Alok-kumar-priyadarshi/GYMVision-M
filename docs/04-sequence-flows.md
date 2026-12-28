# 04. Sequence flows

## 1. Log in

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser
    participant A as Auth
    participant S as Any other service

    U->>B: Email and password
    B->>A: POST /auth/login
    A->>A: Compare with the stored hash
    A-->>B: Token, valid for 24 hours
    B->>S: Request with the token
    S->>S: Check the token without calling Auth
    S-->>B: Data of this user
```

Register works the same way, but saves a new user first. Log out deletes the token in the browser.

## 2. Create a plan

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser
    participant P as Profile
    participant W as Workout

    U->>B: Personal details
    B->>P: PUT /profile
    P-->>B: Saved
    B->>W: POST /plans
    W->>P: GET /profile with the user's token
    P-->>W: Goal, level, days, minutes, areas to avoid
    W->>W: Apply the plan rules and save
    W-->>B: The plan
```

## 3. Do an exercise

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser
    participant S as Speech

    U->>B: Start workout, or start one exercise on the exercises page
    B->>S: POST /speech for each sentence of this exercise
    S-->>B: Audio, kept in memory
    B-->>U: Explain the exercise, check light and position
    B-->>U: Three, two, one, go
    loop Every camera frame
        B->>B: Find the body points and calculate the angles
        alt The picture is not good enough
            B-->>U: Pause and say what to fix
        else The posture is wrong
            B-->>U: Red skeleton and spoken correction
        else The posture is correct
            B-->>U: Green skeleton, count the rep or run the timer
        end
    end
    B-->>U: Rest, then the next set
```

No video is sent. The loop runs completely in the browser. The next exercise's sentences are prepared during the current one.

## 4. Save the workout and get feedback

```mermaid
sequenceDiagram
    participant B as Browser
    participant W as Workout
    participant I as Instructor
    participant G as Groq

    B->>B: Keep the result in local storage
    B->>W: POST /sessions with an ID made by the browser
    W-->>B: Saved
    B->>B: Remove the local copy
    B->>I: POST /feedback with the session ID
    I->>W: GET /sessions/{id} with the user's token
    W-->>I: The session
    I->>G: Exercise names and numbers
    alt Groq answers
        G-->>I: Feedback
    else Error, limit reached or no answer in 10 seconds
        I->>I: Use a ready-made text
    end
    I-->>B: Feedback, shown and spoken
```

If saving fails, the result stays in the browser with a "Try again" button. The ID makes sure that it is saved only once.

## 5. Delete the account

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser
    participant A as Auth
    participant O as Profile, Workout, Instructor

    U->>B: Delete account, with password
    B->>A: POST /auth/delete-account
    A->>A: Check the password
    A->>O: DELETE the user's data, with the user's token
    O-->>A: Deleted
    A->>A: Delete the user
    A-->>B: Done
    B->>B: Remove the token
```

The user is deleted last. If one service does not answer, the account still exists and the user can try again.
