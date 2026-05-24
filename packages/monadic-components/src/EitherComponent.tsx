import React from "react";
import * as E from "fp-ts/Either";

/**
 * Props for EitherComponent<Err, A>
 */
export interface EitherComponentProps<Err, A> {
  /** The fp-ts Either<Err, A> value to render */
  value: E.Either<Err, A>;
  /** Render function for the Right (success) case */
  onRight: (a: A) => React.ReactNode;
  /** Render function for the Left (error) case */
  onLeft: (e: Err) => React.ReactNode;
}

/**
 * EitherComponent<Err, A>
 *
 * Renders an fp-ts Either<Err, A> value as a React component.
 * Right = success path, Left = error path.
 *
 * @example
 * ```tsx
 * import { EitherComponent } from "@monadic-showcase/monadic-components";
 * import * as E from "fp-ts/Either";
 * import { pipe } from "fp-ts/function";
 *
 * const parseAge = (s: string): E.Either<string, number> =>
 *   pipe(
 *     E.tryCatch(() => parseInt(s, 10), () => "Not a number"),
 *     E.filterOrElse(n => n >= 0, () => "Must be non-negative")
 *   );
 *
 * function AgeDisplay({ input }: { input: string }) {
 *   return (
 *     <EitherComponent
 *       value={parseAge(input)}
 *       onRight={(age) => <span>Valid age: {age}</span>}
 *       onLeft={(err) => <span style={{ color: "red" }}>{err}</span>}
 *     />
 *   );
 * }
 * ```
 */
export function EitherComponent<Err, A>({
  value,
  onRight,
  onLeft,
}: EitherComponentProps<Err, A>): React.ReactElement {
  return <>{E.isRight(value) ? onRight(value.right) : onLeft(value.left)}</>;
}

EitherComponent.displayName = "EitherComponent";
