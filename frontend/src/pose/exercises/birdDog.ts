import { progressBetween } from "../repCounter";
import { otherSide } from "../types";
import { LOW_LAPTOP, type RepExercise } from "./exercise";

export const birdDog: RepExercise = {
  kind: "reps",
  id: "bird_dog",
  view: "side",
  setup: LOW_LAPTOP + "Get on your hands and knees, side on to the camera.",
  howTo:
    "Reach one arm forward and the opposite leg back until both are straight, then change sides.",
  needsArms: true,
  needsFarSide: true,
  isStart: (m) => m.lean >= 50 && m.near.hip <= 120 && m.near.shoulder <= 120,
  isInPosition: (m) => m.lean >= 45,
  counters: "eachSide",
  progress: (m, side) => [
    progressBetween(m[side].shoulder, 110, 150),
    progressBetween(m[otherSide(side)].hip, 110, 155),
  ],
  halfReps: [
    {
      code: "raise_arm",
      text: "Lift your {side} arm level with your shoulder.",
      parts: ["arm"],
      side: "working",
    },
    {
      code: "raise_leg",
      text: "Lift your {side} leg level with your hip.",
      parts: ["leg"],
      side: "other",
    },
  ],
  mistakes: [
    {
      code: "straighten_leg",
      text: "Straighten your {side} leg behind you.",
      parts: ["leg"],
      side: "other",
      when: "peak",
      isWrong: (m, side) => m[side].knee < 150,
    },
  ],
};
