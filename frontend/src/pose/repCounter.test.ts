import { describe, expect, it } from "vitest";

import { PhaseCounter, progressBetween, RepCounter, type RepEvent } from "./repCounter";

/** Feeds one progress value every 100 ms and returns what the counter reported. */
function play(values: number[][], minRepMs = 300): RepEvent[] {
  const counter = new RepCounter(minRepMs);
  return values.flatMap((progress, i) => counter.update(progress, i * 100) ?? []);
}
const one = (...values: number[]) => values.map((v) => [v]);

describe("progressBetween", () => {
  it("is 0 at rest and 1 at the peak", () => {
    expect(progressBetween(160, 160, 100)).toBeCloseTo(0);
    expect(progressBetween(100, 160, 100)).toBe(1);
    expect(progressBetween(130, 160, 100)).toBe(0.5);
  });
});

describe("RepCounter", () => {
  it("counts rest, peak, rest", () => {
    expect(play(one(0, 0, 0.5, 1, 1, 0.5, 0, 0))).toEqual([{ type: "rep" }]);
  });

  it("reports a half rep when the user turns back before the peak", () => {
    expect(play(one(0, 0, 0.5, 0.8, 0.8, 0.5, 0, 0))).toEqual([{ type: "halfRep", missing: 0 }]);
  });

  it("does not judge a movement that began before the counter", () => {
    expect(play(one(0.8, 0.8, 0.4, 0, 0))).toEqual([]);
  });

  it("ignores very small movements", () => {
    expect(play(one(0, 0, 0.2, 0.3, 0.2, 0, 0))).toEqual([]);
  });

  it("ignores a single wrong frame", () => {
    expect(play(one(0, 0, 0, 1, 0, 0, 0))).toEqual([]);
  });

  it("ignores a rep that is faster than a person", () => {
    expect(play(one(0, 1, 1, 0, 0), 600)).toEqual([]);
  });

  it("notices when the user does not go all the way back", () => {
    expect(play(one(0, 0, 1, 1, 0.3, 0.3, 1, 1, 0, 0))).toEqual([
      { type: "notBack" },
      { type: "rep" },
    ]);
  });

  it("names the measurement that did not reach its peak", () => {
    const values = [
      [0, 0],
      [1, 0.4],
      [1, 0.4],
      [0, 0],
      [0, 0],
    ];
    expect(play(values)).toEqual([{ type: "halfRep", missing: 1 }]);
  });
});

describe("PhaseCounter", () => {
  const squat = [true, false];
  const jump = [false, true];
  const stand = [false, false];

  function playPhases(phases: boolean[][]): RepEvent[] {
    const counter = new PhaseCounter(2);
    return phases.flatMap((p, i) => counter.update(p, p === stand, i * 100) ?? []);
  }

  it("counts when all phases happen in order", () => {
    const landing = Array<boolean[]>(6).fill(stand);
    expect(playPhases([stand, squat, squat, jump, jump, ...landing])).toEqual([{ type: "rep" }]);
  });

  it("names the missing phase when the user stays at rest", () => {
    const standing = Array<boolean[]>(10).fill(stand);
    expect(playPhases([stand, squat, squat, ...standing])).toEqual([
      { type: "halfRep", missing: 1 },
    ]);
  });
});
