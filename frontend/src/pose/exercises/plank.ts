import { LOW_LAPTOP, type HoldExercise } from "./exercise";

export const plank: HoldExercise = {
  kind: "hold",
  id: "plank",
  view: "side",
  setup: LOW_LAPTOP + "Rest on your forearms and toes, side on to the camera.",
  howTo: "Keep your body in a straight line from your shoulders to your ankles, and hold.",
  needsArms: true,
  isStart: (m) => m.lean >= 55,
  isInPosition: (m) => m.lean >= 55,
  mistakes: [
    {
      code: "hips_up",
      text: "Lift your hips. They are too low.",
      parts: ["trunk"],
      isWrong: (m) => m.near.hipOffset < -0.1,
    },
    {
      code: "hips_down",
      text: "Lower your hips. They are too high.",
      parts: ["trunk"],
      isWrong: (m) => m.near.hipOffset > 0.12,
    },
    {
      code: "elbows_under",
      text: "Move your {side} elbow under your shoulder.",
      parts: ["arm"],
      side: "each",
      isWrong: (m, side) => m[side].elbowFromShoulder > 0.25,
    },
    {
      code: "straighten_legs",
      text: "Straighten your {side} knee.",
      parts: ["leg"],
      side: "each",
      isWrong: (m, side) => m[side].knee < 155,
    },
  ],
};
