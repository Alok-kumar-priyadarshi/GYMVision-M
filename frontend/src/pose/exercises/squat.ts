import { progressBetween } from "../repCounter";
import { isStanding, type RepExercise } from "./exercise";

export const squat: RepExercise = {
  kind: "reps",
  id: "squat",
  view: "side",
  setup: "Stand sideways to the camera with your feet shoulder width apart.",
  howTo:
    "Push your hips back and bend your knees until your hips reach knee level, then stand up tall.",
  isStart: isStanding,
  counters: "one",
  progress: (m) => [progressBetween(m.near.knee, 160, 100)],
  halfReps: [
    { code: "go_lower", text: "Go lower. Bring your hips down to knee level.", parts: ["leg"] },
  ],
  mistakes: [
    {
      code: "chest_up",
      text: "Lift your chest. You are leaning too far forward.",
      parts: ["trunk"],
      isWrong: (m) => m.lean > 50,
    },
    {
      code: "heels_down",
      text: "Keep your {side} heel on the floor.",
      parts: ["leg"],
      side: "each",
      isWrong: (m, side) => m[side].heelLift > 0.2,
    },
  ],
};
