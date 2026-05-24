import React from "react";
import { List } from "immutable";

/**
 * Props for ImmutableList<T>
 *
 * @template T - The type of items in the list
 */
export interface ImmutableListProps<T> {
  /** The Immutable.js List backing this component */
  items: List<T>;
  /** Render function for each item */
  renderItem: (item: T, index: number) => React.ReactNode;
  /** Called when an item should be removed at the given index */
  onRemove?: (index: number) => void;
  /** Called when a new item should be added */
  onAdd?: (item: T) => void;
  /** Optional CSS class name */
  className?: string;
  /** Optional empty state renderer */
  emptyState?: () => React.ReactNode;
  /** Optional key extractor (defaults to index) */
  keyExtractor?: (item: T, index: number) => string | number;
}

/**
 * ImmutableList<T>
 *
 * A React component backed by Immutable.js List<T>.
 * Leverages structural sharing for efficient re-renders.
 *
 * @example
 * ```tsx
 * import { ImmutableList } from "@monadic-showcase/immutable-components";
 * import { List } from "immutable";
 * import { useState } from "react";
 *
 * function App() {
 *   const [items, setItems] = useState(List(["alpha", "beta", "gamma"]));
 *
 *   return (
 *     <ImmutableList
 *       items={items}
 *       renderItem={(item, i) => <span>{i}: {item}</span>}
 *       onRemove={(i) => setItems(prev => prev.delete(i))}
 *     />
 *   );
 * }
 * ```
 */
export function ImmutableList<T>({
  items,
  renderItem,
  onRemove,
  className,
  emptyState,
  keyExtractor,
}: ImmutableListProps<T>): React.ReactElement {
  if (items.size === 0) {
    return (
      <div className={className}>
        {emptyState ? emptyState() : <span>Empty list</span>}
      </div>
    );
  }

  return (
    <ul className={className} role="list">
      {items
        .map((item, index) => {
          const key = keyExtractor ? keyExtractor(item, index) : index;
          return (
            <li key={key} role="listitem">
              {renderItem(item, index)}
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  aria-label={`Remove item at index ${index}`}
                >
                  Remove
                </button>
              )}
            </li>
          );
        })
        .toArray()}
    </ul>
  );
}

ImmutableList.displayName = "ImmutableList";
