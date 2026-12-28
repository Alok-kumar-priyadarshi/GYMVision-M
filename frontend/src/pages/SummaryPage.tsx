import { useCallback, useEffect } from "react";
import { Link, useLocation, useParams } from "react-router";

import { getFeedback } from "../api/instructor";
import { getExercises, getSession, type SetData } from "../api/workout";
import { ErrorBox } from "../components/ErrorBox";
import { Loading } from "../components/Loading";
import { ScoreRing } from "../components/ScoreRing";
import { useLoad } from "../components/useLoad";
import { voice } from "../speech/voice";
import styles from "./SummaryPage.module.css";

export function SummaryPage() {
  const { sessionId = "" } = useParams();
  const load = useCallback(() => Promise.all([getSession(sessionId), getExercises()]), [sessionId]);
  const { data, error, reload } = useLoad(load);
  if (error) return <ErrorBox text={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const [session, exercises] = data;
  const minutes = (Date.parse(session.ended_at) - Date.parse(session.started_at)) / 60_000;
  return (
    <>
      <h1>Your workout</h1>
      <p>
        {new Date(session.started_at).toLocaleString()}, {Math.max(1, Math.round(minutes))} min
      </p>
      <div className={styles.top}>
        <section className="card">
          <h2>Form score</h2>
          <ScoreRing score={session.form_score} />
        </section>
        <Feedback sessionId={session.id} />
      </div>
      <table className={styles.sets}>
        <thead>
          <tr>
            <th>Exercise</th>
            <th>Set</th>
            <th>Done</th>
            <th>Half reps</th>
            <th>Form score</th>
          </tr>
        </thead>
        <tbody>
          {session.sets.map((set: SetData) => {
            const exercise = exercises.find((e) => e.id === set.exercise_id);
            const isHold = exercise?.tracking === "hold";
            return (
              <tr key={`${set.exercise_id}-${set.set_number}`}>
                <td>{exercise?.name}</td>
                <td>{set.set_number}</td>
                <td>
                  {set.completed} of {set.target} {isHold ? "seconds" : "reps"}
                </td>
                <td>{isHold ? "–" : set.half_reps}</td>
                <td>
                  <meter max={100} value={set.form_score} aria-hidden="true" />
                  {set.form_score}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Link to={session.plan_id ? "/plan" : "/exercises"} className="button">
        {session.plan_id ? "Back to my plan" : "Back to the exercises"}
      </Link>
    </>
  );
}

function Feedback({ sessionId }: { sessionId: string }) {
  const location = useLocation();
  const isNew = (location.state as { isNew?: boolean } | null)?.isNew ?? false;
  const load = useCallback(() => getFeedback(sessionId), [sessionId]);
  const { data, error, reload } = useLoad(load);

  // Spoken only right after the workout, not when the user looks at the history.
  useEffect(() => {
    if (data && isNew) void voice.announce(data.summary);
  }, [data, isNew]);

  return (
    <section className="card">
      <h2>Feedback from your coach</h2>
      {error && <ErrorBox text={error} onRetry={reload} />}
      {!data && !error && <p>Your coach is thinking…</p>}
      {data && (
        <>
          <p>{data.summary}</p>
          <ul>
            {data.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
          {data.source === "ai" && <p className="muted">Written by AI. It can be wrong.</p>}
        </>
      )}
    </section>
  );
}
