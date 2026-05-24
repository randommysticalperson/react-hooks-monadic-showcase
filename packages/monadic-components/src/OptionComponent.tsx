import React from "react";
import * as O from "fp-ts/Option";

/**
 * Props for OptionComponent<A>
 */
export interface OptionComponentProps<A> {
  /** The fp-ts Option<A> value to render */
  value: O.Option<A>;
  /** Render function for the Some case */
  onSome: (a: A) => React.ReactNode;
  /** Render function for the None case */
  onNone: () => React.ReactNode;
}

/**
 * OptionComponent<A>
 *
 * Renders an fp-ts Option<A> value as a React component.
 * Provides a type-safe, declarative alternative to null/undefined checks.
 *
 * @example
 * ```tsx
 * import { OptionComponent } from "@monadic-showcase/monadic-components";
 * import * as O from "fp-ts/Option";
 *
 * function UserName({ userId }: { userId: string | null }) {
 *   const name = O.fromNullable(userId);
 *
 *   return (
 *     <OptionComponent
 *       value={name}
 *       onSome={(id) => <span>User: {id}</span>}
 *       onNone={() => <span>Anonymous</span>}
 *     />
 *   );
 * }
 * ```
 */
export function OptionComponent<A>({
  value,
  onSome,
  onNone,
}: OptionComponentProps<A>): React.ReactElement {
  return <>{O.isSome(value) ? onSome(value.value) : onNone()}</>;
}

OptionComponent.displayName = "OptionComponent";
