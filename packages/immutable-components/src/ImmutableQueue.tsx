import React from "react";
import { List } from "immutable";

/**
 * Props for ImmutableQueue<T>
 *
 * @template T - The type of items in the queue
 */
export interface ImmutableQueueProps<T> {
  /** The Immutable.js List used as the underlying queue storage */
  queue: List<T>;
  /** Render function for each queue item */
  renderItem: (item: T, index: number) => React.ReactNode;
  /** Optional CSS class name */
  className?: string;
  /** Optional empty state renderer */
  emptyState?: () => React.ReactNode;
}

/**
 * ImmutableQueue<T>
 *
 * A FIFO queue React component backed by Immutable.js List<T>.
 * - enqueue: `setQueue(prev => prev.push(item))`   — O(1) amortized
 * - dequeue: `setQueue(prev => prev.shift())`       — O(1) amortized
 * - peek:    `queue.first(undefined)`               — O(1), non-destructive
 *
 * @example
 * ```tsx
 * import { ImmutableQueue } from "@monadic-showcase/immutable-components";
 * import { List } from "immutable";
 * import { useState } from "react";
 *
 * function App() {
 *   const [queue, setQueue] = useState(List<string>());
 *
 *   const enqueue = (item: string) => setQueue(prev => prev.push(item));
 *   const dequeue = () => setQueue(prev => prev.shift());
 *   const peek = queue.first(undefined);
 *
 *   return (
 *     <>
 *       <ImmutableQueue queue={queue} renderItem={(item, i) => <span>{item}</span>} />
 *       <button onClick={() => enqueue("new-task")}>Enqueue</button>
 *       <button onClick={dequeue}>Dequeue</button>
 *       <p>Peek: {peek}</p>
 *     </>
 *   );
 * }
 * ```
 */
export function ImmutableQueue<T>({
  queue,
  renderItem,
  className,
  emptyState,
}: ImmutableQueueProps<T>): React.ReactElement {
  if (queue.size === 0) {
    return (
      <div className={className} role="list" aria-label="Empty queue">
        {emptyState ? emptyState() : <span>Empty queue</span>}
      </div>
    );
  }

  return (
    <ol
      className={className}
      role="list"
      aria-label={`Queue with ${queue.size} items`}
    >
      {queue
        .map((item, index) => (
          <li
            key={index}
            role="listitem"
            aria-label={index === 0 ? "Front of queue" : `Queue position ${index + 1}`}
          >
            {renderItem(item, index)}
          </li>
        ))
        .toArray()}
    </ol>
  );
}

ImmutableQueue.displayName = "ImmutableQueue";

/**
 * Utility hook for managing an ImmutableQueue state
 *
 * @example
 * ```tsx
 * const { queue, enqueue, dequeue, peek, clear } = useImmutableQueue<string>();
 * ```
 */
export function useImmutableQueue<T>(initial: T[] = []) {
  const [queue, setQueue] = React.useState<List<T>>(List(initial));

  const enqueue = React.useCallback((item: T) => {
    setQueue((prev) => prev.push(item));
  }, []);

  const dequeue = React.useCallback((): T | undefined => {
    const front = queue.first(undefined);
    setQueue((prev) => prev.shift());
    return front;
  }, [queue]);

  const peek = React.useCallback((): T | undefined => {
    return queue.first(undefined);
  }, [queue]);

  const clear = React.useCallback(() => {
    setQueue(List<T>());
  }, []);

  return { queue, enqueue, dequeue, peek, clear, size: queue.size };
}
