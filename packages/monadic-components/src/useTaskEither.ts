import { useState, useCallback, useEffect } from "react";
import * as TE from "fp-ts/TaskEither";
import * as E from "fp-ts/Either";
import { AsyncState } from "./TaskEitherComponent";

/**
 * useTaskEither<Err, A>
 *
 * React hook that manages the execution lifecycle of an fp-ts TaskEither.
 * Returns the current AsyncState and an execute function to trigger the task.
 *
 * @param task - The fp-ts TaskEither to execute
 * @param immediate - If true, executes the task immediately on mount (default: false)
 *
 * @example
 * ```tsx
 * import { useTaskEither } from "@monadic-showcase/monadic-components";
 * import * as TE from "fp-ts/TaskEither";
 * import { pipe } from "fp-ts/function";
 *
 * const fetchUser = (id: string) =>
 *   pipe(
 *     TE.tryCatch(
 *       () => fetch(`/api/users/${id}`).then(r => r.json()),
 *       (err) => `Network error: ${err}`
 *     ),
 *     TE.filterOrElse(
 *       (data): data is User => "id" in data,
 *       () => "Invalid user shape"
 *     )
 *   );
 *
 * function UserProfile({ id }: { id: string }) {
 *   const { state, execute, isLoading } = useTaskEither(fetchUser(id), true);
 *
 *   if (isLoading) return <Spinner />;
 *   if (state._tag === "failure") return <Error message={state.error} />;
 *   if (state._tag === "success") return <Profile user={state.value} />;
 *   return null;
 * }
 * ```
 */
export function useTaskEither<Err, A>(
  task: TE.TaskEither<Err, A>,
  immediate = false
) {
  const [state, setState] = useState<AsyncState<Err, A>>(AsyncState.pending());

  const execute = useCallback(async () => {
    setState(AsyncState.pending());
    const result = await task();
    if (E.isRight(result)) {
      setState(AsyncState.success(result.right));
    } else {
      setState(AsyncState.failure(result.left));
    }
  }, [task]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    state,
    execute,
    isLoading: state._tag === "pending",
    isSuccess: state._tag === "success",
    isFailure: state._tag === "failure",
    value: state._tag === "success" ? state.value : undefined,
    error: state._tag === "failure" ? state.error : undefined,
  };
}
