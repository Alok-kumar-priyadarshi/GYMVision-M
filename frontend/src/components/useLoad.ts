import { useCallback, useEffect, useState } from "react";

import { errorText } from "../api/client";

/** Loads data for a page. `load` must stay the same function between renders. */
export function useLoad<T>(load: () => Promise<T>) {
  const [result, setResult] = useState<{ data?: T; error?: string }>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isActive = true;
    load().then(
      (data) => isActive && setResult({ data }),
      (error: unknown) => isActive && setResult({ error: errorText(error) }),
    );
    return () => {
      isActive = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => {
    setResult({});
    setAttempt((n) => n + 1);
  }, []);
  return { ...result, reload };
}
