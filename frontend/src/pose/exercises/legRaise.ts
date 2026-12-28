import { progressBetween } from "../repCounter";
import { LOW_LAPTOP, type RepExercise } from "./exercise";

export const legRaise: RepExercise = {
  kind: "reps",
  id: "leg_raise",
  view: "side",
  setup: LOW_LAPTOP + "Lie on your back, side on to the camera, with your legs straight.",
  howTo: "Lift both legs until they point up, then lower them slowly.",
  isStart: (m) => m.lean >= 70 && m.near.legRise <= 25,
  isInPosition: (m) => m.lean >= 50,
  counters: "one",
  progress: (m) => [progressBetween(m.near.legRise, 20, 70)],
  halfReps: [{ code: "lift_higher", text: "Lift your legs higher.", parts: ["leg"] }],
  mistakes: [
    {
      code: "straighten_leg",
      text: "Straighten your {side} knee.",
      parts: ["leg"],
      side: "each",
      isWrong: (m, side) => m[side].knee < 150,
    },
    {
      code: "legs_together",
      text: "Keep your legs together.",
      parts: ["leg"],
      isWrong: (m) => Math.abs(m.left.legRise - m.right.legRise) > 20,
    },
  ],
};
