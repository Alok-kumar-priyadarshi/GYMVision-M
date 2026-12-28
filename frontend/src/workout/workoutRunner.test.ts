import { describe, expect, it, vi } from "vitest";

import { EXERCISES } from "../pose/exercises";
import { between, HEIGHT, toPose, WIDTH, type Body } from "../pose/figure/body";
import { MOVEMENTS } from "../pose/figure/movements";
import type { TrackerView } from "../pose/setTracker";
import { Voice } from "../speech/voice";
import { WorkoutRunner, type WorkoutSet, type WorkoutState } from "./workoutRunner";

const FRAME_MS = 33;
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

const set = (id: string, setNumber: number, target: number): WorkoutSet => ({
  exercise: EXERCISES.get(id)!,
  setNumber,
  target,
  restSeconds: 5,
});

/** A workout with a stick figure instead of a camera, and without sound. */
class TestWorkout {
  readonly states: WorkoutState[] = [];
  readonly spoken: string[] = [];
  readonly runner: WorkoutRunner;
  view: TrackerView | null = null;
  private time = 0;
  private body: Body = MOVEMENTS.squat.start;

  constructor(sets: WorkoutSet[], isSpeechDown = false) {
    const voice = new Voice({
      load: (text) =>
        isSpeechDown ? Promise.reject(new Error()) : Promise.resolve(new Blob([text])),
      play: async (audio) => void this.spoken.push(await audio.text()),
    });
    this.runner = new WorkoutRunner(sets, voice, (state) => this.states.push(state));
  }

  get state(): WorkoutState {
    return this.states.at(-1)!;
  }

  play(ms: number): void {
    for (let passed = 0; passed < ms; passed += FRAME_MS) {
      this.time += FRAME_MS;
      const picture = { poses: [toPose(this.body)], brightness: 150, width: WIDTH, height: HEIGHT };
      this.view = this.runner.update(picture, this.time);
    }
  }

  async playUntil(stage: WorkoutState["stage"]): Promise<void> {
    for (let i = 0; i < 600 && this.state?.stage !== stage; i++) {
      this.play(100);
      await tick();
    }
    expect(this.state.stage).toBe(stage);
  }

  squat(): void {
    const { start, rep } = MOVEMENTS.squat;
    for (const [from, to] of [
      [start, rep[0]],
      [rep[0], start],
    ]) {
      for (let i = 1; i <= 12; i++) {
        this.body = between(from, to, i / 12);
        this.play(FRAME_MS);
      }
      this.play(200);
    }
  }
}

describe("WorkoutRunner", () => {
  it("leads through two sets with a rest", async () => {
    const workout = new TestWorkout([set("squat", 1, 2), set("squat", 2, 1)]);
    await workout.playUntil("active");
    expect(workout.states.map((s) => s.stage)).toEqual(
      expect.arrayContaining(["explain", "setup", "countdown", "active"]),
    );
    workout.squat();
    expect(workout.state.count).toBe(1);
    workout.squat();
    expect(workout.state.stage).toBe("rest");
    await workout.playUntil("active");
    expect(workout.state.setIndex).toBe(1);
    workout.squat();
    expect(workout.runner.isFinished).toBe(true);
    expect(workout.runner.results).toEqual([
      expect.objectContaining({
        exercise_id: "squat",
        set_number: 1,
        completed: 2,
        form_score: 100,
      }),
      expect.objectContaining({ exercise_id: "squat", set_number: 2, completed: 1 }),
    ]);
    await tick();
    expect(workout.spoken[0]).toBe("If you feel pain or dizziness, stop right away.");
    expect(workout.spoken).toContain("Three, two, one, go!");
    expect(workout.spoken.at(-1)).toBe("Workout complete. Well done!");
  });

  it("works without the Speech service", async () => {
    const workout = new TestWorkout([set("squat", 1, 1)], true);
    await workout.playUntil("active");
    workout.squat();
    expect(workout.runner.isFinished).toBe(true);
    expect(workout.spoken).toEqual([]);
  });

  it("does not count while it is paused", async () => {
    const workout = new TestWorkout([set("squat", 1, 3)]);
    await workout.playUntil("active");
    workout.squat();
    workout.runner.togglePause();
    workout.squat();
    expect(workout.state).toMatchObject({ isPaused: true, count: 1 });
    workout.runner.togglePause();
    workout.squat();
    expect(workout.state).toMatchObject({ isPaused: false, count: 2 });
  });

  it("shows the body in every stage", async () => {
    const workout = new TestWorkout([set("squat", 1, 1), set("squat", 2, 1)]);
    for (const stage of ["explain", "countdown", "active", "rest"] as const) {
      await workout.playUntil(stage);
      expect(workout.view?.pose, stage).not.toBeNull();
      if (stage === "active") workout.squat();
    }
    workout.runner.togglePause();
    workout.play(100);
    expect(workout.view?.pose).not.toBeNull();
  });

  it("keeps the current set when the user stops early", async () => {
    const workout = new TestWorkout([set("squat", 1, 10)]);
    await workout.playUntil("active");
    workout.squat();
    workout.runner.stop();
    expect(workout.runner.results).toEqual([expect.objectContaining({ completed: 1, target: 10 })]);
  });

  it("changes the page only when there is something new", async () => {
    const onChange = vi.fn();
    const voice = new Voice({
      load: () => Promise.reject(new Error()),
      play: () => Promise.resolve(),
    });
    const runner = new WorkoutRunner([set("squat", 1, 1)], voice, onChange);
    const nobody = { poses: [], brightness: 150, width: WIDTH, height: HEIGHT };
    await tick();
    for (let time = 0; time < 1000; time += FRAME_MS) runner.update(nobody, time);
    expect(onChange.mock.calls.length).toBeLessThan(5);
  });
});
