import { clearLogin, getToken } from "./login";

const env = import.meta.env;
/** Without a "/" at the end, because every path starts with one. */
const address = (text: string) => text.replace(/\/+$/, "");
const URLS = {
  auth: address(env.VITE_AUTH_URL ?? "http://127.0.0.1:8001"),
  profile: address(env.VITE_PROFILE_URL ?? "http://127.0.0.1:8002"),
  workout: address(env.VITE_WORKOUT_URL ?? "http://127.0.0.1:8003"),
  speech: address(env.VITE_SPEECH_URL ?? "http://127.0.0.1:8004"),
  instructor: address(env.VITE_INSTRUCTOR_URL ?? "http://127.0.0.1:8005"),
};

/**
 * Tells the browser to block every connection except to our own services.
 * MediaPipe would otherwise send usage statistics to Google.
 */
export function blockOtherServers(): void {
  const policy = document.createElement("meta");
  policy.httpEquiv = "Content-Security-Policy";
  policy.content = `connect-src 'self' ${Object.values(URLS).join(" ")}`;
  document.head.append(policy);
}

/** Answers we already have, so a page that was open before is shown at once. */
const answers = new Map<string, Promise<unknown>>();

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Sends a request with the login token. Throws an ApiError if it fails. */
export async function send(
  service: keyof typeof URLS,
  method: "GET" | "POST" | "PUT",
  path: string,
  body?: unknown,
): Promise<Response> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(URLS[service] + path, { method, headers, body: JSON.stringify(body) });
  } catch {
    throw new ApiError(0, "The server does not answer. Please try again in a moment.");
  } finally {
    // A login or a change makes the answers old. Speech and feedback change nothing we remember.
    if (method !== "GET" && service !== "speech" && service !== "instructor") answers.clear();
  }
  if (response.ok) return response;

  if (response.status === 401 && token) {
    // The token has expired.
    clearLogin();
    window.location.assign("/login");
  }
  throw new ApiError(response.status, await readError(response));
}

/** Loads something once and remembers the answer, until data is changed. */
export function getJson<T>(service: keyof typeof URLS, path: string): Promise<T> {
  const key = URLS[service] + path;
  const known = answers.get(key);
  if (known) return known as Promise<T>;

  const answer = sendJson<T>(service, "GET", path);
  answers.set(key, answer);
  // An error is not remembered, so "Try again" really tries again.
  answer.catch(() => answers.delete(key));
  return answer;
}

export async function sendJson<T>(...args: Parameters<typeof send>): Promise<T> {
  const response = await send(...args);
  return (await response.json()) as T;
}

/** Returns null instead of an error if there is nothing yet. */
export async function nullIfMissing<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

async function readError(response: Response): Promise<string> {
  const data: { detail?: unknown } = await response.json().catch(() => ({}));
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data.detail)) {
    // FastAPI returns a list of the wrong fields.
    return data.detail
      .map(({ loc, msg }: { loc: string[]; msg: string }) => {
        const field = loc.length > 1 ? `${String(loc.at(-1)).replaceAll("_", " ")}: ` : "";
        return field + msg.replace("Value error, ", "");
      })
      .join(". ");
  }
  return "Something went wrong. Please try again.";
}

export const errorText = (error: unknown): string =>
  error instanceof Error ? error.message : "Something went wrong. Please try again.";
