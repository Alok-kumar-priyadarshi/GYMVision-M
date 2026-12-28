import { progressBetween } from "../repCounter";
import { LOW_LAPTOP, type RepExercise } from "./exercise";

export const sitUp: RepExercise = {
  kind: "reps",
  id: "sit_up",
  view: "side",
  setup: LOW_LAPTOP + "Lie on your back, side on to the camera, with your knees bent.",
  howTo: "Lift your upper body all the way up towards your knees, then lower slowly.",
  isStart: (m) => m.lean >= 70,
  counters: "one",
  progress: (m) => [progressBetween(m.trunkRise, 15, 65)],
  halfReps: [
    { code: "come_higher", text: "Come all the way up towards your knees.", parts: ["trunk"] },
  ],
  mistakes: [
    {
      code: "feet_down",
      text: "Keep your {side} foot on the floor.",
      parts: ["leg"],
      side: "each",
      isWrong: (m, side) => m[side].ankleLift > 0.25,
    },
    {
      code: "bend_knees",
      text: "Bend your {side} knee.",
      parts: ["leg"],
      side: "each",
      isWrong: (m, side) => m[side].knee > 120,
    },
  ],
};
