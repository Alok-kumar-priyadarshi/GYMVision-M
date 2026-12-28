import { NavLink, Outlet, useLocation, useNavigate } from "react-router";

import { clearLogin, getUser } from "../api/login";
import styles from "./Layout.module.css";
import { ThemeButton } from "./ThemeButton";

export function Layout() {
  const navigate = useNavigate();
  // Shows the right links again after every login, logout and page change.
  useLocation();
  const user = getUser();

  function logOut() {
    clearLogin();
    void navigate("/");
  }

  return (
    <>
      <header className={styles.header}>
        <NavLink to="/" className={styles.name}>
          GYMVision
        </NavLink>
        <nav className={styles.links}>
          {user ? (
            <>
              <NavLink to="/plan">Plan</NavLink>
              <NavLink to="/exercises">Exercises</NavLink>
              <NavLink to="/history">History</NavLink>
              <NavLink to="/profile">Profile</NavLink>
              <NavLink to="/settings">Settings</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
        {user && (
          <button type="button" className={styles.logOut} onClick={logOut}>
            Log out
          </button>
        )}
        <ThemeButton />
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
