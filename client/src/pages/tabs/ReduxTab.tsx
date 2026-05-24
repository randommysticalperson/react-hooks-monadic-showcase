import { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store, type RootState } from "@/store";
import {
  increment,
  decrement,
  reset,
  setStep,
  incrementByAmount,
} from "@/store/counterSlice";
import {
  addTodo,
  toggleTodo,
  removeTodo,
  setFilter,
  clearCompleted,
  selectFilteredTodos,
  selectFilter,
  selectTotalTodos,
} from "@/store/todoSlice";
import { useGetDemoItemsQuery } from "@/store/showcaseApi";
import { CodeSnippet } from "@/components/CodeSnippet";
import { cn } from "@/lib/utils";
import {
  Plus,
  Trash2,
  Check,
  RefreshCw,
  Minus,
  RotateCcw,
  Database,
  Loader2,
  AlertCircle,
  Eye,
} from "lucide-react";

// ─── Code Samples ─────────────────────────────────────────────────────────────

const SLICE_CODE = `import { createSlice, createEntityAdapter, PayloadAction, nanoid } from "@reduxjs/toolkit";

// createEntityAdapter: normalized state management with built-in CRUD
const todoAdapter = createEntityAdapter<Todo>({
  sortComparer: (a, b) => b.createdAt - a.createdAt,
});

export const todoSlice = createSlice({
  name: "todos",
  initialState: todoAdapter.getInitialState({ filter: "all" }),
  reducers: {
    // prepare callback: generate id + timestamp before reducer runs
    addTodo: {
      reducer: todoAdapter.addOne,
      prepare: (text: string, priority = "medium") => ({
        payload: { id: nanoid(), text, completed: false, priority, createdAt: Date.now() },
      }),
    },
    toggleTodo: (state, action: PayloadAction<string>) => {
      const todo = state.entities[action.payload];
      if (todo) todo.completed = !todo.completed;  // Immer: mutate safely
    },
    removeTodo: todoAdapter.removeOne,
    setFilter: (state, action) => { state.filter = action.payload; },
  },
});

// Adapter selectors: selectAll, selectById, selectTotal, selectIds
export const { selectAll: selectAllTodos } = todoAdapter.getSelectors(
  (state: RootState) => state.todos
);`;

const RTK_QUERY_CODE = `import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// createApi: declarative data fetching with caching, invalidation, polling
export const showcaseApi = createApi({
  reducerPath: "showcaseApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api/trpc/" }),
  tagTypes: ["DemoItems", "Stats"],
  endpoints: (builder) => ({
    getDemoItems: builder.query<DemoItem[], { limit?: number }>({
      query: ({ limit = 10 } = {}) => ({
        url: \`showcase.demoData.items?input=\${encodeURIComponent(JSON.stringify({ limit }))}\`,
      }),
      transformResponse: (res) => res.result.data,
      providesTags: ["DemoItems"],  // automatic cache invalidation
    }),
  }),
});

// Auto-generated hooks with loading/error/data states
export const { useGetDemoItemsQuery } = showcaseApi;

// Usage in component:
function DemoList() {
  const { data, isLoading, isFetching, refetch } = useGetDemoItemsQuery({ limit: 8 });
  if (isLoading) return <Spinner />;
  return data?.map(item => <Item key={item.id} {...item} />);
}`;

// ─── Counter Demo ─────────────────────────────────────────────────────────────

function CounterDemo() {
  const dispatch = useDispatch();
  const { value, step, history } = useSelector((s: RootState) => s.counter);
  const [customAmount, setCustomAmount] = useState("5");

  return (
    <div className="space-y-4">
      {/* Value display */}
      <div className="flex items-center justify-center">
        <div className="relative">
          <div className="text-6xl font-bold font-mono text-foreground tabular-nums transition-all duration-200">
            {value}
          </div>
          <div className="absolute -top-1 -right-6 text-xs text-muted-foreground font-mono">
            step:{step}
          </div>
        </div>
      </div>

      {/* History sparkline */}
      <div className="flex items-end gap-1 h-10 justify-center">
        {history.map((v, i) => {
          const max = Math.max(...history.map(Math.abs), 1);
          const h = Math.max(4, (Math.abs(v) / max) * 36);
          return (
            <div
              key={i}
              className={cn(
                "w-3 rounded-sm transition-all duration-200",
                i === history.length - 1 ? "bg-primary" : "bg-secondary",
                v < 0 ? "self-start" : "self-end"
              )}
              style={{ height: h }}
              title={String(v)}
            />
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={() => dispatch(decrement())}
          className="w-10 h-10 rounded-lg bg-secondary border border-border/50 text-foreground hover:bg-secondary/80 flex items-center justify-center transition-all duration-150 active:scale-[0.95]"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          onClick={() => dispatch(reset())}
          className="w-10 h-10 rounded-lg bg-secondary border border-border/50 text-muted-foreground hover:text-foreground flex items-center justify-center transition-all duration-150 active:scale-[0.95]"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={() => dispatch(increment())}
          className="w-10 h-10 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center transition-all duration-150 active:scale-[0.95]"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Step control */}
      <div className="flex items-center gap-2">
        <label className="text-xs text-muted-foreground whitespace-nowrap">Step:</label>
        <input
          type="range"
          min={1}
          max={10}
          value={step}
          onChange={(e) => dispatch(setStep(Number(e.target.value)))}
          className="flex-1 accent-primary"
        />
        <span className="text-xs font-mono text-foreground w-4">{step}</span>
      </div>

      {/* Custom amount */}
      <div className="flex gap-2">
        <input
          type="number"
          value={customAmount}
          onChange={(e) => setCustomAmount(e.target.value)}
          className="flex-1 px-3 py-1.5 text-sm rounded-lg bg-input border border-border/50 text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary/50 transition-colors"
        />
        <button
          onClick={() => dispatch(incrementByAmount(Number(customAmount)))}
          className="px-3 py-1.5 text-sm rounded-lg bg-secondary border border-border/50 text-foreground hover:bg-secondary/80 transition-all duration-150 active:scale-[0.97]"
        >
          Add custom
        </button>
      </div>
    </div>
  );
}

// ─── Todo Demo ────────────────────────────────────────────────────────────────

function TodoDemo() {
  const dispatch = useDispatch();
  const todos = useSelector(selectFilteredTodos);
  const filter = useSelector(selectFilter);
  const total = useSelector(selectTotalTodos);
  const [input, setInput] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");

  const completed = todos.filter((t) => t.completed).length;

  return (
    <div className="space-y-3">
      {/* Add todo */}
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && input.trim()) {
              dispatch(addTodo(input.trim(), priority));
              setInput("");
            }
          }}
          placeholder="Add a todo..."
          className="flex-1 px-3 py-2 text-sm rounded-lg bg-input border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 transition-colors"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
          className="px-2 py-2 text-xs rounded-lg bg-input border border-border/50 text-foreground focus:outline-none"
        >
          <option value="low">Low</option>
          <option value="medium">Med</option>
          <option value="high">High</option>
        </select>
        <button
          onClick={() => {
            if (input.trim()) {
              dispatch(addTodo(input.trim(), priority));
              setInput("");
            }
          }}
          disabled={!input.trim()}
          className="px-3 py-2 text-sm rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 transition-all duration-150 active:scale-[0.97]"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1">
        {(["all", "active", "completed"] as const).map((f) => (
          <button
            key={f}
            onClick={() => dispatch(setFilter(f))}
            className={cn(
              "px-3 py-1 text-xs rounded-md font-medium capitalize transition-all duration-150",
              filter === f
                ? "bg-primary/15 text-primary border border-primary/30"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
            )}
          >
            {f}
          </button>
        ))}
        <button
          onClick={() => dispatch(clearCompleted())}
          className="ml-auto px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-md transition-colors"
        >
          Clear done
        </button>
      </div>

      {/* Todo list */}
      <div className="space-y-1.5 max-h-52 overflow-y-auto">
        {todos.map((todo) => (
          <div
            key={todo.id}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/30 border border-border/50 group hover:border-primary/20 transition-all"
          >
            <button
              onClick={() => dispatch(toggleTodo(todo.id))}
              className={cn(
                "w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all",
                todo.completed
                  ? "bg-[oklch(0.68_0.20_160)] border-[oklch(0.68_0.20_160)]"
                  : "border-border/80 hover:border-primary/50"
              )}
            >
              {todo.completed && <Check className="w-2.5 h-2.5 text-white" />}
            </button>
            <span
              className={cn(
                "flex-1 text-sm",
                todo.completed ? "line-through text-muted-foreground" : "text-foreground"
              )}
            >
              {todo.text}
            </span>
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.5 rounded font-mono",
                todo.priority === "high" && "badge-error",
                todo.priority === "medium" && "badge-pending",
                todo.priority === "low" && "badge-info"
              )}
            >
              {todo.priority}
            </span>
            <button
              onClick={() => dispatch(removeTodo(todo.id))}
              className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-all"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      <div className="text-xs text-muted-foreground font-mono">
        {completed}/{total} completed
      </div>
    </div>
  );
}

// ─── RTK Query Demo ───────────────────────────────────────────────────────────

function RTKQueryDemo() {
  const [limit, setLimit] = useState(6);
  const { data, isLoading, isFetching, refetch, error } = useGetDemoItemsQuery({ limit });

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <label className="text-xs text-muted-foreground whitespace-nowrap">Limit:</label>
        <input
          type="range"
          min={2}
          max={12}
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
          className="flex-1 accent-primary"
        />
        <span className="text-xs font-mono text-foreground w-4">{limit}</span>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg bg-secondary border border-border/50 text-muted-foreground hover:text-foreground transition-all active:scale-[0.97]"
        >
          <RefreshCw className={cn("w-3 h-3", isFetching && "animate-spin")} />
          Refetch
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading from tRPC…
        </div>
      ) : error ? (
        <div className="flex items-center gap-2 text-sm text-[oklch(0.70_0.20_25)] py-4">
          <AlertCircle className="w-4 h-4" />
          Failed to load demo data
        </div>
      ) : (
        <div className="space-y-1.5 max-h-52 overflow-y-auto">
          {data?.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between px-3 py-2 rounded-lg bg-secondary/30 border border-border/50 text-xs font-mono"
            >
              <span className="text-muted-foreground">{item.id}</span>
              <span className="text-foreground font-semibold">{item.title}</span>
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded",
                  item.category === "alpha" && "badge-info",
                  item.category === "beta" && "badge-pending",
                  item.category === "gamma" && "badge-success"
                )}
              >
                {item.category}
              </span>
              <span className="text-primary">{item.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── State Inspector ──────────────────────────────────────────────────────────

function StateInspector() {
  const state = useSelector((s: RootState) => s);
  const [expanded, setExpanded] = useState<string[]>(["counter"]);

  const sections = [
    { key: "counter", label: "counter", data: state.counter },
    {
      key: "todos",
      label: "todos",
      data: {
        filter: state.todos.filter,
        ids: state.todos.ids,
        entities: state.todos.entities,
      },
    },
  ];

  return (
    <div className="space-y-2 font-mono text-xs">
      {sections.map(({ key, label, data }) => (
        <div key={key} className="rounded-lg border border-border/50 overflow-hidden">
          <button
            onClick={() =>
              setExpanded((prev) =>
                prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
              )
            }
            className="w-full flex items-center justify-between px-3 py-2 bg-secondary/30 hover:bg-secondary/50 transition-colors text-left"
          >
            <div className="flex items-center gap-2">
              <Eye className="w-3 h-3 text-primary" />
              <span className="text-primary">{label}</span>
            </div>
            <span className="text-muted-foreground">{expanded.includes(key) ? "▲" : "▼"}</span>
          </button>
          {expanded.includes(key) && (
            <div className="px-3 py-2 bg-[var(--code-bg)] overflow-x-auto">
              <pre className="text-[11px] text-[oklch(0.78_0.10_200)] leading-relaxed">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Main Tab ─────────────────────────────────────────────────────────────────

function ReduxTabInner() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Redux Toolkit</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            <a
              href="https://redux-toolkit.js.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              RTK
            </a>{" "}
            slices, entity adapters, RTK Query, and a live state inspector.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground px-3 py-1.5 rounded-full border border-border/50 bg-secondary/30">
          <Database className="w-3.5 h-3.5" />
          <span>@reduxjs/toolkit v2</span>
        </div>
      </div>

      {/* Counter + Todo side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
          <div className="px-4 py-3 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Counter Slice</span>
            <span className="badge-info text-xs px-2 py-0.5 rounded-full font-mono">createSlice</span>
          </div>
          <div className="p-4">
            <CounterDemo />
          </div>
        </div>

        <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
          <div className="px-4 py-3 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Todo Slice</span>
            <span className="badge-info text-xs px-2 py-0.5 rounded-full font-mono">createEntityAdapter</span>
          </div>
          <div className="p-4">
            <TodoDemo />
          </div>
        </div>
      </div>

      {/* Slice code */}
      <CodeSnippet code={SLICE_CODE} language="typescript" title="todoSlice.ts" maxHeight="320px" />

      {/* RTK Query + State Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
          <div className="px-4 py-3 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">RTK Query → tRPC</span>
            <span className="badge-success text-xs px-2 py-0.5 rounded-full font-mono">createApi</span>
          </div>
          <div className="p-4">
            <RTKQueryDemo />
          </div>
        </div>

        <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
          <div className="px-4 py-3 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Live State Inspector</span>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-1.5 h-1.5 rounded-full bg-primary pulse-dot" />
              <span>real-time</span>
            </div>
          </div>
          <div className="p-4">
            <StateInspector />
          </div>
        </div>
      </div>

      {/* RTK Query code */}
      <CodeSnippet code={RTK_QUERY_CODE} language="typescript" title="showcaseApi.ts" maxHeight="320px" />
    </div>
  );
}

export default function ReduxTab() {
  return (
    <Provider store={store}>
      <ReduxTabInner />
    </Provider>
  );
}
