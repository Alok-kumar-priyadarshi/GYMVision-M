import { progressBetween } from "../repCounter";
import { FAST_REP_MS, isStanding, type RepExercise } from "./exercise";

export const highKnees: RepExercise = {
  kind: "reps",
  id: "high_knees",
  view: "front",
  setup: "Face the camera and stand tall with your feet hip width apart.",
  howTo: "Run on the spot, lifting each knee up to hip height.",
  isStart: isStanding,
  counters: "eachSide",
  minRepMs: FAST_REP_MS,
  progress: (m, side) => [progressBetween(m[side].kneeHeight, -0.8, -0.2)],
  halfReps: [
    {
      code: "knee_higher",
      text: "Lift your {side} knee up to hip height.",
      parts: ["leg"],
      side: "working",
    },
  ],
  mistakes: [
    {
      code: "stay_upright",
      text: "Stand upright. Don't lean to the {side}.",
      parts: ["trunk"],
      side: "each",
      isWrong: (m, side) => m.lean > 15 && m.leanSide === side,
    },
  ],
};
