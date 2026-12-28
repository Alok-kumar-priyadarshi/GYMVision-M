import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { errorText } from "../api/client";
import { getExercises, getPlan, type Plan } from "../api/workout";
import { ExerciseFigure } from "../components/ExerciseFigure";
import { loadDetector } from "../pose/detector";
import { drawSkeleton } from "../pose/drawSkeleton";
import { voice } from "../speech/voice";
import { closeCamera, openCamera } from "../workout/camera";
import { setsOfExercise, setsOfPlan } from "../workout/createSets";
import { saveWorkout } from "../workout/unsavedWorkout";
import { WorkoutRunner, type WorkoutSet, type WorkoutState } from "../workout/workoutRunner";
import styles from "./WorkoutPage.module.css";

const ICONS = { info: "", correct: "✓", wrong: "✗" };

/** Does the next day of the plan, or a single exercise if the address has one. */
export function WorkoutPage() {
  const navigate = useNavigate();
  const { exerciseId } = useParams();
  const startPage = exerciseId ? "/exercises" : "/plan";
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const runnerRef = useRef<WorkoutRunner>(null);
  const [state, setState] = useState<WorkoutState | null>(null);
  const [sets, setSets] = useState<WorkoutSet[]>([]);
  const [names, setNames] = useState<Map<string, string>>(new Map());
  const [error, setError] = useState("");
  const [isMuted, setIsMuted] = useState(voice.isMuted);

  useEffect(() => {
    const video = videoRef.current!;
    const canvas = canvasRef.current!.getContext("2d")!;
    let isActive = true;
    let stream: MediaStream | null = null;
    let screenLock: WakeLockSentinel | undefined;
    let nextFrame = 0;

    async function start() {
      const [plan, exercises, detector] = await Promise.all([
        exerciseId ? null : getPlan(),
        getExercises(),
        loadDetector(),
      ]);
      if (!isActive) return;
      if (!plan && !exerciseId) throw new Error("You have no plan yet.");
      const allSets = plan ? setsOfPlan(plan) : setsOfExercise(exerciseId!);
      stream = await openCamera(video);
      if (!isActive) return closeCamera(stream);
      // The user does not touch the laptop, so the screen must stay on.
      screenLock = await navigator.wakeLock?.request("screen").catch(() => undefined);

      canvas.canvas.width = video.videoWidth;
      canvas.canvas.height = video.videoHeight;
      const startedAt = new Date();
      const runner = new WorkoutRunner(allSets, voice, setState);
      runnerRef.current = runner;
      setSets(allSets);
      setNames(new Map(exercises.map((e) => [e.id, e.name])));

      let lastPicture = -1;
      const loop = () => {
        if (runner.isFinished) return void finish(plan, runner, startedAt);
        nextFrame = requestAnimationFrame(loop);
        // The screen is faster than the camera, so many frames have no new picture.
        if (video.currentTime === lastPicture) return;
        lastPicture = video.currentTime;
        const now = performance.now();
        const view = runner.update(detector.detect(video, now), now);
        drawSkeleton(canvas, view.pose, view.mistakes, view.problem !== null);
      };
      loop();
    }

    async function finish(plan: Plan | null, runner: WorkoutRunner, startedAt: Date) {
      if (runner.results.length === 0) return navigate(startPage, { state: { isEmpty: true } });
      const session = {
        id: crypto.randomUUID(),
        plan_id: plan?.id ?? null,
        day: plan?.next_day ?? null,
        started_at: startedAt.toISOString(),
        ended_at: new Date().toISOString(),
        sets: runner.results,
      };
      try {
        await saveWorkout(session);
        await navigate(`/workouts/${session.id}`, { state: { isNew: true } });
      } catch {
        // That page shows the unsaved workout with a "Try again" button.
        await navigate(startPage);
      }
    }

    start().catch((problem: unknown) => isActive && setError(errorText(problem)));

    const onKey = (event: KeyboardEvent) => {
      if (event.code === "Space") {
        event.preventDefault();
        runnerRef.current?.togglePause();
      }
      if (event.code === "Escape") runnerRef.current?.stop();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      isActive = false;
      cancelAnimationFrame(nextFrame);
      window.removeEventListener("keydown", onKey);
      closeCamera(stream);
      void screenLock?.release();
      if (!runnerRef.current?.isFinished) runnerRef.current?.stop();
    };
  }, [navigate, exerciseId, startPage]);

  function toggleSound() {
    voice.setMuted(!isMuted);
    setIsMuted(!isMuted);
  }

  const set = state && sets[state.setIndex];
  return (
    <div className={styles.page}>
      <div className={styles.camera}>
        <video ref={videoRef} muted playsInline />
        <canvas ref={canvasRef} />
      </div>
      <aside className={styles.panel}>
        {error && (
          <>
            <p role="alert">⚠ {error}</p>
            <Link to={startPage} className="button">
              {exerciseId ? "Back to the exercises" : "Back to my plan"}
            </Link>
          </>
        )}
        {!error && !set && <p>Starting the camera and loading the coach…</p>}
        {state && set && (
          <>
            <h1>{names.get(set.exercise.id)}</h1>
            <p className={styles.set}>
              Set {set.setNumber} of {sets.filter((s) => s.exercise === set.exercise).length}
            </p>
            {state.stage === "explain" || state.stage === "setup" ? (
              <div className={styles.figure}>
                <ExerciseFigure id={set.exercise.id} isPlaying={!state.isPaused} />
              </div>
            ) : (
              <BigNumber state={state} set={set} />
            )}
            {state.stage === "rest" && (
              <p className={styles.next}>Next: {describeNext(sets[state.setIndex + 1], names)}</p>
            )}
            <div className={styles.buttons}>
              <button
                type="button"
                onClick={(e) => press(e, () => runnerRef.current?.togglePause())}
              >
                {state.isPaused ? "Continue" : "Pause"} (Space)
              </button>
              <button
                type="button"
                className="danger"
                onClick={(e) => press(e, () => runnerRef.current?.stop())}
              >
                Stop (Esc)
              </button>
              <button type="button" className="secondary" onClick={(e) => press(e, toggleSound)}>
                {isMuted ? "Sound on" : "Sound off"}
              </button>
            </div>
            {voice.hasFailed && (
              <p className="muted">The voice is not available. Please read the text.</p>
            )}
          </>
        )}
      </aside>
      <p
        className={`${styles.message} ${state ? styles[state.kind] : ""} ${state?.stage === "explain" ? styles.long : ""}`}
        aria-live="polite"
      >
        {state && `${ICONS[state.kind]} ${state.message}`}
      </p>
    </div>
  );
}

function BigNumber({ state, set }: { state: WorkoutState; set: WorkoutSet }) {
  if (state.stage === "countdown" || state.stage === "rest") {
    return (
      <p className={styles.number}>
        {state.secondsLeft}
        <small>{state.stage === "rest" ? "seconds of rest" : "get ready"}</small>
      </p>
    );
  }
  return (
    <p className={styles.number}>
      {state.count}
      <small>
        of {set.target} {set.exercise.kind === "hold" ? "seconds" : "reps"}
      </small>
      <progress max={set.target} value={state.count} />
    </p>
  );
}

/** A button must not keep the focus, because Space would press it again. */
function press(event: { currentTarget: HTMLElement }, action: () => void) {
  event.currentTarget.blur();
  action();
}

function describeNext(set: WorkoutSet, names: Map<string, string>): string {
  return `${names.get(set.exercise.id)}, set ${set.setNumber}`;
}
