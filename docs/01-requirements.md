# 01. Requirements

## What the app does

| # | Feature |
|---|---|
| 1 | Register, log in, log out, delete the account |
| 2 | Enter personal details: date of birth, sex, height, weight, goal, fitness level, days, minutes and body areas to avoid |
| 3 | Create an exercise plan with sets, reps or seconds, and rest |
| 4 | Offer 30 exercises without equipment. More can be added later |
| 5 | Track the body live with the camera, in the browser |
| 6 | Count reps, and use a timer for holds (plank, side plank, wall sit, superman hold) |
| 7 | Draw the body in green when the posture is correct and red when it is wrong |
| 8 | Speak: explain the exercise and correct the posture, for example "Move your left leg towards your hip." |
| 9 | Handle half reps, a wrong camera angle, poor light, hidden body parts and a second person |
| 10 | Give short AI feedback after the workout |
| 11 | Show the history of past workouts |
| 12 | Light and dark theme, changed with one click in the header |
| 13 | Do any of the 30 exercises alone, without a plan |

## Targets

| What | Target |
|---|---|
| Counting | Within 1 rep (or 2 seconds for holds) of the true value in at least 90% of test sets, for each exercise |
| Posture | The app agrees with a human on at least 90% of test reps, for each exercise |
| Speed | At least 15 pose results per second on the development laptop |
| Cost | Zero |

This is how we read the "+-90%" in `features.md`.

## Rules for the user

1. You are at least 18 years old.
2. You have no health problem that makes exercise unsafe, or your doctor agreed.
3. Stop at once if you feel pain or dizziness.
4. Exercise alone in the picture, in good light, with your whole body visible.
5. A rep counts only if you use the full movement. Hold time counts only with correct posture.

The user confirms rules 1 and 2 with a checkbox on the profile page. The app shows "GYMVision is not medical advice" there, and says "If you feel pain or dizziness, stop right away" at the start of each workout.

## Not included

Email verification, password change, password reset, payments, phones, equipment, voice commands. Deployment comes later, when the user asks.

## Screens

| Screen | Content |
|---|---|
| Home | What the app does, a live demo with a stick figure, and the promise that the video stays on the laptop |
| Register, Log in | Email and password. Register warns that a forgotten password cannot be reset |
| Profile | Personal details and the health checkbox |
| Plan | The days of the plan, and "Start workout" for the next day |
| Exercises | All 30 exercises with a "Start" button. Every user can start every exercise: 3 sets of 10 reps or 20 seconds. The plan does not change |
| Workout | Camera with the skeleton, a very large count, one correction at a time, rest timer |
| Summary | Result and AI feedback |
| History | Past workouts |
| Settings | Delete account |

The user stands about 2 metres away, so the workout screen uses very large text and works without touching the laptop.

## Colours

| Use | Light | Dark |
|---|---|---|
| Background | `#EEF1F6` | `#0F1521` |
| Cards | `#FFFFFF` | `#1A2333` |
| Text | `#141B29` | `#EEF2F8` |
| Buttons and chosen things | `#FFC61A` | `#FFC61A` |
| Behind the stick figure | `#1B2740` | `#0A0F19` |
| Correct | `#1B7F3B` | `#4ADE80` |
| Wrong | `#C62828` | `#FF7B7B` |

Red and green always come with text or an icon, because some people cannot tell them apart.
