# @monadic-showcase/immutable-components

Immutable React components backed by [Immutable.js](https://immutable-js.com/) — `ImmutableList<T>` and `ImmutableQueue<T>`.

## Installation

```bash
# npm
npm install @monadic-showcase/immutable-components immutable

# pnpm
pnpm add @monadic-showcase/immutable-components immutable
```

## Components

### `ImmutableList<T>`

A React component backed by `Immutable.List<T>`. Leverages structural sharing for efficient re-renders.

```tsx
import { ImmutableList } from "@monadic-showcase/immutable-components";
import { List } from "immutable";
import { useState } from "react";

function App() {
  const [items, setItems] = useState(List(["alpha", "beta", "gamma"]));

  return (
    <ImmutableList
      items={items}
      renderItem={(item, i) => <span>{i}: {item}</span>}
      onRemove={(i) => setItems(prev => prev.delete(i))}
      emptyState={() => <p>No items</p>}
    />
  );
}
```

### `ImmutableQueue<T>`

A FIFO queue React component backed by `Immutable.List<T>`.

```tsx
import { ImmutableQueue, useImmutableQueue } from "@monadic-showcase/immutable-components";

function TaskQueue() {
  const { queue, enqueue, dequeue, peek, size } = useImmutableQueue<string>();

  return (
    <>
      <ImmutableQueue
        queue={queue}
        renderItem={(item, i) => (
          <div>{i === 0 ? "▶ " : "  "}{item}</div>
        )}
        emptyState={() => <p>Queue is empty</p>}
      />
      <button onClick={() => enqueue(`task-${size + 1}`)}>Enqueue</button>
      <button onClick={dequeue} disabled={size === 0}>Dequeue</button>
      <p>Peek: {peek() ?? "—"}</p>
    </>
  );
}
```

## API Reference

### `ImmutableList<T>` Props

| Prop | Type | Description |
|------|------|-------------|
| `items` | `List<T>` | The Immutable.js List |
| `renderItem` | `(item: T, index: number) => ReactNode` | Item renderer |
| `onRemove?` | `(index: number) => void` | Remove callback |
| `onAdd?` | `(item: T) => void` | Add callback |
| `className?` | `string` | CSS class |
| `emptyState?` | `() => ReactNode` | Empty state renderer |
| `keyExtractor?` | `(item: T, index: number) => string \| number` | Key function |

### `ImmutableQueue<T>` Props

| Prop | Type | Description |
|------|------|-------------|
| `queue` | `List<T>` | The Immutable.js List used as queue |
| `renderItem` | `(item: T, index: number) => ReactNode` | Item renderer |
| `className?` | `string` | CSS class |
| `emptyState?` | `() => ReactNode` | Empty state renderer |

### `useImmutableQueue<T>(initial?: T[])`

Returns `{ queue, enqueue, dequeue, peek, clear, size }`.

## License

MIT
