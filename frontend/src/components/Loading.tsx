import styles from "./Loading.module.css";

export function Loading() {
  return (
    <div className={styles.loading} role="status">
      <div className={styles.bar} />
      Loading…
    </div>
  );
}
