import { progressBetween } from "../repCounter";
import { isStanding, type RepExercise } from "./exercise";

export const sideLegRaise: RepExercise = {
  kind: "reps",
  id: "side_leg_raise",
  view: "front",
  setup: "Face the camera and stand tall with your feet together.",
  howTo: "Lift one straight leg out to the side, then lower it slowly.",
  isStart: isStanding,
  counters: "eachSide",
  progress: (m, side) => [progressBetween(m[side].legOut, 10, 30)],
  halfReps: [
    { code: "lift_higher", text: "Lift your {side} leg higher.", parts: ["leg"], side: "working" },
  ],
  mistakes: [
    {
      code: "straighten_leg",
      text: "Straighten your {side} knee.",
      parts: ["leg"],
      side: "working",
      isWrong: (m, side) => m[side].knee < 155,
    },
    {
      code: "stay_upright",
      text: "Stand upright. Don't lean to the {side}.",
      parts: ["trunk"],
      side: "each",
      isWrong: (m, side) => m.lean > 15 && m.leanSide === side,
    },
  ],
};
