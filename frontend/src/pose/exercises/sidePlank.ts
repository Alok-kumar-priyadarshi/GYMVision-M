import { LOW_LAPTOP, type HoldExercise } from "./exercise";

export const sidePlank: HoldExercise = {
  kind: "hold",
  id: "side_plank",
  view: "front",
  setup: LOW_LAPTOP + "Lie on your side, facing the camera, and rest on one forearm.",
  howTo: "Lift your hips until your body is in a straight line, and hold.",
  isStart: (m) => m.lean >= 50,
  isInPosition: (m) => m.lean >= 50,
  changeSides: true,
  mistakes: [
    {
      code: "hips_up",
      text: "Lift your hips higher.",
      parts: ["trunk"],
      isWrong: (m) => m[m.lowerShoulder].hipOffset < -0.12,
    },
    {
      code: "hips_down",
      text: "Lower your hips a little.",
      parts: ["trunk"],
      isWrong: (m) => m[m.lowerShoulder].hipOffset > 0.15,
    },
    {
      code: "elbow_under",
      text: "Move your {side} elbow under your shoulder.",
      parts: ["arm"],
      side: "each",
      isWrong: (m, side) => side === m.lowerShoulder && m[side].elbowFromShoulder > 0.25,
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
