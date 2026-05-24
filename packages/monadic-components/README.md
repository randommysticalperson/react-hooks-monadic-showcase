# @monadic-showcase/monadic-components

Monadic React components using [fp-ts](https://gcanti.github.io/fp-ts/) — `OptionComponent<A>`, `EitherComponent<E, A>`, `TaskEitherComponent<E, A>`, and the `useTaskEither` hook.

## Installation

```bash
# npm
npm install @monadic-showcase/monadic-components fp-ts

# pnpm
pnpm add @monadic-showcase/monadic-components fp-ts
```

## Components

### `OptionComponent<A>`

Renders an `fp-ts Option<A>` value as React — type-safe alternative to null checks.

```tsx
import { OptionComponent } from "@monadic-showcase/monadic-components";
import * as O from "fp-ts/Option";
import { pipe } from "fp-ts/function";

function UserGreeting({ name }: { name: string | null }) {
  const optName = pipe(
    O.fromNullable(name),
    O.map(s => s.trim()),
    O.filter(s => s.length > 0)
  );

  return (
    <OptionComponent
      value={optName}
      onSome={(n) => <h1>Hello, {n}!</h1>}
      onNone={() => <h1>Hello, stranger!</h1>}
    />
  );
}
```

### `EitherComponent<Err, A>`

Renders an `fp-ts Either<Err, A>` — Right = success, Left = error.

```tsx
import { EitherComponent } from "@monadic-showcase/monadic-components";
import * as E from "fp-ts/Either";
import { pipe } from "fp-ts/function";

const parseAge = (s: string): E.Either<string, number> =>
  pipe(
    E.tryCatch(() => parseInt(s, 10), () => "Not a number"),
    E.filterOrElse(n => n >= 0, () => "Must be non-negative"),
    E.filterOrElse(n => n <= 150, () => "Must be ≤ 150")
  );

function AgeDisplay({ input }: { input: string }) {
  return (
    <EitherComponent
      value={parseAge(input)}
      onRight={(age) => <span className="success">Valid age: {age}</span>}
      onLeft={(err) => <span className="error">{err}</span>}
    />
  );
}
```

### `TaskEitherComponent<Err, A>` + `useTaskEither`

Manages async operations with full lifecycle states.

```tsx
import { TaskEitherComponent, useTaskEither } from "@monadic-showcase/monadic-components";
import * as TE from "fp-ts/TaskEither";

const fetchUser = (id: string) =>
  TE.tryCatch(
    () => fetch(`/api/users/${id}`).then(r => r.json()),
    (err) => `Failed: ${err}`
  );

function UserCard({ id }: { id: string }) {
  const { state, execute, isLoading } = useTaskEither(fetchUser(id));

  return (
    <>
      <button onClick={execute} disabled={isLoading}>Load User</button>
      <TaskEitherComponent
        state={state}
        onPending={() => <Spinner />}
        onSuccess={(user) => <div>{user.name}</div>}
        onFailure={(err) => <div className="error">{err}</div>}
      />
    </>
  );
}
```

## API Reference

### `OptionComponent<A>` Props

| Prop | Type | Description |
|------|------|-------------|
| `value` | `O.Option<A>` | The fp-ts Option value |
| `onSome` | `(a: A) => ReactNode` | Render for Some case |
| `onNone` | `() => ReactNode` | Render for None case |

### `EitherComponent<Err, A>` Props

| Prop | Type | Description |
|------|------|-------------|
| `value` | `E.Either<Err, A>` | The fp-ts Either value |
| `onRight` | `(a: A) => ReactNode` | Render for Right (success) |
| `onLeft` | `(e: Err) => ReactNode` | Render for Left (error) |

### `TaskEitherComponent<Err, A>` Props

| Prop | Type | Description |
|------|------|-------------|
| `state` | `AsyncState<Err, A>` | Current async state |
| `onPending` | `() => ReactNode` | Render for pending state |
| `onSuccess` | `(a: A) => ReactNode` | Render for success state |
| `onFailure` | `(e: Err) => ReactNode` | Render for failure state |

### `useTaskEither<Err, A>(task, immediate?)`

Returns `{ state, execute, isLoading, isSuccess, isFailure, value, error }`.

## License

MIT
