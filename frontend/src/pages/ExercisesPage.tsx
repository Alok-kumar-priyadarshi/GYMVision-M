import { useState } from "react";
import { Link } from "react-router";

import { getExercises, type Exercise } from "../api/workout";
import { ErrorBox } from "../components/ErrorBox";
import { ExerciseFigure } from "../components/ExerciseFigure";
import { Loading } from "../components/Loading";
import { UnsavedWorkout } from "../components/UnsavedWorkout";
import { useLoad } from "../components/useLoad";
import { EXERCISES } from "../pose/exercises";
import { SINGLE_EXERCISE } from "../workout/createSets";
import styles from "./ExercisesPage.module.css";

const CATEGORIES = {
  all: "All",
  legs: "Legs",
  upper_body: "Upper body",
  core: "Core",
  cardio: "Cardio",
};
const LEVELS = ["Easy", "Medium", "Hard"];

export function ExercisesPage() {
  const { data, error, reload } = useLoad(getExercises);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  if (error) return <ErrorBox text={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const found = data.filter(
    (exercise) =>
      (category === "all" || exercise.category === category) &&
      exercise.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <>
      <UnsavedWorkout />
      <h1>All exercises</h1>
      <p>Point at an exercise to see it. Choose one to start. It does not change your plan.</p>
      <div className={styles.filter}>
        <div className="choices" role="group" aria-label="Show">
          {Object.entries(CATEGORIES).map(([id, title]) => (
            <button
              key={id}
              type="button"
              aria-pressed={category === id}
              onClick={() => setCategory(id)}
            >
              {title}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Search by name"
          aria-label="Search by name"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      {found.length === 0 && <p>No exercise has this name. Try another word.</p>}
      <div className={styles.exercises}>
        {found.map((exercise) => (
          <ExerciseCard key={exercise.id} exercise={exercise} />
        ))}
      </div>
      <p className="muted">
        Exercises for body areas you want to avoid are also shown here, so check what each one
        loads. GYMVision is not medical advice.
      </p>
    </>
  );
}

function ExerciseCard({ exercise }: { exercise: Exercise }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const { sets, reps, holdSeconds } = SINGLE_EXERCISE;
  const target = exercise.tracking === "hold" ? `${holdSeconds} seconds` : `${reps} reps`;
  return (
    <Link
      to={`/exercises/${exercise.id}`}
      className={styles.exercise}
      aria-label={`Start ${exercise.name}`}
      onMouseEnter={() => setIsPlaying(true)}
      onMouseLeave={() => setIsPlaying(false)}
      onFocus={() => setIsPlaying(true)}
      onBlur={() => setIsPlaying(false)}
    >
      <ExerciseFigure id={exercise.id} isPlaying={isPlaying} />
      <div className={styles.text}>
        <h3>{exercise.name}</h3>
        <p>{EXERCISES.get(exercise.id)?.howTo}</p>
        <p className="muted">Loads: {exercise.loaded_areas.join(", ") || "no sensitive area"}</p>
        <p className={styles.bottom}>
          <span>
            {LEVELS[exercise.difficulty - 1]}, {sets} × {target}
          </span>
          <span className={styles.start}>Start</span>
        </p>
      </div>
    </Link>
  );
}
