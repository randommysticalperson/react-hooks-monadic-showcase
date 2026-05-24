import { useState, useCallback, useEffect } from "react";

export type AsyncStatus = "idle" | "pending" | "success" | "error";

export interface UseAsyncReturn<T> {
  /** Execute the async function */
  execute: () => Promise<void>;
  /** Current status */
  status: AsyncStatus;
  /** Resolved value (only set when status === "success") */
  value: T | undefined;
  /** Error (only set when status === "error") */
  error: Error | undefined;
}

/**
 * useAsync<T>
 *
 * Manages the full lifecycle of an async function with typed states.
 *
 * @param asyncFn - The async function to execute
 * @param immediate - If true, executes immediately on mount (default: false)
 *
 * @example
 * ```tsx
 * import { useAsync } from "@monadic-showcase/react-hooks-collection";
 *
 * function DataFetcher() {
 *   const { execute, status, value, error } = useAsync(
 *     () => fetch("/api/data").then(r => r.json()),
 *     false
 *   );
 *
 *   return (
 *     <>
 *       <button onClick={execute} disabled={status === "pending"}>
 *         {status === "pending" ? "Loading…" : "Fetch"}
 *       </button>
 *       {status === "success" && <pre>{JSON.stringify(value)}</pre>}
 *       {status === "error" && <p>Error: {error?.message}</p>}
 *     </>
 *   );
 * }
 * ```
 */
export function useAsync<T>(
  asyncFn: () => Promise<T>,
  immediate = false
): UseAsyncReturn<T> {
  const [status, setStatus] = useState<AsyncStatus>("idle");
  const [value, setValue] = useState<T | undefined>(undefined);
  const [error, setError] = useState<Error | undefined>(undefined);

  const execute = useCallback(async () => {
    setStatus("pending");
    setValue(undefined);
    setError(undefined);
    try {
      const result = await asyncFn();
      setValue(result);
      setStatus("success");
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      setStatus("error");
    }
  }, [asyncFn]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { execute, status, value, error };
}
