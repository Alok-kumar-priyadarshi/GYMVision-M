import type { Exercise } from "../exercises/exercise";
import { SetTracker, type TrackerView } from "../setTracker";
import { between, HEIGHT, toPose, WIDTH, type Body } from "./body";

/** Plays a movement to the tracker, as if it came from the camera. */
export class Player {
  readonly tracker: SetTracker;
  readonly seenCodes = new Set<string>();
  time = 0;
  view: TrackerView | null = null;
  private body: Body;

  constructor(
    exercise: Exercise,
    start: Body,
    target = 100,
    private readonly frameMs = 33,
  ) {
    this.tracker = new SetTracker(exercise, target);
    this.body = start;
    this.hold(2300);
    this.tracker.begin();
  }

  hold(ms: number, brightness = 150): void {
    for (let passed = 0; passed < ms; passed += this.frameMs) {
      this.time += this.frameMs;
      this.view = this.tracker.update({
        poses: [toPose(this.body)],
        brightness,
        width: WIDTH,
        height: HEIGHT,
        time: this.time,
      });
      this.view.mistakes.forEach((m) => this.seenCodes.add(m.code));
    }
  }

  moveTo(target: Body, ms = 500): void {
    const from = this.body;
    const frames = Math.round(ms / this.frameMs);
    for (let i = 1; i <= frames; i++) {
      this.body = between(from, target, i / frames);
      this.hold(this.frameMs);
    }
  }
}
