export type Theme = "light" | "dark";

const KEY = "gymvision.theme";

/** The choice of the user. Before the first click, the setting of the laptop. */
export function getTheme(): Theme {
  const saved = localStorage.getItem(KEY);
  if (saved === "light" || saved === "dark") return saved;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** All colours use light-dark(), so changing the colour scheme is enough. */
export function applyTheme(): void {
  document.documentElement.style.colorScheme = getTheme();
}

export function toggleTheme(): Theme {
  const theme = getTheme() === "dark" ? "light" : "dark";
  localStorage.setItem(KEY, theme);
  applyTheme();
  return theme;
}
