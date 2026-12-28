/** The login of the current user, kept in the local storage of the browser. */
export interface Login {
  access_token: string;
  user: { id: string; email: string };
}

const KEY = "gymvision.login";

export function saveLogin(login: Login): void {
  localStorage.setItem(KEY, JSON.stringify(login));
}

export function getUser(): Login["user"] | null {
  return read()?.user ?? null;
}

export function getToken(): string | null {
  return read()?.access_token ?? null;
}

export function clearLogin(): void {
  localStorage.removeItem(KEY);
}

function read(): Login | null {
  const text = localStorage.getItem(KEY);
  return text ? (JSON.parse(text) as Login) : null;
}
