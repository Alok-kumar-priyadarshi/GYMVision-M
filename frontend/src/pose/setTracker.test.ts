import { describe, expect, it } from "vitest";

import { EXERCISES } from "./exercises";
import { SetTracker } from "./setTracker";
import { HEIGHT, WIDTH, type Body } from "./figure/body";
import { MOVEMENTS } from "./figure/movements";
import { Player } from "./figure/player";

const start = (id: string, target?: number) =>
  new Player(EXERCISES.get(id)!, MOVEMENTS[id].start, target);

function doRep(player: Player, id: string, body: Body = MOVEMENTS[id].rep[0]) {
  player.moveTo(body);
  player.moveTo(MOVEMENTS[id].start);
  player.hold(200);
}

describe("SetTracker", () => {
  it("waits for the start position before it counts", () => {
    const tracker = new SetTracker(EXERCISES.get("squat")!, 5);
    const empty = { poses: [], brightness: 150, width: WIDTH, height: HEIGHT };
    tracker.update({ ...empty, time: 0 });
    const view = tracker.update({ ...empty, time: 600 });
    expect(view.phase).toBe("setup");
    expect(view.problem?.code).toBe("step_back");
  });

  it("finishes when the target is reached", () => {
    const player = start("squat", 2);
    doRep(player, "squat");
    expect(player.view).toMatchObject({ phase: "active", count: 1 });
    doRep(player, "squat");
    expect(player.view).toMatchObject({ phase: "finished", count: 2 });
  });

  it("finishes after 20 seconds without a rep", () => {
    const player = start("squat");
    player.hold(19_000);
    expect(player.view?.phase).toBe("active");
    player.hold(2000);
    expect(player.view?.phase).toBe("finished");
  });

  it("counts a rep with a mistake, but lowers the score", () => {
    const player = start("squat");
    doRep(player, "squat");
    player.moveTo(MOVEMENTS.squat.mistakes.chest_up);
    player.hold(500);
    player.moveTo(MOVEMENTS.squat.start);
    player.hold(200);
    expect(player.tracker.result).toEqual({
      completed: 2,
      halfReps: 0,
      formScore: 50,
      corrections: ["chest_up"],
    });
  });

  it("does not count when the user only stands up during push-ups", () => {
    const player = start("push_up");
    player.moveTo(MOVEMENTS.squat.start);
    player.hold(1500);
    expect(player.view?.problem?.code).toBe("start_position");
    expect(player.tracker.result.completed).toBe(0);
  });

  it("does not time a plank while the user is standing", () => {
    const player = start("plank");
    player.hold(2000);
    const before = player.tracker.result.completed;
    player.moveTo(MOVEMENTS.squat.start, 100);
    player.hold(3000);
    expect(player.tracker.result.completed).toBeLessThanOrEqual(before + 1);
  });

  it("stops the timer during a mistake and lowers the score", () => {
    const player = start("plank");
    player.hold(3000);
    player.moveTo(MOVEMENTS.plank.mistakes.hips_up, 100);
    player.hold(3000);
    const { completed, formScore, corrections } = player.tracker.result;
    expect(completed).toBe(3);
    expect(formScore).toBeGreaterThan(45);
    expect(formScore).toBeLessThan(65);
    expect(corrections).toContain("hips_up");
  });

  it("asks once to change sides in the side plank", () => {
    const player = start("side_plank", 4);
    let asked = 0;
    for (let i = 0; i < 100 && player.view?.phase !== "finished"; i++) {
      player.hold(33);
      if (player.view?.changeSides) asked += 1;
    }
    expect(asked).toBe(1);
  });
});
