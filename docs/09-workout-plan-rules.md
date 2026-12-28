# 09. Workout plan rules

Plans are made by simple rules, not by AI. The same profile always gives the same plan. The code is in `backend/workout/app/plan_rules.py`.

The numbers are careful starting values and not medical advice.

## Step 1: Which exercises are allowed?

Remove an exercise if:

- it is too difficult (beginner: only 1, intermediate: 1 and 2, advanced: 1 to 3),
- it loads a body area the user wants to avoid, or
- it is high impact, and the user is 65 or older or has a BMI of 35 or more. High impact means squat jump, jumping jack, high knees, butt kicks and burpee.

If fewer than 3 exercises are left, no plan is possible.

## Step 2: How much?

Every exercise has 3 sets.

| Goal | Reps: beginner | Reps: intermediate | Reps: advanced | Rest |
|---|---|---|---|---|
| `lose_weight` | 12 | 16 | 20 | 30 s |
| `gain_weight` | 8 | 10 | 12 | 60 s |
| `stay_fit` | 10 | 12 | 16 | 45 s |

Holds take 20, 30 or 45 seconds, depending on the level.

## Step 3: How many exercises a day?

- Time for one exercise in seconds: `3 * (reps * 3 + rest) + 30`. A rep takes about 3 seconds, and 30 seconds are for getting ready.
- Number of exercises: the user's minutes divided by this time, rounded down. At least 3, at most 10, and not more than are allowed.

This is an estimate, so a workout can be a little shorter or longer than the chosen time.

## Step 4: Which exercises on which day?

Go through the categories in this order, again and again, until the day is full:

| Goal | Order |
|---|---|
| `lose_weight` | cardio, legs, core, upper body |
| `gain_weight` | legs, upper body, core, cardio |
| `stay_fit` | legs, cardio, upper body, core |

From each category, take the exercise that was used least in this plan so far. If several are equal, take the most difficult one, then the first by ID in the alphabet. Never use an exercise twice on the same day. If a category has nothing left, skip it.

## Example

Lose weight, beginner, 30 minutes, avoid the knee. One exercise takes `3 * (12 * 3 + 30) + 30 = 228` seconds, so 7 exercises fit. Day 1:

| # | Exercise | Category | Target (3 sets) |
|---|---|---|---|
| 1 | Standing Knee to Elbow | Cardio | 12 reps |
| 2 | Calf Raise | Legs | 12 reps |
| 3 | Crunch | Core | 12 reps |
| 4 | Arm Circles | Upper body | 12 reps |
| 5 | Glute Bridge | Legs | 12 reps |
| 6 | Dead Bug | Core | 12 reps |
| 7 | Standing Side Leg Raise | Legs | 12 reps |

## Checked

These rules were simulated for all 13,824 mixes of goal, level, minutes, impact limit and areas to avoid. Every plan had 3 to 10 different exercises a day. With up to 3 areas to avoid, a plan was always possible.
