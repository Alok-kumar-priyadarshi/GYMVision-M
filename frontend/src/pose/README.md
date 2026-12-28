# Body tracking

The heart of the app. It turns a camera picture into "3 reps done" or "Lift your hips". Everything runs in the browser.

## The way of one picture

| File | What it does |
|---|---|
| `detector.ts` | Finds 33 body points with MediaPipe |
| `smoother.ts` | Calms the points, because they shake. Keeps following the same person |
| `pictureCheck.ts` | Is it too dark, is something hidden, is a second person there? |
| `measurements.ts` | Calculates everything the rules need, such as the knee angle |
| `repCounter.ts` | Counts reps: rest, peak, rest |
| `holdTimer.ts` | Measures the time of holds, such as the plank |
| `mistakeFinder.ts` | Finds posture mistakes |
| `setTracker.ts` | Puts all of this together for one set |
| `drawSkeleton.ts` | Draws the body in green (correct) and red (wrong) |

`angles.ts` has the basic geometry, and `types.ts` the shared types.

| Folder | What it is for |
|---|---|
| `exercises/` | The rules of the 30 exercises |
| `figure/` | A stick figure that shows the exercises, on the pages and in the tests |

More details are in [Pose tracking](../../../docs/07-pose-tracking.md).
