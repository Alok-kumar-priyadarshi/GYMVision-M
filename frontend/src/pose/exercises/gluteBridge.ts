import { progressBetween } from "../repCounter";
import { LOW_LAPTOP, type RepExercise } from "./exercise";

export const gluteBridge: RepExercise = {
  kind: "reps",
  id: "glute_bridge",
  view: "side",
  setup: LOW_LAPTOP + "Lie on your back, side on to the camera, with your knees bent.",
  howTo:
    "Push through your heels and lift your hips until your body is straight from shoulders to knees, then lower.",
  isStart: (m) => m.lean >= 60 && m.near.hip <= 145,
  isInPosition: (m) => m.lean >= 45,
  counters: "one",
  progress: (m) => [progressBetween(m.near.hip, 140, 165)],
  halfReps: [{ code: "hips_higher", text: "Lift your hips higher.", parts: ["trunk"] }],
  mistakes: [
    {
      code: "feet_closer",
      text: "Move your {side} foot closer to your hips.",
      parts: ["leg"],
      side: "each",
      when: "peak",
      isWrong: (m, side) => m[side].knee > 110,
    },
  ],
};
