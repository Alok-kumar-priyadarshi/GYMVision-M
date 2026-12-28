import { progressBetween } from "../repCounter";
import { otherSide } from "../types";
import { LOW_LAPTOP, type RepExercise } from "./exercise";

export const bicycleCrunch: RepExercise = {
  kind: "reps",
  id: "bicycle_crunch",
  view: "side",
  setup: LOW_LAPTOP + "Lie on your back, side on to the camera, with your legs lifted.",
  howTo:
    "Bring one elbow towards the opposite knee while you straighten the other leg, then change sides.",
  needsArms: true,
  needsFarSide: true,
  isStart: (m) => m.lean >= 50,
  counters: "eachSide",
  progress: (m, side) => [
    progressBetween(m[side].hip, 120, 70),
    progressBetween(m[otherSide(side)].knee, 100, 145),
  ],
  halfReps: [
    {
      code: "knee_in",
      text: "Move your {side} leg towards your hip.",
      parts: ["leg"],
      side: "working",
    },
    {
      code: "extend_leg",
      text: "Straighten your {side} leg further.",
      parts: ["leg"],
      side: "other",
    },
  ],
  mistakes: [
    {
      code: "elbow_to_knee",
      text: "Bring your {side} elbow closer to the opposite knee.",
      parts: ["arm"],
      side: "other",
      when: "peak",
      isWrong: (m, side) => m[side].elbowKnee > 0.6,
    },
    {
      code: "shoulders_up",
      text: "Keep your shoulders off the floor.",
      parts: ["trunk"],
      isWrong: (m) => m.trunkRise < 2,
    },
  ],
};
