import { isStanding, type HoldExercise } from "./exercise";

export const wallSit: HoldExercise = {
  kind: "hold",
  id: "wall_sit",
  view: "side",
  setup: "Stand sideways to the camera with your back against a wall.",
  howTo: "Slide down the wall until your knees are bent at a right angle, and hold.",
  isStart: isStanding,
  isInPosition: (m) => m.lean <= 45 && m.near.knee < 150,
  mistakes: [
    {
      code: "go_lower",
      text: "Slide lower, until your hips are level with your knees.",
      parts: ["leg"],
      isWrong: (m) => m.near.knee > 110,
    },
    {
      code: "go_higher",
      text: "Slide up a little. Your hips are below your knees.",
      parts: ["leg"],
      isWrong: (m) => m.near.knee < 80,
    },
    {
      code: "back_on_wall",
      text: "Press your back against the wall.",
      parts: ["trunk"],
      isWrong: (m) => m.lean > 15,
    },
    {
      code: "feet_forward",
      text: "Move your feet a little further from the wall.",
      parts: ["leg"],
      isWrong: (m) => m.near.kneeBeforeAnkle > 0.15,
    },
  ],
};
