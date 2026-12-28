import { toCue, type Exercise } from "./exercises/exercise";
import { HoldTimer } from "./holdTimer";
import { Measurer, measureStart, type Measurements } from "./measurements";
import { MistakeFinder, type MovementState } from "./mistakeFinder";
import { findPictureProblem, type Picture } from "./pictureCheck";
import { PhaseCounter, RepCounter, type RepEvent } from "./repCounter";
import { PersonPicker, Smoother } from "./smoother";
import { SIDES, type Cue, type Pose, type Side } from "./types";

const START_POSITION_MS = 2000;
const PAUSE_AFTER_MS = 1000;
const SETUP_HINT_AFTER_MS = 500;
const GIVE_UP_AFTER_MS = 20_000;
const SHOW_HALF_REP_MS = 1000;
/** After a longer gap, for example a hidden tab, the time is not counted. */
const LONGEST_FRAME_MS = 250;
const DEFAULT_MIN_REP_MS = 600;

const GET_IN_POSITION: Cue = {
  code: "start_position",
  text: "Get into the start position and hold it.",
  parts: [],
};
const NOT_BACK: Cue = {
  code: "not_back",
  text: "Go all the way back to the start position.",
  parts: ["arm", "leg", "trunk"],
};
export const CHANGE_SIDES = "Now change sides.";
export const TRACKER_SENTENCES = [GET_IN_POSITION.text, NOT_BACK.text];

export interface Frame extends Picture {
  /** Milliseconds. */
  time: number;
}

export interface SetResult {
  completed: number;
  halfReps: number;
  formScore: number;
  corrections: string[];
}

export interface TrackerView {
  /** setup: find the start position. ready: waits for begin(). */
  phase: "setup" | "ready" | "active" | "finished";
  pose: Pose | null;
  /** Why tracking is not possible now. Nothing is counted. */
  problem: Cue | null;
  /** What is wrong with the posture now. The first one is the most important. */
  mistakes: Cue[];
  /** Reps, or full seconds for a hold. */
  count: number;
  changeSides: boolean;
}

interface Counter {
  side: Side | null;
  machine: RepCounter | PhaseCounter;
  hasMistake: boolean;
  /** The working side at the highest point of the movement. */
  sideAtHighest: Side;
  highest: number;
}

/** Follows the user through one set of one exercise. */
export class SetTracker {
  private phase: TrackerView["phase"] = "setup";
  private readonly smoother = new Smoother();
  private readonly picker = new PersonPicker();
  private readonly mistakeFinder: MistakeFinder;
  private readonly timer = new HoldTimer();
  private readonly counters: Counter[];
  private measurer: Measurer | null = null;

  private startPoses: Pose[] = [];
  private startSince: number | null = null;
  private problemSince: number | null = null;
  private lastTime: number | null = null;
  private idleMs = 0;

  private completed = 0;
  private correct = 0;
  private halfReps = 0;
  private readonly corrections = new Set<string>();
  private flash: { cue: Cue; until: number } | null = null;
  private hasChangedSides = false;

  constructor(
    private readonly exercise: Exercise,
    private readonly target: number,
  ) {
    this.mistakeFinder = new MistakeFinder(exercise);
    this.counters = createCounters(exercise);
  }

  /** Starts counting. Call it after the countdown. */
  begin(): void {
    if (this.phase === "ready") this.phase = "active";
  }

  update(frame: Frame): TrackerView {
    const elapsed = this.lastTime === null ? 0 : frame.time - this.lastTime;
    this.lastTime = frame.time;
    const { poses, pose } = this.findUser(frame);
    const problem = findPictureProblem({ ...frame, poses }, this.exercise);

    if (this.phase === "setup") return this.setUp(pose, problem, frame.time);
    if (this.phase === "active" && this.measurer) {
      return this.track(
        this.measurer,
        pose,
        problem,
        frame.time,
        Math.min(elapsed, LONGEST_FRAME_MS),
      );
    }
    return this.view(pose, null, []);
  }

  /** Only follows the body and checks nothing, for example during the rest. */
  watch(frame: Frame): TrackerView {
    return this.view(this.findUser(frame).pose, null, []);
  }

  get result(): SetResult {
    const isHold = this.exercise.kind === "hold";
    const allReps = this.completed + this.halfReps;
    return {
      completed: isHold ? Math.min(Math.floor(this.timer.seconds), this.target) : this.completed,
      halfReps: this.halfReps,
      formScore: isHold
        ? this.timer.score
        : allReps === 0
          ? 0
          : Math.round((100 * this.correct) / allReps),
      corrections: [...this.corrections],
    };
  }

  private findUser(frame: Frame): { poses: Pose[]; pose: Pose | null } {
    const poses = this.picker.sort(frame.poses, frame.width, frame.height);
    const pose = poses.length > 0 ? this.smoother.smooth(poses[0], frame.time) : null;
    return { poses, pose };
  }

  private setUp(pose: Pose | null, pictureProblem: Cue | null, time: number): TrackerView {
    let problem = pictureProblem;
    if (pose && !problem) {
      const start = measureStart([pose]);
      const m = new Measurer(start).measure(pose, time);
      if (!this.exercise.isStart(m)) problem = GET_IN_POSITION;
    }

    if (problem || !pose) {
      this.startSince = null;
      this.startPoses = [];
      return this.view(pose, this.afterDelay(problem, SETUP_HINT_AFTER_MS, time), []);
    }

    this.problemSince = null;
    this.startSince ??= time;
    this.startPoses.push(pose);
    if (time - this.startSince >= START_POSITION_MS) {
      this.measurer = new Measurer(measureStart(this.startPoses));
      this.phase = "ready";
    }
    return this.view(pose, null, []);
  }

  private track(
    measurer: Measurer,
    pose: Pose | null,
    pictureProblem: Cue | null,
    time: number,
    elapsed: number,
  ): TrackerView {
    let problem = pictureProblem;
    let m: Measurements | null = null;
    if (pose && !problem) {
      m = measurer.measure(pose, time);
      const isInPosition = this.exercise.isInPosition?.(m) ?? true;
      if (!isInPosition) problem = GET_IN_POSITION;
    }

    if (problem || !pose || !m) {
      const shown = this.afterDelay(problem, PAUSE_AFTER_MS, time);
      if (shown) {
        this.counters.forEach((c) => c.machine.cancelRep());
        this.mistakeFinder.reset();
      }
      // Someone who is visible but does not continue has finished the set.
      if (problem === GET_IN_POSITION) this.checkIdle(elapsed);
      return this.view(pose, shown, []);
    }
    this.problemSince = null;

    const mistakes = this.mistakeFinder.update(m, pose, this.movementState(m), time);
    if (this.exercise.kind === "hold") this.updateHold(mistakes, elapsed);
    else this.updateReps(m, mistakes, time, elapsed);

    const flash = this.flash && this.flash.until > time ? [this.flash.cue] : [];
    return this.view(pose, null, [...flash, ...mistakes]);
  }

  private updateHold(mistakes: Cue[], elapsed: number): void {
    const isCorrect = mistakes.length === 0;
    this.timer.update(isCorrect, elapsed);
    if (this.timer.seconds > 0) mistakes.forEach((c) => this.corrections.add(c.code));
    if (isCorrect) this.idleMs = 0;
    else this.checkIdle(elapsed);
    if (this.timer.seconds >= this.target) this.phase = "finished";
  }

  private updateReps(m: Measurements, mistakes: Cue[], time: number, elapsed: number): void {
    this.checkIdle(elapsed);
    for (const counter of this.counters) {
      const side = counter.side ?? this.workingSide(m);
      const event = this.updateCounter(counter, m, side, time);

      if (counter.machine.isMoving && mistakes.length > 0) {
        counter.hasMistake = true;
        mistakes.forEach((c) => this.corrections.add(c.code));
      }
      if (event) this.finishRep(counter, event, time);
      if (!counter.machine.isMoving) {
        counter.hasMistake = false;
        counter.highest = -Infinity;
      }
    }
    if (this.completed >= this.target) this.phase = "finished";
  }

  private updateCounter(
    counter: Counter,
    m: Measurements,
    side: Side,
    time: number,
  ): RepEvent | null {
    const { exercise } = this;
    if (exercise.kind === "phases" && counter.machine instanceof PhaseCounter) {
      const reached = exercise.phases.map((phase) => phase.isReached(m));
      return counter.machine.update(reached, exercise.isAtRest(m), time);
    }
    if (exercise.kind === "reps" && counter.machine instanceof RepCounter) {
      const progress = exercise.progress(m, side);
      const total = progress.reduce((a, b) => a + b, 0);
      if (total > counter.highest) {
        counter.highest = total;
        counter.sideAtHighest = side;
      }
      return counter.machine.update(progress, time);
    }
    return null;
  }

  private finishRep(counter: Counter, event: RepEvent, time: number): void {
    this.idleMs = 0;
    if (event.type === "rep") {
      this.completed += 1;
      if (!counter.hasMistake) this.correct += 1;
      return;
    }
    this.halfReps += 1;
    counter.hasMistake = false;
    const cue =
      event.type === "notBack" ? NOT_BACK : this.halfRepCue(event.missing, counter.sideAtHighest);
    this.corrections.add(cue.code);
    this.flash = { cue, until: time + SHOW_HALF_REP_MS };
  }

  private halfRepCue(missing: number, side: Side): Cue {
    const { exercise } = this;
    if (exercise.kind === "phases") return toCue(exercise.phases[missing].missing, side);
    if (exercise.kind === "reps") return toCue(exercise.halfReps[missing], side);
    return NOT_BACK;
  }

  private checkIdle(elapsed: number): void {
    this.idleMs += elapsed;
    if (this.idleMs >= GIVE_UP_AFTER_MS) this.phase = "finished";
  }

  private workingSide(m: Measurements): Side {
    const { exercise } = this;
    return (exercise.kind === "reps" && exercise.workingSide?.(m)) || m.nearSide;
  }

  private movementState(m: Measurements): MovementState {
    const find = (side: Side) =>
      this.counters.find((c) => c.side === null || c.side === side)?.machine;
    const sides = this.counters.map((c) => c.side ?? this.workingSide(m));
    // A side that is not moving is not the working side.
    const moving = sides.filter((side) => find(side)?.isMoving);
    return {
      workingSides: moving.length > 0 ? moving : sides.slice(0, 1),
      isMoving: (side) => find(side)?.isMoving ?? false,
      isAtPeak: (side) => {
        const machine = find(side);
        return machine instanceof RepCounter && machine.isAtPeak;
      },
    };
  }

  /** Shows a problem only after it has lasted for a while. */
  private afterDelay(problem: Cue | null, delay: number, time: number): Cue | null {
    if (!problem) {
      this.problemSince = null;
      return null;
    }
    this.problemSince ??= time;
    return time - this.problemSince >= delay ? problem : null;
  }

  private view(pose: Pose | null, problem: Cue | null, mistakes: Cue[]): TrackerView {
    const isHold = this.exercise.kind === "hold";
    let changeSides = false;
    if (this.exercise.kind === "hold" && this.exercise.changeSides && !this.hasChangedSides) {
      changeSides = this.timer.seconds >= this.target / 2;
      this.hasChangedSides = changeSides;
    }
    return {
      phase: this.phase,
      pose,
      problem,
      mistakes,
      count: isHold ? Math.min(Math.floor(this.timer.seconds), this.target) : this.completed,
      changeSides,
    };
  }
}

function createCounters(exercise: Exercise): Counter[] {
  const counter = (side: Side | null, machine: Counter["machine"]): Counter => ({
    side,
    machine,
    hasMistake: false,
    sideAtHighest: side ?? "left",
    highest: -Infinity,
  });
  if (exercise.kind === "phases") return [counter(null, new PhaseCounter(exercise.phases.length))];
  if (exercise.kind === "hold") return [];
  const minRepMs = exercise.minRepMs ?? DEFAULT_MIN_REP_MS;
  return exercise.counters === "one"
    ? [counter(null, new RepCounter(minRepMs))]
    : SIDES.map((side) => counter(side, new RepCounter(minRepMs)));
}
