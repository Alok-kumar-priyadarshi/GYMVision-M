import styles from "./ErrorBox.module.css";

interface Props {
  text: string;
  onRetry?: () => void;
}

export function ErrorBox({ text, onRetry }: Props) {
  return (
    <div className={styles.box} role="alert">
      <span>⚠ {text}</span>
      {onRetry && (
        <button type="button" className="secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
