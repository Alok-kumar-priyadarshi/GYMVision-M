import { progressBetween } from "../repCounter";
import { isStanding, type RepExercise } from "./exercise";

export const calfRaise: RepExercise = {
  kind: "reps",
  id: "calf_raise",
  view: "side",
  setup:
    "Stand sideways to the camera with your feet hip width apart. Make sure your feet are visible.",
  howTo: "Rise up onto your toes, pause, then lower your heels slowly.",
  isStart: isStanding,
  counters: "one",
  progress: (m) => [progressBetween(m.near.heelLift, 0.1, 0.35)],
  halfReps: [{ code: "heels_higher", text: "Lift your heels higher.", parts: ["leg"] }],
  mistakes: [
    {
      code: "straight_knees",
      text: "Keep your {side} knee straight.",
      parts: ["leg"],
      side: "each",
      isWrong: (m, side) => m[side].knee < 160,
    },
  ],
};
