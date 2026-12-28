import { useState } from "react";
import { Link } from "react-router";

import { getExercises, getPlan, type Exercise, type Plan, type PlanItem } from "../api/workout";
import { ErrorBox } from "../components/ErrorBox";
import { ExerciseFigure } from "../components/ExerciseFigure";
import { Loading } from "../components/Loading";
import { UnsavedWorkout } from "../components/UnsavedWorkout";
import { useLoad } from "../components/useLoad";
import styles from "./PlanPage.module.css";

const loadPlan = () => Promise.all([getPlan(), getExercises()]);

export function PlanPage() {
  const { data, error, reload } = useLoad(loadPlan);
  if (error) return <ErrorBox text={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const [plan, exercises] = data;
  return (
    <>
      <UnsavedWorkout />
      <h1>Your plan</h1>
      {plan ? <Days plan={plan} exercises={exercises} /> : <NoPlan />}
    </>
  );
}

function NoPlan() {
  return (
    <>
      <p>You have no plan yet. Tell us a little about yourself first.</p>
      <Link to="/profile" className="button">
        Fill in my profile
      </Link>
    </>
  );
}

function Days({ plan, exercises }: { plan: Plan; exercises: Exercise[] }) {
  const [day, setDay] = useState(plan.next_day);
  const { items } = plan.days.find((d) => d.day === day)!;
  const isNext = day === plan.next_day;
  return (
    <>
      <div className={styles.top}>
        <div className="choices" role="group" aria-label="Day">
          {plan.days.map((d) => (
            <button
              key={d.day}
              type="button"
              aria-pressed={d.day === day}
              onClick={() => setDay(d.day)}
            >
              Day {d.day}
              {d.day === plan.next_day && " (next)"}
            </button>
          ))}
        </div>
        {isNext && (
          <Link to="/workout" className="button">
            Start day {day}
          </Link>
        )}
      </div>
      <p className="muted">
        {items.length} exercises, {items[0].rest_seconds} seconds of rest between sets.
        {!isNext && ` Day ${plan.next_day} comes next.`}
      </p>
      <ul className={styles.items}>
        {items.map((item) => (
          <PlanRow key={item.exercise_id} item={item} exercises={exercises} />
        ))}
      </ul>
    </>
  );
}

function PlanRow({ item, exercises }: { item: PlanItem; exercises: Exercise[] }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const exercise = exercises.find((e) => e.id === item.exercise_id);
  return (
    <li onMouseEnter={() => setIsPlaying(true)} onMouseLeave={() => setIsPlaying(false)}>
      <ExerciseFigure id={item.exercise_id} isPlaying={isPlaying} />
      <div>
        <h3>{exercise?.name}</h3>
        <p className="muted">
          {item.sets} × {item.target} {exercise?.tracking === "hold" ? "seconds" : "reps"}
        </p>
      </div>
    </li>
  );
}
