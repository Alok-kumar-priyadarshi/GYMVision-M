import { progressBetween } from "../repCounter";
import { otherSide } from "../types";
import { LOW_LAPTOP, type RepExercise } from "./exercise";

export const deadBug: RepExercise = {
  kind: "reps",
  id: "dead_bug",
  view: "side",
  setup:
    LOW_LAPTOP +
    "Lie on your back, side on to the camera, with your arms up and your knees above your hips.",
  howTo:
    "Lower one arm and the opposite leg towards the floor, bring them back, then change sides.",
  needsArms: true,
  needsFarSide: true,
  isStart: (m) => m.lean >= 50 && m.near.hip <= 120 && m.near.shoulder <= 120,
  isInPosition: (m) => m.lean >= 45,
  counters: "eachSide",
  progress: (m, side) => [
    progressBetween(m[side].shoulder, 110, 150),
    progressBetween(m[otherSide(side)].hip, 110, 150),
  ],
  halfReps: [
    {
      code: "lower_arm",
      text: "Lower your {side} arm closer to the floor.",
      parts: ["arm"],
      side: "working",
    },
    {
      code: "lower_leg",
      text: "Lower your {side} leg closer to the floor.",
      parts: ["leg"],
      side: "other",
    },
  ],
  mistakes: [
    {
      code: "opposite_limbs",
      text: "Use your opposite arm and leg.",
      parts: ["arm", "leg"],
      side: "each",
      isWrong: (m, side) => m[side].shoulder >= 150 && m[side].hip >= 150,
    },
  ],
};
