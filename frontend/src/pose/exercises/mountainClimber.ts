import { progressBetween } from "../repCounter";
import { FAST_REP_MS, LOW_LAPTOP, type RepExercise } from "./exercise";

export const mountainClimber: RepExercise = {
  kind: "reps",
  id: "mountain_climber",
  view: "side",
  setup: LOW_LAPTOP + "Get into a high plank, side on to the camera.",
  howTo: "Drive one knee towards your chest, then switch legs quickly.",
  needsArms: true,
  needsFarSide: true,
  isStart: (m) => m.lean >= 50 && m.near.elbow >= 140,
  isInPosition: (m) => m.lean >= 45,
  counters: "eachSide",
  minRepMs: FAST_REP_MS,
  progress: (m, side) => [progressBetween(m[side].hip, 140, 80)],
  halfReps: [
    {
      code: "knee_in",
      text: "Bring your {side} knee closer to your chest.",
      parts: ["leg"],
      side: "working",
    },
  ],
  mistakes: [
    {
      code: "hips_down",
      text: "Lower your hips. They are too high.",
      parts: ["trunk"],
      isWrong: (m) => m[m.left.hip > m.right.hip ? "left" : "right"].hipOffset > 0.25,
    },
    {
      code: "hips_up",
      text: "Lift your hips. They are too low.",
      parts: ["trunk"],
      isWrong: (m) => m[m.left.hip > m.right.hip ? "left" : "right"].hipOffset < -0.12,
    },
  ],
};
