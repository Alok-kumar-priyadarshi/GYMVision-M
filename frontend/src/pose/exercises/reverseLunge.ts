import { progressBetween } from "../repCounter";
import { isStanding, type RepExercise } from "./exercise";

export const reverseLunge: RepExercise = {
  kind: "reps",
  id: "reverse_lunge",
  view: "side",
  setup: "Stand sideways to the camera with your feet together.",
  howTo: "Step backwards, lower your back knee towards the floor, then return to standing.",
  needsFarSide: true,
  isStart: isStanding,
  counters: "one",
  workingSide: (m) => m.frontLeg,
  progress: (m) => [
    progressBetween(m.left.knee, 160, 110),
    progressBetween(m.right.knee, 160, 110),
  ],
  halfReps: [
    {
      code: "go_lower",
      text: "Go lower. Bring your back knee closer to the floor.",
      parts: ["leg"],
    },
    {
      code: "go_lower",
      text: "Go lower. Bring your back knee closer to the floor.",
      parts: ["leg"],
    },
  ],
  mistakes: [
    {
      code: "knee_back",
      text: "Move your {side} knee back, so it stays above your ankle.",
      parts: ["leg"],
      side: "working",
      isWrong: (m, side) => m[side].kneeBeforeToe > 0.1,
    },
    {
      code: "longer_step",
      text: "Step your {side} foot further back.",
      parts: ["leg"],
      when: "peak",
      side: "other",
      isWrong: (m) => m.stepLength < 0.7,
    },
    {
      code: "torso_upright",
      text: "Lift your chest and keep your upper body upright.",
      parts: ["trunk"],
      isWrong: (m) => m.lean > 25,
    },
  ],
};
