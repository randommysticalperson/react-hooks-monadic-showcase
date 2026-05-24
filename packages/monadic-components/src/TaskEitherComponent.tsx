import React from "react";
import * as TE from "fp-ts/TaskEither";
import * as E from "fp-ts/Either";

/**
 * Discriminated union representing the state of an async TaskEither operation
 */
export type AsyncState<Err, A> =
  | { readonly _tag: "pending" }
  | { readonly _tag: "success"; readonly value: A }
  | { readonly _tag: "failure"; readonly error: Err };

export const AsyncState = {
  pending: <Err, A>(): AsyncState<Err, A> => ({ _tag: "pending" }),
  success: <Err, A>(value: A): AsyncState<Err, A> => ({ _tag: "success", value }),
  failure: <Err, A>(error: Err): AsyncState<Err, A> => ({ _tag: "failure", error }),
};

/**
 * Props for TaskEitherComponent<Err, A>
 */
export interface TaskEitherComponentProps<Err, A> {
  /** Current async state */
  state: AsyncState<Err, A>;
  /** Render function for the pending state */
  onPending: () => React.ReactNode;
  /** Render function for the success state */
  onSuccess: (a: A) => React.ReactNode;
  /** Render function for the failure state */
  onFailure: (e: Err) => React.ReactNode;
}

/**
 * TaskEitherComponent<Err, A>
 *
 * Renders an AsyncState<Err, A> derived from a fp-ts TaskEither execution.
 * Use with the `useTaskEither` hook for complete async lifecycle management.
 *
 * @example
 * ```tsx
 * import { TaskEitherComponent, useTaskEither } from "@monadic-showcase/monadic-components";
 * import * as TE from "fp-ts/TaskEither";
 *
 * const fetchUser = (id: string) =>
 *   TE.tryCatch(
 *     () => fetch(`/api/users/${id}`).then(r => r.json()),
 *     (err) => `Failed: ${err}`
 *   );
 *
 * function UserCard({ id }: { id: string }) {
 *   const { state, execute } = useTaskEither(fetchUser(id));
 *
 *   return (
 *     <TaskEitherComponent
 *       state={state}
 *       onPending={() => <Spinner />}
 *       onSuccess={(user) => <div>{user.name}</div>}
 *       onFailure={(err) => <div style={{ color: "red" }}>{err}</div>}
 *     />
 *   );
 * }
 * ```
 */
export function TaskEitherComponent<Err, A>({
  state,
  onPending,
  onSuccess,
  onFailure,
}: TaskEitherComponentProps<Err, A>): React.ReactElement {
  if (state._tag === "pending") return <>{onPending()}</>;
  if (state._tag === "success") return <>{onSuccess(state.value)}</>;
  return <>{onFailure(state.error)}</>;
}

TaskEitherComponent.displayName = "TaskEitherComponent";
