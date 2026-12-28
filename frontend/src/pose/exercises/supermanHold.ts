import { LOW_LAPTOP, type HoldExercise } from "./exercise";

export const supermanHold: HoldExercise = {
  kind: "hold",
  id: "superman_hold",
  view: "side",
  setup: LOW_LAPTOP + "Lie on your front, side on to the camera, with your arms stretched forward.",
  howTo: "Lift your arms, chest and legs off the floor, and hold.",
  needsArms: true,
  isStart: (m) => m.lean >= 75,
  isInPosition: (m) => m.lean >= 55,
  mistakes: [
    {
      code: "raise_arm",
      text: "Lift your {side} arm higher.",
      parts: ["arm"],
      side: "each",
      isWrong: (m, side) => m[side].wristLift < 0.1,
    },
    {
      code: "raise_leg",
      text: "Lift your {side} leg higher.",
      parts: ["leg"],
      side: "each",
      isWrong: (m, side) => m[side].ankleLift < 0.1,
    },
    {
      code: "raise_chest",
      text: "Lift your chest off the floor.",
      parts: ["trunk"],
      isWrong: (m) => m.near.shoulderLift < 0.08,
    },
    {
      code: "straighten_leg",
      text: "Straighten your {side} knee.",
      parts: ["leg"],
      side: "each",
      isWrong: (m, side) => m[side].knee < 150,
    },
  ],
};
