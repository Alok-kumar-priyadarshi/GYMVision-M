import { Link } from "react-router";

import { getUser } from "../api/login";
import { LiveDemo } from "../components/LiveDemo";
import styles from "./HomePage.module.css";

const POINTS = [
  {
    title: "It watches your form",
    text: "The lines on your body are green when your posture is right and red when it is not.",
  },
  {
    title: "It counts and speaks",
    text: "Only full reps count. A voice tells you what to change, so you never touch the laptop.",
  },
  {
    title: "It stays private",
    text: "The video is processed in your browser. It never leaves your laptop.",
  },
];

export function HomePage() {
  return (
    <>
      <section className={styles.intro}>
        <div>
          <h1>Exercise in front of your laptop. It sees every rep.</h1>
          <p className={styles.lead}>
            30 exercises without equipment, free of charge. The camera counts for you and tells you
            how to fix your posture.
          </p>
          {getUser() ? (
            <div className={styles.buttons}>
              <Link to="/plan" className="button">
                Go to my plan
              </Link>
              <Link to="/exercises" className="button secondary">
                Choose an exercise
              </Link>
            </div>
          ) : (
            <div className={styles.buttons}>
              <Link to="/register" className="button">
                Create a free account
              </Link>
              <Link to="/login" className="button secondary">
                Log in
              </Link>
            </div>
          )}
        </div>
        <LiveDemo />
      </section>
      <section className={styles.points}>
        {POINTS.map(({ title, text }) => (
          <div key={title}>
            <h2>{title}</h2>
            <p className="muted">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
