import styles from "./ScoreRing.module.css";

const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;

/** A score from 0 to 100 as a ring that fills up. */
export function ScoreRing({ score }: { score: number }) {
  return (
    <div className={styles.ring}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r={RADIUS} className={styles.track} />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          className={styles.value}
          strokeDasharray={`${(score / 100) * LENGTH} ${LENGTH}`}
        />
      </svg>
      <p>
        {score}
        <small>of 100</small>
      </p>
    </div>
  );
}
