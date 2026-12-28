import { describe, expect, it } from "vitest";

import { between, type Body } from "../figure/body";
import { MOVEMENTS, repOf } from "../figure/movements";
import { Player } from "../figure/player";
import { EXERCISES } from "./index";

const exercises = [...EXERCISES.values()];
const moving = exercises.filter((e) => e.kind !== "hold");
const holds = exercises.filter((e) => e.kind === "hold");

function playReps(id: string, count: number, change = (_start: Body, body: Body) => body): Player {
  const exercise = EXERCISES.get(id)!;
  const movement = MOVEMENTS[id];
  const player = new Player(exercise, movement.start);
  expect(player.view?.problem).toBeNull();
  for (let i = 0; i < count; i++) {
    for (const body of repOf(movement, i)) {
      const isJump = body.jump > 0;
      player.moveTo(change(movement.start, body), isJump ? 130 : 400);
      player.hold(isJump ? 130 : 200);
    }
    player.moveTo(movement.start, 400);
    player.hold(300);
  }
  if (movement.finish) player.moveTo(change(movement.start, movement.finish), 400);
  player.hold(600);
  return player;
}

it("has 30 exercises", () => {
  expect(exercises).toHaveLength(30);
});

describe.each(moving.map((e) => e.id))("%s", (id) => {
  it("counts 4 good reps without a mistake", () => {
    const { result } = playReps(id, 4).tracker;
    expect(result).toEqual({ completed: 4, halfReps: 0, formScore: 100, corrections: [] });
  });

  it("does not count half reps", () => {
    const half = MOVEMENTS[id].half ?? 0.7;
    const { result } = playReps(id, 2, (start, body) => between(start, body, half)).tracker;
    if (EXERCISES.get(id)!.kind === "phases") return expect(result.completed).toBe(0);
    expect(result).toMatchObject({ completed: 0, halfReps: 2, formScore: 0 });
    expect(result.corrections).not.toEqual([]);
  });

  it("ignores small movements", () => {
    const { result } = playReps(id, 2, (start, body) => between(start, body, 0.1)).tracker;
    expect(result).toMatchObject({ completed: 0, halfReps: 0 });
  });
});

describe.each(holds.map((e) => e.id))("%s", (id) => {
  it("times a correct hold", () => {
    const player = new Player(EXERCISES.get(id)!, MOVEMENTS[id].start);
    player.moveTo(MOVEMENTS[id].rep[0]);
    player.hold(5000);
    expect(player.tracker.result.completed).toBeGreaterThanOrEqual(4);
    expect(player.tracker.result.completed).toBeLessThanOrEqual(5);
    expect(player.view?.mistakes).toEqual([]);
  });
});

const fast = ["jumping_jack", "high_knees", "butt_kicks", "mountain_climber"];

it.each(fast)("%s: counts fast reps at only 15 pictures per second", (id) => {
  const player = new Player(EXERCISES.get(id)!, MOVEMENTS[id].start, 100, 67);
  for (let i = 0; i < 10; i++) {
    player.moveTo(repOf(MOVEMENTS[id], i)[0], 270);
    player.hold(67);
    player.moveTo(MOVEMENTS[id].start, 270);
    player.hold(67);
  }
  player.hold(500);
  expect(player.tracker.result).toMatchObject({ completed: 10, halfReps: 0 });
});

const mistakes = exercises.flatMap((e) => e.mistakes.map((m) => [e.id, m.code] as const));

describe("posture mistakes", () => {
  it.each(mistakes)("%s: %s", (id, code) => {
    const movement = MOVEMENTS[id];
    const player = new Player(EXERCISES.get(id)!, movement.start);
    if (code === "soft_landing")
      movement.rep.slice(0, 3).forEach((body) => player.moveTo(body, 200));
    player.moveTo(movement.mistakes[code], 200);
    player.hold(1500);
    expect([...player.seenCodes]).toContain(code);
  });
});
