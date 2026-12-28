import { describe, expect, it } from "vitest";

import { angleAt, heightAboveLine, leanFromVertical, riseFromFloor } from "./angles";

const at = (x: number, y: number) => ({ x, y });

describe("angles", () => {
  it("measures the angle of a joint", () => {
    expect(angleAt(at(0, 0), at(0, 10), at(0, 20))).toBeCloseTo(180);
    expect(angleAt(at(0, 0), at(0, 10), at(10, 10))).toBeCloseTo(90);
    expect(angleAt(at(-10, 0), at(0, 0), at(-10, 1))).toBeCloseTo(5.71, 1);
  });

  it("measures how far a body part leans or rises", () => {
    expect(leanFromVertical(at(0, 10), at(0, 0))).toBeCloseTo(0);
    expect(leanFromVertical(at(0, 10), at(-10, 10))).toBeCloseTo(90);
    expect(riseFromFloor(at(0, 10), at(10, 0))).toBeCloseTo(45);
    expect(riseFromFloor(at(0, 0), at(-10, 10))).toBeCloseTo(-45);
  });

  it("measures the height above a line, in both directions", () => {
    expect(heightAboveLine(at(5, -3), at(0, 0), at(10, 0))).toBeCloseTo(3);
    expect(heightAboveLine(at(5, -3), at(10, 0), at(0, 0))).toBeCloseTo(3);
    expect(heightAboveLine(at(5, 3), at(0, 0), at(10, 0))).toBeCloseTo(-3);
  });
});
