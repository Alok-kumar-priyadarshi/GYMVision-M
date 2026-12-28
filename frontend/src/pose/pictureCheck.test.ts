import { expect, it } from "vitest";

import { EXERCISES } from "./exercises";
import { findPictureProblem, type Picture } from "./pictureCheck";
import { front, HEIGHT, side, toPose, WIDTH } from "./figure/body";
import type { Pose } from "./types";

const squat = EXERCISES.get("squat")!;
const jack = EXERCISES.get("jumping_jack")!;
const fromSide = toPose(side(0, [178, 178], [180, 180]));
const fromFront = toPose(front(0, [170, 170], [180, 180]));

const picture = (poses: Pose[], brightness = 150): Picture => ({
  poses,
  brightness,
  width: WIDTH,
  height: HEIGHT,
});
const moved = (pose: Pose, dx: number, dy = 0): Pose =>
  pose.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy }));
const hide = (pose: Pose, index: number): Pose =>
  pose.map((p, i) => (i === index ? { ...p, visibility: 0.1 } : p));

it.each([
  ["a good side view", squat, picture([fromSide]), undefined],
  ["a good front view", jack, picture([fromFront]), undefined],
  ["nobody in the picture", squat, picture([]), "step_back"],
  ["a dark room", squat, picture([], 20), "low_light"],
  ["feet outside the picture", squat, picture([moved(fromSide, 0, 200)]), "step_back"],
  ["front view instead of side view", squat, picture([fromFront]), "turn_sideways"],
  ["side view instead of front view", jack, picture([fromSide]), "face_camera"],
  ["a hidden arm", jack, picture([hide(fromFront, 15)]), "arm_hidden"],
  ["a hidden leg", jack, picture([hide(fromFront, 26)]), "leg_hidden"],
  ["an arm that is not needed", squat, picture([hide(fromSide, 15)]), undefined],
  ["another person close by", jack, picture([fromFront, moved(fromFront, 100)]), "second_person"],
  ["another person far away", squat, picture([fromSide, moved(fromSide, 400)]), undefined],
  ["the same person found twice", squat, picture([fromSide, moved(fromSide, 5)]), undefined],
] as const)("%s", (_name, exercise, input, code) => {
  expect(findPictureProblem(input, exercise)?.code).toBe(code);
});
