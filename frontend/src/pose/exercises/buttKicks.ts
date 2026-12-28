import { progressBetween } from "../repCounter";
import { FAST_REP_MS, isStanding, type RepExercise } from "./exercise";

export const buttKicks: RepExercise = {
  kind: "reps",
  id: "butt_kicks",
  view: "side",
  setup: "Stand sideways to the camera with your feet hip width apart.",
  howTo: "Jog on the spot, kicking each heel up towards your hips.",
  needsFarSide: true,
  isStart: isStanding,
  counters: "eachSide",
  minRepMs: FAST_REP_MS,
  progress: (m, side) => [progressBetween(m[side].knee, 140, 70)],
  halfReps: [
    {
      code: "heel_higher",
      text: "Kick your {side} heel closer to your hips.",
      parts: ["leg"],
      side: "working",
    },
  ],
  mistakes: [
    {
      code: "knee_down",
      text: "Keep your {side} knee pointing down.",
      parts: ["leg"],
      side: "working",
      isWrong: (m, side) => m[side].hip < 145,
    },
    {
      code: "stay_upright",
      text: "Stand tall. You are leaning too far forward.",
      parts: ["trunk"],
      isWrong: (m) => m.lean > 20,
    },
  ],
};
