import { useState, useCallback } from "react";
import { List } from "immutable";
import { CodeSnippet } from "@/components/CodeSnippet";
import { cn } from "@/lib/utils";
import { Plus, Trash2, ArrowRight, ArrowLeft, Layers, Hash, Info } from "lucide-react";
import { trpc } from "@/lib/trpc";

// ─── Immutable List Component ────────────────────────────────────────────────

interface ImmutableListProps<T> {
  items: List<T>;
  renderItem: (item: T, index: number) => React.ReactNode;
  onAdd?: (item: T) => void;
  onRemove?: (index: number) => void;
  className?: string;
}

function ImmutableListComponent<T>({
  items,
  renderItem,
  onRemove,
  className,
}: ImmutableListProps<T>) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {items.size === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">
          <Layers className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p>Empty list</p>
        </div>
      ) : (
        items.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between px-3 py-2 rounded-lg bg-secondary/50 border border-border/50 group transition-all duration-150 hover:border-primary/30 hover:bg-secondary fade-up"
            style={{ animationDelay: `${index * 30}ms` }}
          >
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-mono text-muted-foreground w-5 text-right">{index}</span>
              <div className="w-px h-3 bg-border" />
              <span className="text-sm text-foreground">{renderItem(item, index)}</span>
            </div>
            {onRemove && (
              <button
                onClick={() => onRemove(index)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded text-muted-foreground hover:text-destructive transition-all duration-150"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )).toArray()
      )}
    </div>
  );
}

// ─── Immutable Queue Component ────────────────────────────────────────────────

interface ImmutableQueueProps<T> {
  queue: List<T>;
  renderItem: (item: T) => React.ReactNode;
  className?: string;
}

function ImmutableQueueComponent<T>({
  queue,
  renderItem,
  className,
}: ImmutableQueueProps<T>) {
  return (
    <div className={cn("flex items-center gap-2 flex-wrap", className)}>
      {queue.size === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm w-full">
          <Hash className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p>Empty queue</p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono px-2 py-1 rounded bg-primary/10 border border-primary/20">
            <ArrowRight className="w-3 h-3 text-primary" />
            <span className="text-primary">FRONT</span>
          </div>
          {queue.map((item, index) => (
            <div
              key={index}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-mono transition-all fade-up",
                index === 0
                  ? "bg-primary/10 border-primary/30 text-primary font-semibold"
                  : "bg-secondary/50 border-border/50 text-foreground"
              )}
              style={{ animationDelay: `${index * 40}ms` }}
            >
              {renderItem(item)}
            </div>
          )).toArray()}
          <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono px-2 py-1 rounded bg-muted/50 border border-border/50">
            <ArrowLeft className="w-3 h-3" />
            <span>BACK</span>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Code Samples ─────────────────────────────────────────────────────────────

const LIST_CODE = `import { List } from "immutable";
import { useState } from "react";

// ImmutableList: a React component backed by Immutable.js List
// Structural sharing means mutations create new versions, not copies

interface ImmutableListProps<T> {
  items: List<T>;
  renderItem: (item: T, index: number) => React.ReactNode;
  onRemove?: (index: number) => void;
}

function ImmutableList<T>({ items, renderItem, onRemove }: ImmutableListProps<T>) {
  return (
    <div>
      {items.map((item, index) => (
        <div key={index} className="list-item">
          {renderItem(item, index)}
          {onRemove && <button onClick={() => onRemove(index)}>Remove</button>}
        </div>
      )).toArray()}
    </div>
  );
}

// Usage: state is always an Immutable List
function Demo() {
  const [items, setItems] = useState(List<string>(["alpha", "beta"]));

  const add = (val: string) =>
    setItems(prev => prev.push(val));          // returns new List

  const remove = (i: number) =>
    setItems(prev => prev.delete(i));          // returns new List

  const update = (i: number, val: string) =>
    setItems(prev => prev.set(i, val));        // returns new List

  return <ImmutableList items={items} renderItem={s => s} onRemove={remove} />;
}`;

const QUEUE_CODE = `import { List } from "immutable";
import { useState } from "react";

// ImmutableQueue: FIFO queue backed by Immutable.js List
// enqueue → push to back, dequeue → shift from front

interface ImmutableQueueProps<T> {
  queue: List<T>;
  renderItem: (item: T) => React.ReactNode;
}

function ImmutableQueue<T>({ queue, renderItem }: ImmutableQueueProps<T>) {
  return (
    <div className="queue-container">
      <span className="label">FRONT →</span>
      {queue.map((item, i) => (
        <div key={i} className="queue-item">{renderItem(item)}</div>
      )).toArray()}
      <span className="label">← BACK</span>
    </div>
  );
}

// Usage
function QueueDemo() {
  const [queue, setQueue] = useState(List<string>());

  // O(1) amortized — Immutable.js uses persistent data structures
  const enqueue = (val: string) =>
    setQueue(prev => prev.push(val));

  const dequeue = () =>
    setQueue(prev => prev.shift());           // removes front element

  const peek = () => queue.first(undefined);  // non-destructive

  return (
    <>
      <ImmutableQueue queue={queue} renderItem={s => s} />
      <button onClick={() => enqueue("new-item")}>Enqueue</button>
      <button onClick={dequeue}>Dequeue</button>
      <p>Peek: {peek()}</p>
    </>
  );
}`;

// ─── Main Tab ─────────────────────────────────────────────────────────────────

export default function ImmutableTab() {
  const { data: components } = trpc.showcase.components.byType.useQuery({ type: "immutable" });

  // List demo state
  const [listItems, setListItems] = useState<List<string>>(
    List(["alpha", "beta", "gamma", "delta"])
  );
  const [listInput, setListInput] = useState("");

  const addToList = useCallback(() => {
    if (!listInput.trim()) return;
    setListItems((prev) => prev.push(listInput.trim()));
    setListInput("");
  }, [listInput]);

  const removeFromList = useCallback((index: number) => {
    setListItems((prev) => prev.delete(index));
  }, []);

  // Queue demo state
  const [queue, setQueue] = useState<List<string>>(List(["task-1", "task-2", "task-3"]));
  const [queueInput, setQueueInput] = useState("");
  const [lastDequeued, setLastDequeued] = useState<string | null>(null);

  const enqueue = useCallback(() => {
    if (!queueInput.trim()) return;
    setQueue((prev) => prev.push(queueInput.trim()));
    setQueueInput("");
  }, [queueInput]);

  const dequeue = useCallback(() => {
    const front = queue.first(undefined);
    if (front !== undefined) {
      setLastDequeued(front);
      setQueue((prev) => prev.shift());
    }
  }, [queue]);

  const peek = queue.first(undefined);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Immutable Components</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            React components backed by{" "}
            <a
              href="https://immutable-js.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Immutable.js
            </a>{" "}
            — persistent data structures with structural sharing.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground px-3 py-1.5 rounded-full border border-border/50 bg-secondary/30">
          <Info className="w-3.5 h-3.5" />
          <span>immutable v5 · {components?.length ?? 2} components</span>
        </div>
      </div>

      {/* ImmutableList Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 rounded-full bg-primary" />
          <h3 className="text-lg font-semibold text-foreground">ImmutableList&lt;T&gt;</h3>
          <span className="badge-info text-xs px-2 py-0.5 rounded-full font-mono">List</span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {/* Live Demo */}
          <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Live Demo</span>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="w-1.5 h-1.5 rounded-full bg-[oklch(0.68_0.20_160)] pulse-dot" />
                <span>size: {listItems.size}</span>
              </div>
            </div>
            <div className="p-4 space-y-4">
              {/* Add input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={listInput}
                  onChange={(e) => setListInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addToList()}
                  placeholder="Add item..."
                  className="flex-1 px-3 py-2 text-sm rounded-lg bg-input border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 transition-colors"
                />
                <button
                  onClick={addToList}
                  disabled={!listInput.trim()}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 active:scale-[0.97]"
                >
                  <Plus className="w-4 h-4" />
                  Push
                </button>
              </div>

              {/* List display */}
              <ImmutableListComponent
                items={listItems}
                renderItem={(item) => <span className="font-mono">{item}</span>}
                onRemove={removeFromList}
              />

              {/* Metadata */}
              <div className="flex items-center gap-4 pt-2 border-t border-border/50 text-xs text-muted-foreground font-mono">
                <span>List.size = {listItems.size}</span>
                <span>first = {listItems.first("—")}</span>
                <span>last = {listItems.last("—")}</span>
              </div>
            </div>
          </div>

          {/* Code Preview */}
          <CodeSnippet
            code={LIST_CODE}
            language="typescript"
            title="ImmutableList.tsx"
            maxHeight="460px"
          />
        </div>
      </section>

      {/* ImmutableQueue Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 rounded-full bg-accent" />
          <h3 className="text-lg font-semibold text-foreground">ImmutableQueue&lt;T&gt;</h3>
          <span className="badge-info text-xs px-2 py-0.5 rounded-full font-mono">FIFO Queue</span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {/* Live Demo */}
          <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Live Demo</span>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="w-1.5 h-1.5 rounded-full bg-accent pulse-dot" />
                <span>size: {queue.size}</span>
              </div>
            </div>
            <div className="p-4 space-y-4">
              {/* Controls */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={queueInput}
                  onChange={(e) => setQueueInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && enqueue()}
                  placeholder="Enqueue item..."
                  className="flex-1 px-3 py-2 text-sm rounded-lg bg-input border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 transition-colors"
                />
                <button
                  onClick={enqueue}
                  disabled={!queueInput.trim()}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 active:scale-[0.97]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Enqueue
                </button>
                <button
                  onClick={dequeue}
                  disabled={queue.size === 0}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg bg-secondary text-secondary-foreground font-medium hover:bg-secondary/80 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 active:scale-[0.97] border border-border/50"
                >
                  <ArrowRight className="w-4 h-4" />
                  Dequeue
                </button>
              </div>

              {/* Queue display */}
              <ImmutableQueueComponent
                queue={queue}
                renderItem={(item) => <>{item}</>}
              />

              {/* Metadata */}
              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-border/50">
                <MetaCard label="Peek (front)" value={peek ?? "—"} />
                <MetaCard label="Queue size" value={String(queue.size)} />
                <MetaCard
                  label="Last dequeued"
                  value={lastDequeued ?? "—"}
                  highlight={!!lastDequeued}
                />
              </div>
            </div>
          </div>

          {/* Code Preview */}
          <CodeSnippet
            code={QUEUE_CODE}
            language="typescript"
            title="ImmutableQueue.tsx"
            maxHeight="460px"
          />
        </div>
      </section>

      {/* Why Immutable.js */}
      <section className="rounded-xl border border-border/50 bg-secondary/10 p-5">
        <h4 className="text-sm font-semibold text-foreground mb-3">
          Why Immutable.js for React Components?
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-muted-foreground">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-foreground uppercase tracking-wider">
              Structural Sharing
            </div>
            <p>
              New versions of collections share unchanged subtrees with previous versions — O(log n)
              updates instead of O(n) copies.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold text-foreground uppercase tracking-wider">
              Reference Equality
            </div>
            <p>
              Unchanged data produces the same reference, enabling cheap{" "}
              <code className="text-primary font-mono text-xs">React.memo</code> and{" "}
              <code className="text-primary font-mono text-xs">useMemo</code> comparisons.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold text-foreground uppercase tracking-wider">
              Type Safety
            </div>
            <p>
              Full TypeScript generics:{" "}
              <code className="text-primary font-mono text-xs">List&lt;T&gt;</code>,{" "}
              <code className="text-primary font-mono text-xs">Map&lt;K, V&gt;</code>,{" "}
              <code className="text-primary font-mono text-xs">Set&lt;T&gt;</code> — no runtime
              surprises.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function MetaCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-lg px-3 py-2 border text-xs font-mono",
        highlight
          ? "bg-primary/10 border-primary/30 text-primary"
          : "bg-secondary/30 border-border/50 text-muted-foreground"
      )}
    >
      <div className="text-[10px] uppercase tracking-wider mb-0.5 opacity-70">{label}</div>
      <div className="font-semibold text-foreground truncate">{value}</div>
    </div>
  );
}
