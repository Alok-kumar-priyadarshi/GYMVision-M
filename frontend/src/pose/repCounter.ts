/** 0 at the rest limit and 1 at the peak limit. Works in both directions. */
export const progressBetween = (value: number, rest: number, peak: number): number =>
  (value - rest) / (peak - rest);

export type RepEvent =
  | { type: "rep" }
  /** `missing` is the number of the first measurement that did not reach its peak. */
  | { type: "halfRep"; missing: number }
  | { type: "notBack" };

const FRAMES_TO_CONFIRM = 2;
const HALF_WAY = 0.5;

const limit = (value: number) => Math.min(Math.max(value, 0), 1);
/** How much of the whole movement is done, from 0 to 1. */
const average = (values: number[]) =>
  values.reduce((sum, value) => sum + limit(value), 0) / values.length;

/**
 * Counts reps as a state machine: rest, moving, peak, rest.
 * It gets one progress value for each measurement of the exercise.
 */
export class RepCounter {
  private state: "rest" | "moving" | "peak" = "rest";
  private startedAt = 0;
  private highest: number[] = [];
  private previous: number[] = [];
  private lowestSincePeak = 1;
  private framesAtRest = 0;
  private framesAtPeak = 0;
  private isFirstFrame = true;
  /** True if the user was already moving at the beginning. Then we wait for a rest. */
  private isLate = false;

  constructor(private readonly minRepMs: number) {}

  get isMoving(): boolean {
    return this.state !== "rest";
  }

  get isAtPeak(): boolean {
    return this.framesAtPeak >= FRAMES_TO_CONFIRM;
  }

  update(progress: number[], time: number): RepEvent | null {
    this.framesAtRest = progress.every((p) => p <= 0) ? this.framesAtRest + 1 : 0;
    this.framesAtPeak = progress.every((p) => p >= 1) ? this.framesAtPeak + 1 : 0;
    const atRest = this.framesAtRest >= FRAMES_TO_CONFIRM;
    // The part that two frames in a row agree on, so that one bad frame does not matter.
    const confirmed = progress.map((p, i) => Math.min(p, this.previous[i] ?? p));
    this.previous = progress;
    if (this.isFirstFrame) this.isLate = average(progress) >= HALF_WAY;
    this.isFirstFrame = false;
    if (atRest) this.isLate = false;
    if (this.isLate) return null;

    if (this.state === "rest") {
      if (this.framesAtRest > 0) return null;
      this.state = "moving";
      this.startedAt = time;
      this.highest = confirmed;
    }

    if (this.state === "moving") {
      this.highest = this.highest.map((h, i) => Math.max(h, confirmed[i]));
      if (this.isAtPeak) {
        this.state = "peak";
        this.lowestSincePeak = 1;
      } else if (atRest) {
        this.state = "rest";
        if (average(this.highest) < HALF_WAY) return null;
        const missing = this.highest.findIndex((h) => h < 1);
        return { type: "halfRep", missing: Math.max(missing, 0) };
      }
      return null;
    }

    if (atRest) {
      this.state = "rest";
      // Faster than a person can move, so it was a tracking error.
      return time - this.startedAt >= this.minRepMs ? { type: "rep" } : null;
    }
    this.lowestSincePeak = Math.min(this.lowestSincePeak, average(progress));
    if (this.isAtPeak && this.lowestSincePeak < HALF_WAY) {
      this.lowestSincePeak = 1;
      return { type: "notBack" };
    }
    return null;
  }

  /** Forgets a rep that was interrupted. */
  cancelRep(): void {
    this.state = "rest";
    this.isFirstFrame = true;
    this.isLate = false;
    this.framesAtRest = 0;
    this.framesAtPeak = 0;
  }
}

const REST_AFTER_FAILED_PHASES_MS = 700;
/** Long enough to see how the user lands before the rep is judged. */
const LANDING_MS = 400;

/** For exercises with several steps in a fixed order, such as the burpee. */
export class PhaseCounter {
  private done = 0;
  private frames = 0;
  private restSince: number | null = null;
  private landedAt: number | null = null;

  constructor(private readonly phaseCount: number) {}

  get isMoving(): boolean {
    return this.done > 0;
  }

  /** `reached[i]` tells whether phase i is happening now. */
  update(reached: boolean[], atRest: boolean, time: number): RepEvent | null {
    if (this.done < this.phaseCount && reached[this.done]) {
      this.frames += 1;
      if (this.frames >= FRAMES_TO_CONFIRM) {
        this.done += 1;
        this.frames = 0;
      }
    } else {
      this.frames = 0;
    }

    // The last phase is a jump. The rep ends when the user has landed.
    if (this.done === this.phaseCount) {
      if (reached[this.phaseCount - 1]) {
        this.landedAt = null;
        return null;
      }
      this.landedAt ??= time;
      if (time - this.landedAt < LANDING_MS) return null;
      this.cancelRep();
      return { type: "rep" };
    }

    // The user also passes the rest position on the way up to the jump,
    // so it is a failed rep only if they stay there.
    if (!atRest || this.done === 0) {
      this.restSince = null;
      return null;
    }
    this.restSince ??= time;
    if (time - this.restSince < REST_AFTER_FAILED_PHASES_MS) return null;
    const missing = this.done;
    this.cancelRep();
    return { type: "halfRep", missing };
  }

  cancelRep(): void {
    this.done = 0;
    this.frames = 0;
    this.restSince = null;
    this.landedAt = null;
  }
}
