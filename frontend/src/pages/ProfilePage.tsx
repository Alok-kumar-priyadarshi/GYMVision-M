import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";

import { errorText } from "../api/client";
import { getProfile, saveProfile, type Profile, type ProfileInput } from "../api/profile";
import { createPlan } from "../api/workout";
import { Choice } from "../components/Choice";
import { ErrorBox } from "../components/ErrorBox";
import { Field } from "../components/Field";
import { Loading } from "../components/Loading";
import { useLoad } from "../components/useLoad";
import styles from "./ProfilePage.module.css";

const GOALS = { lose_weight: "Lose weight", gain_weight: "Gain weight", stay_fit: "Stay fit" };
const LEVELS = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };
const SEXES = { female: "Female", male: "Male", other: "Other" };
const DAYS = { 2: "2", 3: "3", 4: "4", 5: "5", 6: "6" };
const MINUTES = { 15: "15 minutes", 30: "30 minutes", 45: "45 minutes" };
const AREAS = ["neck", "shoulder", "elbow", "wrist", "back", "hip", "knee", "ankle"];

const EMPTY = {
  date_of_birth: "",
  sex: "",
  height_cm: "",
  weight_kg: "",
  goal: "",
  fitness_level: "",
  days_per_week: "3",
  minutes_per_workout: "30",
};
type Texts = typeof EMPTY;

export function ProfilePage() {
  const { data, error, reload } = useLoad(getProfile);
  if (error) return <ErrorBox text={error} onRetry={reload} />;
  if (data === undefined) return <Loading />;
  return <ProfileForm saved={data} />;
}

function ProfileForm({ saved }: { saved: Profile | null }) {
  const navigate = useNavigate();
  const [texts, setTexts] = useState<Texts>(() => toTexts(saved));
  const [avoid, setAvoid] = useState<string[]>(saved?.avoid_areas ?? []);
  const [isHealthy, setIsHealthy] = useState(saved?.health_confirmed ?? false);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      await saveProfile(toProfile(texts, avoid, isHealthy));
      await createPlan();
      await navigate("/plan");
    } catch (problem) {
      setError(errorText(problem));
      setIsSaving(false);
    }
  }

  const input = (name: keyof Texts) => ({
    required: true,
    value: texts[name],
    onChange: (event: { target: { value: string } }) =>
      setTexts({ ...texts, [name]: event.target.value }),
  });
  const choice = (label: string, name: keyof Texts, options: Record<string, string>) => (
    <Choice
      label={label}
      name={name}
      value={texts[name]}
      options={options}
      onChange={(value) => setTexts({ ...texts, [name]: value })}
    />
  );
  const toggleArea = (area: string) =>
    setAvoid(avoid.includes(area) ? avoid.filter((a) => a !== area) : [...avoid, area]);

  return (
    <form className={styles.form} onSubmit={(event) => void submit(event)}>
      <h1>Your profile</h1>
      <p>We use these details to create your exercise plan.</p>
      <div className={`card ${styles.numbers}`}>
        <Field label="Date of birth">
          <input type="date" {...input("date_of_birth")} />
        </Field>
        <Field label="Height in cm">
          <input type="number" min={100} max={250} {...input("height_cm")} />
        </Field>
        <Field label="Weight in kg">
          <input type="number" min={30} max={300} step={0.1} {...input("weight_kg")} />
        </Field>
      </div>
      <div className={`card ${styles.choices}`}>
        {choice("Sex", "sex", SEXES)}
        {choice("Goal", "goal", GOALS)}
        {choice("Fitness level", "fitness_level", LEVELS)}
        {choice("Workouts per week", "days_per_week", DAYS)}
        {choice("Time for one workout", "minutes_per_workout", MINUTES)}
      </div>
      <fieldset className="card">
        <legend className={styles.legend}>Body areas to avoid</legend>
        <p className="muted">Exercises that load these areas are left out.</p>
        <div className={`choices ${styles.areas}`}>
          {AREAS.map((area) => (
            <button
              key={area}
              type="button"
              aria-pressed={avoid.includes(area)}
              onClick={() => toggleArea(area)}
            >
              {area}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="card">
        <label className={styles.check}>
          <input
            type="checkbox"
            required
            checked={isHealthy}
            onChange={(event) => setIsHealthy(event.target.checked)}
          />
          I am at least 18 years old, and I have no health problem that makes exercise unsafe, or my
          doctor agreed.
        </label>
        <p className={styles.notice}>GYMVision is not medical advice.</p>
      </div>
      {error && <ErrorBox text={error} />}
      <button type="submit" disabled={isSaving}>
        Save and create my plan
      </button>
      {saved && <p className="muted">Saving replaces your current plan. Your history stays.</p>}
    </form>
  );
}

function toTexts(profile: Profile | null): Texts {
  if (!profile) return EMPTY;
  const names = Object.keys(EMPTY) as (keyof Texts)[];
  return Object.fromEntries(names.map((name) => [name, String(profile[name])])) as Texts;
}

function toProfile(texts: Texts, avoid: string[], isHealthy: boolean): ProfileInput {
  return {
    ...texts,
    height_cm: Number(texts.height_cm),
    weight_kg: Number(texts.weight_kg),
    days_per_week: Number(texts.days_per_week),
    minutes_per_workout: Number(texts.minutes_per_workout),
    avoid_areas: avoid,
    health_confirmed: isHealthy,
  };
}
