/** Measures how long a position was held correctly. */
export class HoldTimer {
  private correctMs = 0;
  private totalMs = 0;

  update(isCorrect: boolean, elapsedMs: number): void {
    // The time starts when the position is correct for the first time.
    if (!isCorrect && this.correctMs === 0) return;
    this.totalMs += elapsedMs;
    if (isCorrect) this.correctMs += elapsedMs;
  }

  get seconds(): number {
    return this.correctMs / 1000;
  }

  /** The part of the time with correct posture, from 0 to 100. */
  get score(): number {
    return this.totalMs === 0 ? 0 : Math.round((100 * this.correctMs) / this.totalMs);
  }
}
