import type { SetData } from "../api/workout";
import { allSentences, type Exercise } from "../pose/exercises/exercise";
import { PICTURE_SENTENCES, type Picture } from "../pose/pictureCheck";
import { CHANGE_SIDES, SetTracker, TRACKER_SENTENCES, type TrackerView } from "../pose/setTracker";
import type { Voice } from "../speech/voice";

const COUNTDOWN_MS = 3000;
/** Time to read the explanation when the voice does not work or is muted. */
const READING_MS_PER_LETTER = 50;
/** After a longer gap, for example a hidden tab, the time is not counted. */
const LONGEST_FRAME_MS = 250;

export const SAFETY = "If you feel pain or dizziness, stop right away.";
const COUNTDOWN = "Three, two, one, go!";
const HOLD_START = "Hold the start position.";
const SET_COMPLETE = "Set complete. Take a rest.";
const WORKOUT_COMPLETE = "Workout complete. Well done!";
const GENERAL_SENTENCES = [
  COUNTDOWN,
  HOLD_START,
  ...TRACKER_SENTENCES,
  ...PICTURE_SENTENCES,
  SET_COMPLETE,
  WORKOUT_COMPLETE,
];

/** One set of the workout. */
export interface WorkoutSet {
  exercise: Exercise;
  setNumber: number;
  target: number;
  restSeconds: number;
}

/** What the page shows. It changes only a few times per second. */
export interface WorkoutState {
  stage: "explain" | "setup" | "countdown" | "active" | "rest" | "finished";
  setIndex: number;
  count: number;
  /** Seconds left in the countdown or the rest. */
  secondsLeft: number;
  message: string;
  kind: "info" | "correct" | "wrong";
  isPaused: boolean;
}

/**
 * Leads the user through the whole workout: explain, find the start position,
 * countdown, exercise, rest. It does not know React or the camera.
 */
export class WorkoutRunner {
  readonly results: SetData[] = [];
  private stage: WorkoutState["stage"] = "explain";
  private setIndex = 0;
  private tracker: SetTracker;
  private lastTime: number | null = null;
  /** Time left in the explanation, countdown or rest. */
  private timeLeft = 0;
  private isSpeaking = false;
  private isPaused = false;
  private last: WorkoutState | null = null;

  constructor(
    private readonly sets: WorkoutSet[],
    private readonly voice: Voice,
    private readonly onChange: (state: WorkoutState) => void,
  ) {
    this.tracker = this.createTracker();
    this.prepareVoice(0);
    void voice.announce(SAFETY);
    this.explain();
  }

  get isFinished(): boolean {
    return this.stage === "finished";
  }

  /** Call this for every camera picture. Returns what to draw. */
  update(picture: Picture, time: number): TrackerView {
    const elapsed = Math.min(time - (this.lastTime ?? time), LONGEST_FRAME_MS);
    this.lastTime = time;
    const frame = { ...picture, time };
    if (this.isPaused || this.stage === "finished") return this.tracker.watch(frame);

    let view: TrackerView | null = null;
    if (this.stage === "setup" || this.stage === "active") {
      view = this.tracker.update(frame);
      this.speakAdvice(view);
      if (view.phase === "ready") this.startCountdown();
      if (view.phase === "finished") this.finishSet();
    } else {
      this.timeLeft -= elapsed;
      if (this.timeLeft <= 0 && !this.isSpeaking) this.nextStage();
    }
    this.report(view);
    // The body is always drawn, also when nothing is checked.
    return view ?? this.tracker.watch(frame);
  }

  togglePause(): void {
    this.isPaused = !this.isPaused;
    this.report(null);
  }

  /** Ends the workout early. The set that is going on is kept if something was done. */
  stop(): void {
    if (this.stage === "active" && this.tracker.result.completed > 0) this.saveResult();
    this.stage = "finished";
    this.voice.stop();
  }

  private get set(): WorkoutSet {
    return this.sets[this.setIndex];
  }

  private createTracker(): SetTracker {
    return new SetTracker(this.set.exercise, this.set.target);
  }

  private explain(): void {
    const { setup, howTo } = this.set.exercise;
    this.stage = "explain";
    this.timeLeft = (setup.length + howTo.length) * READING_MS_PER_LETTER;
    this.speak(howTo, setup);
  }

  private nextStage(): void {
    if (this.stage === "explain") {
      this.stage = "setup";
    } else if (this.stage === "countdown") {
      this.tracker.begin();
      this.stage = "active";
    } else {
      this.startNextSet();
    }
  }

  private startCountdown(): void {
    this.stage = "countdown";
    this.timeLeft = COUNTDOWN_MS;
    void this.voice.announce(COUNTDOWN);
  }

  private finishSet(): void {
    this.saveResult();
    if (this.setIndex === this.sets.length - 1) {
      this.stage = "finished";
      void this.voice.announce(WORKOUT_COMPLETE);
      return;
    }
    this.stage = "rest";
    this.timeLeft = this.set.restSeconds * 1000;
    void this.voice.announce(SET_COMPLETE);
  }

  private startNextSet(): void {
    const previous = this.set.exercise;
    this.setIndex += 1;
    this.tracker = this.createTracker();
    if (this.set.exercise === previous) {
      this.stage = "setup";
      void this.voice.announce(HOLD_START);
      return;
    }
    this.prepareVoice(this.setIndex);
    this.explain();
  }

  private saveResult(): void {
    const { completed, halfReps, formScore, corrections } = this.tracker.result;
    this.results.push({
      exercise_id: this.set.exercise.id,
      set_number: this.set.setNumber,
      target: this.set.target,
      completed,
      half_reps: halfReps,
      form_score: formScore,
      corrections,
    });
  }

  /** Prepares this exercise first and then the next one. */
  private prepareVoice(from: number): void {
    const { exercise } = this.sets[from];
    const next = this.sets.slice(from).find((s) => s.exercise !== exercise)?.exercise;
    const sideChange = exercise.kind === "hold" && exercise.changeSides ? [CHANGE_SIDES] : [];
    this.voice.prepare([
      SAFETY,
      exercise.howTo,
      exercise.setup,
      COUNTDOWN,
      ...allSentences(exercise),
      ...sideChange,
      ...GENERAL_SENTENCES,
      ...(next ? allSentences(next) : []),
    ]);
  }

  private speak(...texts: string[]): void {
    this.isSpeaking = true;
    const sayAll = async () => {
      for (const text of texts) await this.voice.announce(text);
      this.isSpeaking = false;
    };
    void sayAll();
  }

  private speakAdvice(view: TrackerView): void {
    if (view.changeSides) void this.voice.announce(CHANGE_SIDES);
    else if (view.problem) this.voice.correct(view.problem.text, true);
    else if (view.mistakes.length > 0) this.voice.correct(view.mistakes[0].text);
  }

  private report(view: TrackerView | null): void {
    const state: WorkoutState = {
      stage: this.stage,
      setIndex: this.setIndex,
      count: view?.count ?? 0,
      secondsLeft: Math.max(0, Math.ceil(this.timeLeft / 1000)),
      isPaused: this.isPaused,
      ...this.message(view),
    };
    if (this.isPaused && this.last) state.count = this.last.count;
    // Most pictures change nothing, and then React has nothing to do.
    if (JSON.stringify(state) === JSON.stringify(this.last)) return;
    this.last = state;
    this.onChange(state);
  }

  private message(view: TrackerView | null): Pick<WorkoutState, "message" | "kind"> {
    if (this.isPaused) return { message: "Paused. Press Space to continue.", kind: "info" };
    if (view?.problem) return { message: view.problem.text, kind: "wrong" };
    if (view && view.mistakes.length > 0) return { message: view.mistakes[0].text, kind: "wrong" };
    switch (this.stage) {
      case "explain":
        return { message: `${this.set.exercise.howTo} ${this.set.exercise.setup}`, kind: "info" };
      case "setup":
        return { message: HOLD_START, kind: "info" };
      case "countdown":
        return { message: "Get ready.", kind: "info" };
      case "active":
        return { message: "Good form. Keep going.", kind: "correct" };
      case "rest":
        return { message: "Take a rest.", kind: "info" };
      case "finished":
        return { message: WORKOUT_COMPLETE, kind: "correct" };
    }
  }
}
