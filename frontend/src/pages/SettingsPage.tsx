import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";

import { deleteAccount } from "../api/auth";
import { errorText } from "../api/client";
import { clearLogin, getUser } from "../api/login";
import { ErrorBox } from "../components/ErrorBox";
import { Field } from "../components/Field";
import { forgetUnsavedWorkout } from "../workout/unsavedWorkout";
import styles from "./SettingsPage.module.css";

export function SettingsPage() {
  return (
    <div className={styles.page}>
      <h1>Settings</h1>
      <p className="muted">You are logged in as {getUser()?.email}.</p>
      <DeleteAccount />
    </div>
  );
}

function DeleteAccount() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    setError("");
    setIsDeleting(true);
    try {
      await deleteAccount(password);
      forgetUnsavedWorkout();
      clearLogin();
      await navigate("/");
    } catch (problem) {
      setError(errorText(problem));
      setIsDeleting(false);
    }
  }

  return (
    <form className={`card ${styles.delete}`} onSubmit={(event) => void submit(event)}>
      <h2>Delete my account</h2>
      <p>This deletes your account, profile, plan and history. It cannot be undone.</p>
      {error && <ErrorBox text={error} />}
      <Field label="Your password">
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </Field>
      <button type="submit" className="danger" disabled={isDeleting}>
        Delete my account
      </button>
    </form>
  );
}
