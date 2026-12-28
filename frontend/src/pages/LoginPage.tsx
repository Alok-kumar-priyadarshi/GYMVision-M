import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";

import { logIn, register } from "../api/auth";
import { errorText } from "../api/client";
import { saveLogin } from "../api/login";
import { ErrorBox } from "../components/ErrorBox";
import { Field } from "../components/Field";
import styles from "./LoginPage.module.css";

/** Log in and Register need the same form. */
export function LoginPage({ isNew }: { isNew: boolean }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    setError("");
    setIsSending(true);
    try {
      saveLogin(await (isNew ? register : logIn)(email, password));
      await navigate(isNew ? "/profile" : "/plan");
    } catch (problem) {
      setError(errorText(problem));
      setIsSending(false);
    }
  }

  return (
    <form className={`card ${styles.form}`} onSubmit={(event) => void submit(event)}>
      <h1>{isNew ? "Create your account" : "Log in"}</h1>
      {error && <ErrorBox text={error} />}
      <Field label="Email">
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </Field>
      <Field label={isNew ? "Password (at least 8 characters)" : "Password"}>
        <input
          type="password"
          autoComplete={isNew ? "new-password" : "current-password"}
          required
          minLength={isNew ? 8 : undefined}
          maxLength={128}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </Field>
      {isNew && (
        <p className="muted">
          Please remember your password. A forgotten password cannot be reset.
        </p>
      )}
      <button type="submit" disabled={isSending}>
        {isNew ? "Create account" : "Log in"}
      </button>
      <p>
        {isNew ? "Do you have an account? " : "Are you new here? "}
        <Link to={isNew ? "/login" : "/register"}>{isNew ? "Log in" : "Create an account"}</Link>
      </p>
    </form>
  );
}
