import { useState, useCallback } from "react";
import * as O from "fp-ts/Option";
import * as E from "fp-ts/Either";
import * as TE from "fp-ts/TaskEither";
import { pipe, flow } from "fp-ts/function";
import { CodeSnippet } from "@/components/CodeSnippet";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, Loader2, GitBranch, Info } from "lucide-react";

// ─── Option Component ─────────────────────────────────────────────────────────

interface OptionComponentProps<A> {
  value: O.Option<A>;
  onSome: (a: A) => React.ReactNode;
  onNone: () => React.ReactNode;
}

function OptionComponent<A>({ value, onSome, onNone }: OptionComponentProps<A>) {
  return (
    <div className="relative">
      {O.isSome(value) ? (
        <div className="flex items-start gap-2">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[oklch(0.68_0.20_160/0.12)] border border-[oklch(0.68_0.20_160/0.25)] text-xs font-mono text-[oklch(0.75_0.18_160)] shrink-0">
            <CheckCircle2 className="w-3 h-3" />
            Some
          </div>
          <div className="flex-1">{onSome(value.value)}</div>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-muted/50 border border-border/50 text-xs font-mono text-muted-foreground">
            <XCircle className="w-3 h-3" />
            None
          </div>
          <div>{onNone()}</div>
        </div>
      )}
    </div>
  );
}

// ─── Either Component ─────────────────────────────────────────────────────────

interface EitherComponentProps<E, A> {
  value: E.Either<E, A>;
  onRight: (a: A) => React.ReactNode;
  onLeft: (e: E) => React.ReactNode;
}

function EitherComponent<Err, A>({ value, onRight, onLeft }: EitherComponentProps<Err, A>) {
  return (
    <div className="relative">
      {E.isRight(value) ? (
        <div className="flex items-start gap-2">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[oklch(0.68_0.20_160/0.12)] border border-[oklch(0.68_0.20_160/0.25)] text-xs font-mono text-[oklch(0.75_0.18_160)] shrink-0">
            <CheckCircle2 className="w-3 h-3" />
            Right
          </div>
          <div className="flex-1">{onRight(value.right)}</div>
        </div>
      ) : (
        <div className="flex items-start gap-2">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[oklch(0.60_0.22_25/0.12)] border border-[oklch(0.60_0.22_25/0.25)] text-xs font-mono text-[oklch(0.70_0.20_25)] shrink-0">
            <XCircle className="w-3 h-3" />
            Left
          </div>
          <div className="flex-1">{onLeft(value.left)}</div>
        </div>
      )}
    </div>
  );
}

// ─── TaskEither Component ─────────────────────────────────────────────────────

type AsyncState<E, A> =
  | { _tag: "pending" }
  | { _tag: "success"; value: A }
  | { _tag: "failure"; error: E };

interface TaskEitherComponentProps<Err, A> {
  state: AsyncState<Err, A>;
  onPending: () => React.ReactNode;
  onSuccess: (a: A) => React.ReactNode;
  onFailure: (e: Err) => React.ReactNode;
}

function TaskEitherComponent<Err, A>({
  state,
  onPending,
  onSuccess,
  onFailure,
}: TaskEitherComponentProps<Err, A>) {
  if (state._tag === "pending") return <>{onPending()}</>;
  if (state._tag === "success") return <>{onSuccess(state.value)}</>;
  return <>{onFailure(state.error)}</>;
}

// ─── Code Samples ─────────────────────────────────────────────────────────────

const OPTION_CODE = `import * as O from "fp-ts/Option";
import { pipe } from "fp-ts/function";

// OptionComponent: renders fp-ts Option<A> as Some or None
interface OptionComponentProps<A> {
  value: O.Option<A>;
  onSome: (a: A) => React.ReactNode;
  onNone: () => React.ReactNode;
}

function OptionComponent<A>({ value, onSome, onNone }: OptionComponentProps<A>) {
  return O.isSome(value) ? <>{onSome(value.value)}</> : <>{onNone()}</>;
}

// pipe() chains transformations without nesting
const result = pipe(
  O.fromNullable(getUserInput()),   // string | null → Option<string>
  O.map(s => s.trim()),             // Option<string> → Option<string>
  O.filter(s => s.length > 0),      // Option<string> → Option<string>
  O.map(s => s.toUpperCase()),      // Option<string> → Option<string>
  O.getOrElse(() => "DEFAULT")      // Option<string> → string
);

// flow() creates a reusable pipeline (point-free style)
const processInput = flow(
  O.fromNullable<string>,
  O.map(s => s.trim()),
  O.filter(s => s.length > 0),
  O.map(s => s.toUpperCase()),
  O.getOrElse(() => "DEFAULT")
);`;

const EITHER_CODE = `import * as E from "fp-ts/Either";
import { pipe } from "fp-ts/function";

// EitherComponent: renders fp-ts Either<Error, A>
// Right = success path, Left = error path
interface EitherComponentProps<Err, A> {
  value: E.Either<Err, A>;
  onRight: (a: A) => React.ReactNode;
  onLeft: (e: Err) => React.ReactNode;
}

function EitherComponent<Err, A>({ value, onRight, onLeft }: EitherComponentProps<Err, A>) {
  return E.isRight(value) ? <>{onRight(value.right)}</> : <>{onLeft(value.left)}</>;
}

// Parse and validate with Either
const parseAge = (input: string): E.Either<string, number> =>
  pipe(
    E.tryCatch(
      () => parseInt(input, 10),
      () => "Not a valid number"
    ),
    E.filterOrElse(n => !isNaN(n), () => "Parsed NaN"),
    E.filterOrElse(n => n >= 0,   () => "Must be non-negative"),
    E.filterOrElse(n => n <= 150, () => "Must be ≤ 150")
  );

// Chain multiple Either operations
const processUser = (raw: unknown) =>
  pipe(
    E.fromNullable("Missing input")(raw),
    E.chain(v => typeof v === "string" ? E.right(v) : E.left("Not a string")),
    E.map(s => s.trim()),
    E.filterOrElse(s => s.length > 0, () => "Empty string")
  );`;

const TASK_EITHER_CODE = `import * as TE from "fp-ts/TaskEither";
import { pipe } from "fp-ts/function";

// TaskEither = Task<Either<E, A>> — async operation that may fail
// Perfect for API calls, file reads, database queries

type AsyncState<E, A> =
  | { _tag: "pending" }
  | { _tag: "success"; value: A }
  | { _tag: "failure"; error: E };

function TaskEitherComponent<E, A>({ state, onPending, onSuccess, onFailure }) {
  if (state._tag === "pending")  return onPending();
  if (state._tag === "success")  return onSuccess(state.value);
  return onFailure(state.error);
}

// Usage: fetch with TaskEither
const fetchUser = (id: string): TE.TaskEither<string, User> =>
  pipe(
    TE.tryCatch(
      () => fetch(\`/api/users/\${id}\`).then(r => r.json()),
      (err) => \`Network error: \${err}\`
    ),
    TE.filterOrElse(
      (data): data is User => "id" in data,
      () => "Invalid user shape"
    )
  );

// Compose multiple async operations
const pipeline = pipe(
  fetchUser("123"),
  TE.chain(user => fetchUserPosts(user.id)),
  TE.map(posts => posts.filter(p => p.published)),
  TE.mapLeft(err => \`Pipeline failed: \${err}\`)
);

// Execute: TaskEither is lazy — call () to run
const result = await pipeline();`;

const PIPE_FLOW_CODE = `import { pipe, flow } from "fp-ts/function";
import * as O from "fp-ts/Option";
import * as A from "fp-ts/Array";

// pipe: applies a value through a sequence of functions
// Each function receives the output of the previous one
const result = pipe(
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],   // initial value
  A.filter(n => n % 2 === 0),          // [2, 4, 6, 8, 10]
  A.map(n => n * n),                   // [4, 16, 36, 64, 100]
  A.reduce(0, (acc, n) => acc + n)     // 220
);

// flow: creates a NEW function from a sequence of functions
// Useful for point-free style and reusable pipelines
const sumOfSquaresOfEvens = flow(
  A.filter<number>(n => n % 2 === 0),
  A.map(n => n * n),
  A.reduce(0, (acc: number, n: number) => acc + n)
);

// Reuse the pipeline
const r1 = sumOfSquaresOfEvens([1, 2, 3, 4, 5]);   // 20
const r2 = sumOfSquaresOfEvens([10, 20, 30]);        // 1400

// Compose with Option for safe operations
const safeHead = flow(
  A.head,                              // A[] → Option<A>
  O.map((n: number) => n * 2),         // Option<number>
  O.getOrElse(() => 0)                 // number
);`;

// ─── Main Tab ─────────────────────────────────────────────────────────────────

export default function MonadicTab() {
  // Option demo
  const [optionInput, setOptionInput] = useState("hello world");
  const [showNone, setShowNone] = useState(false);

  const optionValue: O.Option<string> = showNone
    ? O.none
    : O.fromNullable(optionInput || null);

  const pipeResult = pipe(
    optionValue,
    O.map((s) => s.trim()),
    O.filter((s) => s.length > 0),
    O.map((s) => s.toUpperCase()),
    O.getOrElse(() => "DEFAULT")
  );

  // Either demo
  const [ageInput, setAgeInput] = useState("25");

  const parseAge = useCallback(
    (input: string): E.Either<string, number> =>
      pipe(
        E.tryCatch(
          () => {
            const n = parseInt(input, 10);
            if (isNaN(n)) throw new Error("NaN");
            return n;
          },
          () => "Not a valid number"
        ),
        E.filterOrElse((n) => n >= 0, () => "Must be non-negative"),
        E.filterOrElse((n) => n <= 150, () => "Must be ≤ 150")
      ),
    []
  );

  const eitherValue = parseAge(ageInput);

  // TaskEither demo
  const [taskState, setTaskState] = useState<AsyncState<string, { id: string; name: string; score: number }>>({
    _tag: "pending",
  });
  const [taskRunning, setTaskRunning] = useState(false);
  const [shouldFail, setShouldFail] = useState(false);

  const runTask = useCallback(async () => {
    setTaskRunning(true);
    setTaskState({ _tag: "pending" });

    const task: TE.TaskEither<string, { id: string; name: string; score: number }> = pipe(
      TE.tryCatch(
        () =>
          new Promise<{ id: string; name: string; score: number }>((resolve, reject) =>
            setTimeout(
              () =>
                shouldFail
                  ? reject(new Error("Simulated network failure"))
                  : resolve({ id: "usr_42", name: "Alice", score: 98 }),
              1200
            )
          ),
        (err) => `TaskEither failed: ${err instanceof Error ? err.message : String(err)}`
      )
    );

    const result = await task();
    setTaskRunning(false);

    if (E.isRight(result)) {
      setTaskState({ _tag: "success", value: result.right });
    } else {
      setTaskState({ _tag: "failure", error: result.left });
    }
  }, [shouldFail]);

  // pipe/flow demo
  const [pipeNumbers, setPipeNumbers] = useState("1,2,3,4,5,6,7,8,9,10");
  const nums = pipeNumbers
    .split(",")
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => !isNaN(n));
  const pipeDemo = pipe(
    nums,
    (arr) => arr.filter((n) => n % 2 === 0),
    (arr) => arr.map((n) => n * n),
    (arr) => arr.reduce((acc, n) => acc + n, 0)
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Monadic Components</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Composable React components using{" "}
            <a
              href="https://gcanti.github.io/fp-ts/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              fp-ts
            </a>{" "}
            — Option, Either, TaskEither with pipe and flow.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground px-3 py-1.5 rounded-full border border-border/50 bg-secondary/30">
          <Info className="w-3.5 h-3.5" />
          <span>fp-ts v2 · 5 patterns</span>
        </div>
      </div>

      {/* Option */}
      <section className="space-y-4">
        <SectionHeader color="primary" title="OptionComponent<A>" badge="Option<A>" />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <DemoPanel title="Live Demo" indicator="primary" size={optionInput.length}>
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={optionInput}
                  onChange={(e) => setOptionInput(e.target.value)}
                  disabled={showNone}
                  placeholder="Enter a value..."
                  className="flex-1 px-3 py-2 text-sm rounded-lg bg-input border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 disabled:opacity-40 transition-colors"
                />
                <button
                  onClick={() => setShowNone((v) => !v)}
                  className={cn(
                    "px-3 py-2 text-sm rounded-lg border font-medium transition-all duration-150 active:scale-[0.97]",
                    showNone
                      ? "bg-muted border-border text-muted-foreground"
                      : "bg-secondary border-border/50 text-foreground hover:bg-secondary/80"
                  )}
                >
                  {showNone ? "→ Some" : "→ None"}
                </button>
              </div>

              <div className="rounded-lg bg-secondary/30 border border-border/50 p-3 space-y-2">
                <div className="text-xs text-muted-foreground font-mono mb-2">
                  O.fromNullable(input)
                </div>
                <OptionComponent
                  value={optionValue}
                  onSome={(s) => (
                    <span className="text-sm font-mono text-foreground">
                      &quot;{s}&quot;
                    </span>
                  )}
                  onNone={() => (
                    <span className="text-sm text-muted-foreground italic">
                      No value present
                    </span>
                  )}
                />
              </div>

              <div className="rounded-lg bg-secondary/30 border border-border/50 p-3">
                <div className="text-xs text-muted-foreground font-mono mb-2">
                  pipe(value, O.map(trim), O.filter(nonEmpty), O.map(toUpper), O.getOrElse)
                </div>
                <div className="text-sm font-mono text-primary font-semibold">{pipeResult}</div>
              </div>
            </div>
          </DemoPanel>
          <CodeSnippet code={OPTION_CODE} language="typescript" title="OptionComponent.tsx" maxHeight="420px" />
        </div>
      </section>

      {/* Either */}
      <section className="space-y-4">
        <SectionHeader color="accent" title="EitherComponent<E, A>" badge="Either<E, A>" />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <DemoPanel title="Live Demo" indicator="accent">
            <div className="space-y-4">
              <div className="flex gap-2 items-center">
                <label className="text-sm text-muted-foreground whitespace-nowrap">Age input:</label>
                <input
                  type="text"
                  value={ageInput}
                  onChange={(e) => setAgeInput(e.target.value)}
                  placeholder="Enter age..."
                  className="flex-1 px-3 py-2 text-sm rounded-lg bg-input border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 transition-colors"
                />
              </div>

              <div className="rounded-lg bg-secondary/30 border border-border/50 p-3 space-y-2">
                <div className="text-xs text-muted-foreground font-mono mb-2">
                  parseAge(input) → Either&lt;string, number&gt;
                </div>
                <EitherComponent
                  value={eitherValue}
                  onRight={(n) => (
                    <div className="text-sm font-mono">
                      Valid age: <span className="text-[oklch(0.75_0.18_160)] font-bold">{n}</span>
                    </div>
                  )}
                  onLeft={(err) => (
                    <div className="text-sm font-mono text-[oklch(0.70_0.20_25)]">{err}</div>
                  )}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                {["-5", "25", "200", "abc", "0", "150"].map((v) => (
                  <button
                    key={v}
                    onClick={() => setAgeInput(v)}
                    className={cn(
                      "px-2 py-1.5 rounded-md border font-mono transition-all duration-100 active:scale-[0.97]",
                      ageInput === v
                        ? "bg-primary/10 border-primary/30 text-primary"
                        : "bg-secondary/30 border-border/50 text-muted-foreground hover:text-foreground hover:border-border"
                    )}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </DemoPanel>
          <CodeSnippet code={EITHER_CODE} language="typescript" title="EitherComponent.tsx" maxHeight="420px" />
        </div>
      </section>

      {/* TaskEither */}
      <section className="space-y-4">
        <SectionHeader color="chart-2" title="TaskEitherComponent<E, A>" badge="TaskEither<E, A>" />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <DemoPanel title="Live Demo" indicator="chart-2">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shouldFail}
                    onChange={(e) => setShouldFail(e.target.checked)}
                    className="rounded border-border"
                  />
                  Simulate failure
                </label>
                <button
                  onClick={runTask}
                  disabled={taskRunning}
                  className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-60 transition-all duration-150 active:scale-[0.97]"
                >
                  {taskRunning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Running…
                    </>
                  ) : (
                    <>
                      <GitBranch className="w-4 h-4" />
                      Run TaskEither
                    </>
                  )}
                </button>
              </div>

              <div className="rounded-lg bg-secondary/30 border border-border/50 p-3 min-h-[80px] flex items-center">
                <TaskEitherComponent
                  state={taskState}
                  onPending={() => (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="font-mono">Awaiting task execution…</span>
                    </div>
                  )}
                  onSuccess={(data) => (
                    <div className="space-y-1 fade-up">
                      <div className="flex items-center gap-1.5 text-xs font-mono text-[oklch(0.75_0.18_160)] mb-2">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        TaskEither resolved → Right
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {Object.entries(data).map(([k, v]) => (
                          <div key={k} className="rounded bg-[oklch(0.68_0.20_160/0.08)] border border-[oklch(0.68_0.20_160/0.2)] px-2 py-1.5">
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{k}</div>
                            <div className="text-xs font-mono text-foreground font-semibold">{String(v)}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  onFailure={(err) => (
                    <div className="flex items-start gap-2 fade-up">
                      <XCircle className="w-4 h-4 text-[oklch(0.70_0.20_25)] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-mono text-[oklch(0.70_0.20_25)] mb-0.5">
                          TaskEither resolved → Left
                        </div>
                        <div className="text-sm font-mono text-foreground">{err}</div>
                      </div>
                    </div>
                  )}
                />
              </div>
            </div>
          </DemoPanel>
          <CodeSnippet code={TASK_EITHER_CODE} language="typescript" title="TaskEitherComponent.tsx" maxHeight="420px" />
        </div>
      </section>

      {/* pipe / flow */}
      <section className="space-y-4">
        <SectionHeader color="chart-4" title="pipe() and flow()" badge="function composition" />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <DemoPanel title="Interactive pipe() Demo">
            <div className="space-y-4">
              <div className="flex gap-2 items-center">
                <label className="text-sm text-muted-foreground whitespace-nowrap">Numbers:</label>
                <input
                  type="text"
                  value={pipeNumbers}
                  onChange={(e) => setPipeNumbers(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm rounded-lg bg-input border border-border/50 text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50 transition-colors"
                />
              </div>
              <div className="space-y-2 text-sm font-mono">
                <PipeStep label="Input" value={`[${nums.join(", ")}]`} />
                <PipeStep label="filter(n % 2 === 0)" value={`[${nums.filter((n) => n % 2 === 0).join(", ")}]`} />
                <PipeStep label="map(n => n²)" value={`[${nums.filter((n) => n % 2 === 0).map((n) => n * n).join(", ")}]`} />
                <PipeStep label="reduce(sum)" value={String(pipeDemo)} highlight />
              </div>
            </div>
          </DemoPanel>
          <CodeSnippet code={PIPE_FLOW_CODE} language="typescript" title="pipe-flow.ts" maxHeight="420px" />
        </div>
      </section>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeader({
  color,
  title,
  badge,
}: {
  color: string;
  title: string;
  badge: string;
}) {
  const colorMap: Record<string, string> = {
    primary: "bg-primary",
    accent: "bg-accent",
    "chart-2": "bg-[oklch(0.70_0.18_200)]",
    "chart-4": "bg-[oklch(0.72_0.18_50)]",
  };
  return (
    <div className="flex items-center gap-2">
      <div className={cn("w-1 h-5 rounded-full", colorMap[color] ?? "bg-primary")} />
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <span className="badge-info text-xs px-2 py-0.5 rounded-full font-mono">{badge}</span>
    </div>
  );
}

function DemoPanel({
  title,
  indicator,
  children,
  size,
}: {
  title: string;
  indicator?: string;
  children: React.ReactNode;
  size?: number;
}) {
  const dotColor: Record<string, string> = {
    primary: "bg-primary",
    accent: "bg-accent",
    "chart-2": "bg-[oklch(0.70_0.18_200)]",
    "chart-4": "bg-[oklch(0.72_0.18_50)]",
  };
  return (
    <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
      <div className="px-4 py-3 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{title}</span>
        {indicator && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <div className={cn("w-1.5 h-1.5 rounded-full pulse-dot", dotColor[indicator] ?? "bg-primary")} />
            {size !== undefined && <span>length: {size}</span>}
          </div>
        )}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function PipeStep({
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
        "flex items-center gap-3 px-3 py-2 rounded-lg border",
        highlight
          ? "bg-primary/10 border-primary/30"
          : "bg-secondary/30 border-border/50"
      )}
    >
      <span className="text-muted-foreground text-xs w-40 shrink-0">{label}</span>
      <span className="text-foreground text-xs">→</span>
      <span className={cn("text-xs", highlight ? "text-primary font-bold" : "text-foreground")}>
        {value}
      </span>
    </div>
  );
}
