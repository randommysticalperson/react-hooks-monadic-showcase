import { useState, useEffect, useCallback, useRef } from "react";
import {
  useDebounce,
  useThrottle,
  useStorage,
  useWindowSize,
  useHover,
  useToggle,
  useMediaQuery,
  useClickOutside,
  useAsync,
} from "@custom-react-hooks/all";
import { CodeSnippet } from "@/components/CodeSnippet";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";
import { Zap, Search, Tag, ChevronDown, ChevronUp } from "lucide-react";

// ─── Individual Hook Playgrounds ──────────────────────────────────────────────

function UseDebouncePlayground() {
  const [input, setInput] = useState("type something...");
  const [debouncedValue, setDebouncedValue] = useState(input);
  const [renderCount, setRenderCount] = useState(0);

  // useDebounce takes a callback + delay and returns [debouncedFn, cancel]
  const [debouncedUpdate] = useDebounce((val: string) => {
    setDebouncedValue(val);
    setRenderCount((c) => c + 1);
  }, 500);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    debouncedUpdate(e.target.value);
  };

  return (
    <PlaygroundShell
      name="useDebounce"
      description="Debounces a callback — fires only after the specified wait time has elapsed since the last call."
      code={`import { useDebounce } from "@custom-react-hooks/all";

function SearchInput() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  // useDebounce wraps a callback — returns [debouncedFn, cancel]
  const [debouncedSearch] = useDebounce(
    (q: string) => fetchResults(q).then(setResults),
    500
  );

  return (
    <input
      value={query}
      onChange={e => {
        setQuery(e.target.value);
        debouncedSearch(e.target.value); // fires 500ms after last keystroke
      }}
    />
  );
}`}
      badge="Performance"
    >
      <div className="space-y-3">
        <input
          type="text"
          value={input}
          onChange={handleChange}
          className="w-full px-3 py-2 text-sm rounded-lg bg-input border border-border/50 text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 transition-colors"
          placeholder="Type to see debounce..."
        />
        <div className="grid grid-cols-2 gap-2">
          <ValueCard label="Live value" value={input} />
          <ValueCard label="Debounced (500ms)" value={debouncedValue} highlight />
        </div>
        <div className="text-xs text-muted-foreground font-mono">
          Debounced fires: {renderCount}
        </div>
      </div>
    </PlaygroundShell>
  );
}

function UseStoragePlayground() {
  // useStorage(key, defaultValue, 'local' | 'session') returns [value, setValue]
  const [stored, setStored] = useStorage<string>(
    "showcase-demo-value",
    "Hello, localStorage!"
  );

  return (
    <PlaygroundShell
      name="useStorage"
      description="Persists state to localStorage (or sessionStorage) and syncs across tabs."
      code={`import { useStorage } from "@custom-react-hooks/all";

function ThemePreference() {
  // Third arg: 'local' (default) | 'session'
  const [theme, setTheme] = useStorage<"dark" | "light">(
    "app-theme",
    "dark"
  );

  return (
    <>
      <p>Current: {theme}</p>
      <button onClick={() => setTheme("light")}>Light</button>
      <button onClick={() => setTheme("dark")}>Dark</button>
    </>
  );
}`}
      badge="Storage"
    >
      <div className="space-y-3">
        <input
          type="text"
          value={stored ?? ""}
          onChange={(e) => setStored(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg bg-input border border-border/50 text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 transition-colors"
          placeholder="Edit to persist..."
        />
        <div className="flex gap-2">
          <button
            onClick={() => setStored("Reset value")}
            className="px-3 py-1.5 text-xs rounded-lg bg-secondary border border-border/50 text-foreground hover:bg-secondary/80 transition-all active:scale-[0.97]"
          >
            Set default
          </button>
          <button
            onClick={() => setStored(null as unknown as string)}
            className="px-3 py-1.5 text-xs rounded-lg bg-destructive/10 border border-destructive/20 text-[oklch(0.70_0.20_25)] hover:bg-destructive/20 transition-all active:scale-[0.97]"
          >
            Clear
          </button>
        </div>
        <ValueCard label="localStorage['showcase-demo-value']" value={stored ?? "(empty)"} highlight />
      </div>
    </PlaygroundShell>
  );
}

function UseWindowSizePlayground() {
  const { width, height } = useWindowSize();

  return (
    <PlaygroundShell
      name="useWindowSize"
      description="Tracks window dimensions and updates on resize."
      code={`import { useWindowSize } from "@custom-react-hooks/all";

function ResponsiveLayout() {
  const { width, height } = useWindowSize();

  const breakpoint =
    width < 640 ? "sm" :
    width < 1024 ? "md" : "lg";

  return (
    <div>
      <p>Viewport: {width} × {height}</p>
      <p>Breakpoint: {breakpoint}</p>
    </div>
  );
}`}
      badge="Browser"
    >
      <div className="grid grid-cols-2 gap-2">
        <ValueCard label="Width" value={`${width}px`} highlight />
        <ValueCard label="Height" value={`${height}px`} highlight />
        <ValueCard
          label="Breakpoint"
          value={width < 640 ? "sm" : width < 1024 ? "md" : "lg"}
        />
        <ValueCard label="Aspect ratio" value={`${(width / height).toFixed(2)}`} />
      </div>
      <p className="text-xs text-muted-foreground mt-2">Resize the window to see updates.</p>
    </PlaygroundShell>
  );
}

function UseHoverPlayground() {
  // useHover() returns { ref, isHovered } — no argument needed
  const { ref, isHovered } = useHover<HTMLDivElement>();

  return (
    <PlaygroundShell
      name="useHover"
      description="Tracks whether the mouse is hovering over an element."
      code={`import { useHover } from "@custom-react-hooks/all";

function HoverCard() {
  // Returns { ref, isHovered } — attach ref to the target element
  const { ref, isHovered } = useHover<HTMLDivElement>();

  return (
    <div ref={ref} style={{ background: isHovered ? "blue" : "gray" }}>
      {isHovered ? "Hovering!" : "Hover me"}
    </div>
  );
}`}
      badge="Events"
    >
      <div
        ref={ref}
        className={cn(
          "rounded-xl border-2 p-6 text-center cursor-default transition-all duration-200 select-none",
          isHovered
            ? "border-primary bg-primary/10 text-primary"
            : "border-border/50 bg-secondary/20 text-muted-foreground"
        )}
      >
        <div className="text-2xl mb-1">{isHovered ? "🎯" : "👆"}</div>
        <div className="text-sm font-medium">
          {isHovered ? "Hovering!" : "Hover over me"}
        </div>
      </div>
      <ValueCard label="isHovered" value={String(isHovered)} highlight={isHovered} />
    </PlaygroundShell>
  );
}

function UseTogglePlayground() {
  // useToggle returns { value, toggle, setTrue, setFalse } — not an array
  const { value: isOn, toggle, setTrue, setFalse } = useToggle(false);

  return (
    <PlaygroundShell
      name="useToggle"
      description="Manages a boolean toggle state with a toggle function."
      code={`import { useToggle } from "@custom-react-hooks/all";

function ToggleButton() {
  // Returns { value, toggle, setTrue, setFalse }
  const { value: isOpen, toggle, setTrue, setFalse } = useToggle(false);

  return (
    <>
      <button onClick={toggle}>
        {isOpen ? "Close" : "Open"}
      </button>
      <button onClick={setFalse}>Force close</button>
      {isOpen && <Modal />}
    </>
  );
}`}
      badge="State"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <button
            onClick={toggle}
            className={cn(
              "relative w-12 h-6 rounded-full transition-all duration-200",
              isOn ? "bg-primary" : "bg-secondary border border-border"
            )}
          >
            <div
              className={cn(
                "absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-200",
                isOn ? "left-6" : "left-0.5"
              )}
            />
          </button>
          <span className="text-sm text-foreground font-medium">{isOn ? "ON" : "OFF"}</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={setTrue}
            className="px-3 py-1.5 text-xs rounded-lg bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 transition-all active:scale-[0.97]"
          >
            Force ON
          </button>
          <button
            onClick={setFalse}
            className="px-3 py-1.5 text-xs rounded-lg bg-secondary border border-border/50 text-muted-foreground hover:text-foreground transition-all active:scale-[0.97]"
          >
            Force OFF
          </button>
        </div>
        <ValueCard label="value" value={String(isOn)} highlight={isOn} />
      </div>
    </PlaygroundShell>
  );
}

function UseMediaQueryPlayground() {
  const isMobile = useMediaQuery("(max-width: 640px)");
  const isTablet = useMediaQuery("(min-width: 641px) and (max-width: 1023px)");
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  const prefersMotion = useMediaQuery("(prefers-reduced-motion: no-preference)");

  return (
    <PlaygroundShell
      name="useMediaQuery"
      description="Evaluates a CSS media query and returns whether it currently matches."
      code={`import { useMediaQuery } from "@custom-react-hooks/all";

function AdaptiveComponent() {
  const isMobile = useMediaQuery("(max-width: 640px)");
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");

  return (
    <div className={isMobile ? "stack" : "row"}>
      {prefersDark ? <DarkContent /> : <LightContent />}
    </div>
  );
}`}
      badge="Browser"
    >
      <div className="space-y-2">
        {[
          { label: "(max-width: 640px)", value: isMobile },
          { label: "(641px–1023px)", value: isTablet },
          { label: "(min-width: 1024px)", value: isDesktop },
          { label: "prefers-color-scheme: dark", value: prefersDark },
          { label: "prefers-reduced-motion", value: prefersMotion },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="flex items-center justify-between px-3 py-2 rounded-lg bg-secondary/30 border border-border/50 text-xs font-mono"
          >
            <span className="text-muted-foreground">{label}</span>
            <span className={value ? "text-[oklch(0.75_0.18_160)]" : "text-muted-foreground"}>
              {String(value)}
            </span>
          </div>
        ))}
      </div>
    </PlaygroundShell>
  );
}

function UseAsyncPlayground() {
  const [shouldFail, setShouldFail] = useState(false);
  const shouldFailRef = useRef(shouldFail);
  shouldFailRef.current = shouldFail;

  // useAsync(asyncFn, immediate?) returns { execute, status, value, error }
  const { execute, status, value, error: asyncError } = useAsync(
    () =>
      new Promise<string>((resolve, reject) =>
        setTimeout(
          () =>
            shouldFailRef.current
              ? reject(new Error("Async operation failed"))
              : resolve(`Fetched at ${new Date().toLocaleTimeString()}`),
          1000
        )
      ),
    false // don't run immediately
  );

  return (
    <PlaygroundShell
      name="useAsync"
      description="Handles async operations with loading, error, and data states."
      code={`import { useAsync } from "@custom-react-hooks/all";

function DataFetcher() {
  const { execute, status, value, error } = useAsync(
    () => fetch("/api/data").then(r => r.json()),
    false // don't run immediately
  );

  return (
    <>
      <button onClick={execute} disabled={status === "pending"}>
        {status === "pending" ? "Loading..." : "Fetch"}
      </button>
      {status === "success" && <pre>{JSON.stringify(value)}</pre>}
      {status === "error" && <p>Error: {error?.message}</p>}
    </>
  );
}`}
      badge="Async"
    >
      <div className="space-y-3">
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
            onClick={execute}
            disabled={status === "pending"}
            className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-all active:scale-[0.97]"
          >
            {status === "pending" ? "Running…" : "Execute async"}
          </button>
        </div>
        <div
          className={cn(
            "px-3 py-2 rounded-lg border text-xs font-mono",
            status === "success" && "bg-[oklch(0.68_0.20_160/0.08)] border-[oklch(0.68_0.20_160/0.25)] text-[oklch(0.75_0.18_160)]",
            status === "error" && "bg-[oklch(0.60_0.22_25/0.08)] border-[oklch(0.60_0.22_25/0.25)] text-[oklch(0.70_0.20_25)]",
            status === "pending" && "bg-secondary/30 border-border/50 text-muted-foreground",
            status === "idle" && "bg-secondary/20 border-border/30 text-muted-foreground"
          )}
        >
          {status === "idle" && "Idle — click Execute to run"}
          {status === "pending" && "⏳ Pending…"}
          {status === "success" && `✓ ${value}`}
          {status === "error" && `✗ ${asyncError instanceof Error ? asyncError.message : String(asyncError)}`}
        </div>
      </div>
    </PlaygroundShell>
  );
}

function UseClickOutsidePlayground() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // useClickOutside(refs, callback) — fires callback when click is outside
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  useClickOutside(dropdownRef as any, () => {
    if (isOpen) setIsOpen(false);
  });

  return (
    <PlaygroundShell
      name="useClickOutside"
      description="Detects clicks outside a referenced element."
      code={`import { useClickOutside } from "@custom-react-hooks/all";

function Dropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close when user clicks outside the dropdown
  useClickOutside(ref, () => setIsOpen(false));

  return (
    <div ref={ref}>
      <button onClick={() => setIsOpen(v => !v)}>Toggle</button>
      {isOpen && <div className="dropdown-menu">...</div>}
    </div>
  );
}`}
      badge="Events"
    >
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen((v) => !v)}
          className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-secondary border border-border/50 text-foreground hover:bg-secondary/80 transition-all active:scale-[0.97]"
        >
          {isOpen ? "Close dropdown" : "Open dropdown"}
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {isOpen && (
          <div className="absolute top-full left-0 mt-1 w-48 rounded-lg border border-border/50 bg-card shadow-xl z-10 overflow-hidden fade-up">
            {["Option A", "Option B", "Option C"].map((opt) => (
              <button
                key={opt}
                onClick={() => setIsOpen(false)}
                className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-secondary/50 transition-colors"
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        Click outside the dropdown to close it.
      </p>
    </PlaygroundShell>
  );
}

// ─── Main Tab ─────────────────────────────────────────────────────────────────

const HOOKS_LIST = [
  { id: "use-debounce", component: UseDebouncePlayground },
  { id: "use-local-storage", component: UseStoragePlayground },
  { id: "use-window-size", component: UseWindowSizePlayground },
  { id: "use-hover", component: UseHoverPlayground },
  { id: "use-toggle", component: UseTogglePlayground },
  { id: "use-media-query", component: UseMediaQueryPlayground },
  { id: "use-async", component: UseAsyncPlayground },
  { id: "use-click-outside", component: UseClickOutsidePlayground },
];

export default function HooksTab() {
  const { data: hooks } = trpc.showcase.hooks.list.useQuery();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = ["All", ...Array.from(new Set(hooks?.map((h) => h.category) ?? []))];

  const filteredHooks = HOOKS_LIST.filter((h) => {
    const meta = hooks?.find((m) => m.id === h.id);
    if (!meta) return true;
    const matchesSearch =
      !search ||
      meta.name.toLowerCase().includes(search.toLowerCase()) ||
      meta.description.toLowerCase().includes(search.toLowerCase()) ||
      meta.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = activeCategory === "All" || meta.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Hooks Gallery</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Interactive playgrounds sourced from{" "}
            <a
              href="https://github.com/djkepa/custom-react-hooks"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              djkepa/custom-react-hooks
            </a>
            .
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground px-3 py-1.5 rounded-full border border-border/50 bg-secondary/30">
          <Zap className="w-3.5 h-3.5" />
          <span>{hooks?.length ?? 8} hooks</span>
        </div>
      </div>

      {/* Search + filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hooks..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg bg-input border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 transition-colors"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg font-medium transition-all duration-150",
                activeCategory === cat
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "bg-secondary/30 text-muted-foreground border border-border/50 hover:text-foreground hover:border-border"
              )}
            >
              <Tag className="w-3 h-3" />
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Hooks grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 stagger-children">
        {filteredHooks.map(({ id, component: Component }) => (
          <Component key={id} />
        ))}
      </div>
    </div>
  );
}

// ─── Shared Sub-components ────────────────────────────────────────────────────

function PlaygroundShell({
  name,
  description,
  code,
  badge,
  children,
}: {
  name: string;
  description: string;
  code: string;
  badge: string;
  children: React.ReactNode;
}) {
  const [showCode, setShowCode] = useState(false);

  return (
    <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground font-mono">{name}</span>
          <span className="badge-info text-[10px] px-1.5 py-0.5 rounded-full">{badge}</span>
        </div>
        <button
          onClick={() => setShowCode((v) => !v)}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded hover:bg-secondary/50"
        >
          {showCode ? "Hide code" : "View code"}
        </button>
      </div>

      {/* Description */}
      <div className="px-4 pt-3 pb-0">
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>

      {/* Playground */}
      <div className="p-4">{children}</div>

      {/* Code */}
      {showCode && (
        <div className="border-t border-border/50">
          <CodeSnippet
            code={code}
            language="typescript"
            title={`${name}.tsx`}
            maxHeight="280px"
            showLineNumbers={false}
          />
        </div>
      )}
    </div>
  );
}

function ValueCard({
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
          ? "bg-primary/10 border-primary/30"
          : "bg-secondary/30 border-border/50"
      )}
    >
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">{label}</div>
      <div className={cn("font-semibold truncate", highlight ? "text-primary" : "text-foreground")}>
        {value}
      </div>
    </div>
  );
}
