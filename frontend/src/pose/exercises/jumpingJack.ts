import { progressBetween } from "../repCounter";
import { FAST_REP_MS, isStanding, type RepExercise } from "./exercise";

export const jumpingJack: RepExercise = {
  kind: "reps",
  id: "jumping_jack",
  view: "front",
  setup: "Face the camera with your feet together and your arms by your sides.",
  howTo: "Jump your feet apart while you raise your arms overhead, then jump back.",
  needsArms: true,
  isStart: isStanding,
  counters: "one",
  minRepMs: FAST_REP_MS,
  progress: (m) => [
    progressBetween(m.left.shoulder, 40, 120),
    progressBetween(m.right.shoulder, 40, 120),
    progressBetween(m.ankleDistance, 1, 1.5),
  ],
  halfReps: [
    {
      code: "arms_higher",
      text: "Raise your {side} arm all the way above your head.",
      parts: ["arm"],
      side: "left",
    },
    {
      code: "arms_higher",
      text: "Raise your {side} arm all the way above your head.",
      parts: ["arm"],
      side: "right",
    },
    { code: "feet_wider", text: "Jump your feet wider apart.", parts: ["leg"] },
  ],
  mistakes: [],
};
