# 07. Pose tracking

All of this runs in the browser. The rules of each exercise are in [08-exercise-catalogue.md](08-exercise-catalogue.md).

**All limits are starting values.** They were chosen from how the movements work. Only a few were checked with videos of real people, see [First results](#first-results).

## How it works

```mermaid
flowchart LR
    A[Camera frame] --> B[MediaPipe finds<br/>33 body points]
    B --> C{Picture<br/>good enough?}
    C -->|no| D[Pause and say<br/>what to fix]
    C -->|yes| E[Calculate angles]
    E --> F[Count the rep or<br/>run the timer]
    E --> G[Check the posture]
    F --> H[Skeleton, count, voice]
    G --> H
```

1. MediaPipe gives the position of 33 body points, such as shoulders, knees and ankles.
2. We smooth the points a little, because they shake: 75% of the new frame and 25% of the ones before.
3. From three points we calculate an angle. For example, hip, knee and ankle give the knee angle: about 180° when standing and about 90° in a squat.
4. The rules of the exercise compare the angles with limits.

Two details matter:

- Positions must be changed to pixels first (`x * width`, `y * height`). Otherwise the angles are wrong, because the picture is not square.
- The screen shows a mirrored picture, but MediaPipe gets the original. Otherwise left and right would be swapped.

## Measurements

| Name | Meaning |
|---|---|
| `K` | Knee angle: hip, knee, ankle |
| `H` | Hip angle: shoulder, hip, knee |
| `E` | Elbow angle: shoulder, elbow, wrist |
| `S` | Shoulder angle: elbow, shoulder, hip |
| `B` | Body angle: shoulder, hip, ankle |
| `T` | How far the upper body leans from upright, in degrees |
| `trunkRise`, `legRise` | Angle of the upper body or the leg above the floor |
| `legOut` | Angle of the leg away from the vertical |
| `heelLift` | Height of the heel above its start, divided by the foot length |
| `thighDrop` | Vertical distance from hip to knee, compared with the start position |
| `hipHeight` | Height of the hip above the ankle, compared with the start position |
| `kneeHeight` | About -1 when standing, 0 when the knee is as high as the hip |
| `wristHeight` | Height of the wrist above the shoulder, divided by the arm length |
| `hipOffset` | How far the hip is above (+) or below (-) the line from shoulder to ankle, divided by `TL` |
| `tapDistance` | Distance from a hand to the opposite shoulder, divided by `SW` |
| `elbowKnee` | Distance from an elbow to the opposite knee, divided by `TL` |
| `headLift`, `shoulderLift` | Height of the ear or the shoulder above its start, divided by `TL` |
| `SW`, `TL`, `LL` | Shoulder width, upper body length and leg length (thigh plus lower leg) |

Distances are divided by the user's own body size, so the rules work for tall and short people and at any distance. The sizes are measured while the user holds the start position for 2 seconds.

"Airborne" means that both ankles are more than 0.08 `LL` above their start.

## Is the picture good enough?

If one of these problems lasts for 1 second, the app pauses, the whole skeleton becomes red, and nothing is counted.

| Problem | How we notice it | Sentence |
|---|---|---|
| Poor light | The average brightness is under 40 of 255 | "It's too dark for me to see you. Please turn on a light." |
| Body not complete | No body found, or a needed point is outside the picture | "Step back until I can see your whole body." |
| Hidden body part | MediaPipe is less than 50% sure that it sees a needed point | "I can't see your {side} arm." or "leg" |
| Wrong camera angle | Shoulder distance divided by `TL` is under 0.50 in front view, or over 0.35 in side view | "Turn to face the camera." or "Turn sideways to the camera." |
| Second person | MediaPipe looks for two people, and the second one overlaps with the user | "Please make sure you are alone in the camera view." |

- If a second person does not overlap, the app keeps following the user: the body closest to the last position.
- Needed points are the ones the exercise uses. In side view, body measurements use the side that is easier to see. In shoulder taps, the legs are not needed, because the body hides them.

## Counting reps

Each exercise has a **rest** position and a **peak** position. For a squat, rest is standing and peak is the lowest point.

```mermaid
stateDiagram-v2
    [*] --> Rest
    Rest --> Moving: leaves rest
    Moving --> Peak: reaches the peak limit
    Moving --> Rest: goes back too early
    Peak --> Rest: back at rest, count 1 rep
```

- **Full rep:** rest, peak, rest.
- **Half rep:** the user goes more than half of the way, but turns back before the peak. It is not counted, and the app says the "half rep" sentence of the exercise.
- **Not all the way back:** if the user goes to the peak again without reaching rest, the app says "Go all the way back to the start position." It counts as a half rep.
- The state changes only after 2 frames in a row agree, so that one bad frame does not count a rep.
- If a rule names several measurements, all of them must reach their limit.
- If the user is already moving when the counting begins, we wait for the next rest position.
- In most floor exercises, nothing is counted while the user is standing.
- **Alternating exercises** use one counter for each side and add them up. In lunges, there is one counter, and the side is the front leg.
- **Squat jump and burpee** have several phases that must happen in order.

## Timing holds

The timer runs only while the posture is correct, and stops when it is wrong. A mistake has to last 0.3 seconds first. The set ends when the target is reached. In the side plank, the app asks the user to change sides after half of the time.

## Posture mistakes

- A mistake must last 0.3 seconds before the app reacts.
- The wrong body part becomes red with a thick line. The rest stays green.
- The skeleton is always shown. During the explanation, countdown, rest and pause nothing is checked, so it is green.
- A rep with a mistake is still counted, but it lowers the form score.

**Form score of a set, 0 to 100:**

- Reps: reps without a mistake, divided by all reps including half reps.
- Holds: seconds in correct posture, divided by all seconds of the hold.

## Voice

- One sentence at a time. Picture problems come first, then corrections.
- The same correction is repeated after 5 seconds at the earliest.
- A correction that cannot be spoken at once is only shown as text. Late advice is confusing.
- `{side}` becomes "left" or "right" before the sentence is sent to the Speech service.

Other sentences: "Hold the start position.", "Three, two, one, go!", "Now change sides.", "Set complete. Take a rest.", "Workout complete. Well done!" and "If you feel pain or dizziness, stop right away."

## Hands-free

A set starts by itself when the start position is held, and ends when the target is reached or after 20 seconds without a rep. Space pauses, Escape stops the workout.

## First results

Checked on the development laptop with free videos from Wikimedia Commons. The true number was counted by eye.

| Exercise | True reps | Counted | False corrections |
|---|---|---|---|
| Push-Up | 5 | 5 | 0 |
| Jumping Jack | 9 | 9 | 0 |
| Crunch | 1 | 1 | 0 |

- Speed: 13 to 17 pose results per second. The target is 15.
- The limits of the jumping jack and the crunch were changed after looking at these videos, so their numbers look better than they are.
- This is far too little to say anything about accuracy. How to measure it is in [10-coding-and-testing.md](10-coding-and-testing.md).
- All 30 exercises are also tested with a stick figure that moves perfectly. That proves the logic, not the accuracy with people.
