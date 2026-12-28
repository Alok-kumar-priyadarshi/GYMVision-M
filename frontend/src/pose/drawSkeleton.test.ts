import { expect, test } from "vitest";

import { drawSkeleton } from "./drawSkeleton";
import type { Cue, Pose } from "./types";

const GREEN = "#22C55E";
const RED = "#EF4444";
const POSE: Pose = Array.from({ length: 33 }, (_, i) => ({ x: i, y: i, visibility: 1 }));
const BEND_ARM: Cue = { code: "bend", text: "Bend your left arm.", parts: ["arm"], side: "left" };

/** Returns the colour of every line. */
function draw(mistakes: Cue[], hasProblem: boolean): string[] {
  const colours: string[] = [];
  const canvas = {
    canvas: { width: 1280, height: 720 },
    strokeStyle: "",
    clearRect: () => undefined,
    beginPath: () => undefined,
    moveTo: () => undefined,
    lineTo: () => undefined,
    stroke: () => colours.push(canvas.strokeStyle),
  };
  drawSkeleton(canvas as unknown as CanvasRenderingContext2D, POSE, mistakes, hasProblem);
  return colours;
}

test("a correct body is green", () => {
  expect(new Set(draw([], false))).toEqual(new Set([GREEN]));
});

test("only the wrong body part is red", () => {
  const colours = draw([BEND_ARM], false);
  expect(colours.filter((c) => c === RED)).toHaveLength(2);
  expect(colours.filter((c) => c === GREEN)).toHaveLength(12);
});

test("everything is red if the user cannot be checked", () => {
  expect(new Set(draw([], true))).toEqual(new Set([RED]));
});
