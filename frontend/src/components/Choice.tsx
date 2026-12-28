import styles from "./Choice.module.css";

interface Props {
  label: string;
  name: string;
  value: string;
  /** Value and text of every option. */
  options: Record<string, string>;
  onChange: (value: string) => void;
}

/** One question where all answers are visible as buttons. */
export function Choice({ label, name, value, options, onChange }: Props) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className={styles.options}>
        {Object.entries(options).map(([option, text]) => (
          <label key={option} className={styles.option}>
            <input
              type="radio"
              className="hidden"
              name={name}
              required
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
