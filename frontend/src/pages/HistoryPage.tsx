import { useCallback, useState } from "react";
import { Link } from "react-router";

import { getSessions } from "../api/workout";
import { ErrorBox } from "../components/ErrorBox";
import { Loading } from "../components/Loading";
import { useLoad } from "../components/useLoad";
import styles from "./HistoryPage.module.css";

const PAGE_SIZE = 20;

export function HistoryPage() {
  const [offset, setOffset] = useState(0);
  // One more than we show, to know whether there is another page.
  const load = useCallback(() => getSessions(PAGE_SIZE + 1, offset), [offset]);
  const { data, error, reload } = useLoad(load);
  if (error) return <ErrorBox text={error} onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <>
      <h1>Your history</h1>
      {data.length === 0 ? (
        <p>You have no workouts yet. Your first one will appear here.</p>
      ) : (
        <p>The number is your form score, from 0 to 100. Choose a workout to see the details.</p>
      )}
      <ul className={styles.list}>
        {data.slice(0, PAGE_SIZE).map((session) => (
          <li key={session.id}>
            <Link to={`/workouts/${session.id}`}>
              {new Date(session.started_at).toLocaleString(undefined, {
                dateStyle: "full",
                timeStyle: "short",
              })}
              <meter max={100} value={session.form_score} aria-label="Form score" />
              <span className={styles.score}>{session.form_score}</span>
            </Link>
          </li>
        ))}
      </ul>
      {offset > 0 && (
        <button type="button" className="secondary" onClick={() => setOffset(offset - PAGE_SIZE)}>
          Newer
        </button>
      )}{" "}
      {data.length > PAGE_SIZE && (
        <button type="button" className="secondary" onClick={() => setOffset(offset + PAGE_SIZE)}>
          Older
        </button>
      )}
    </>
  );
}
