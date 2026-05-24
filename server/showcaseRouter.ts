import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import type { HookMeta, ComponentMeta, DemoItem, PackageMeta } from "../shared/showcaseTypes";

const HOOKS: HookMeta[] = [
  {
    id: "use-debounce",
    name: "useDebounce",
    description: "Delays updating a value until after a specified wait time has elapsed since the last change.",
    category: "Performance",
    packageName: "@custom-react-hooks/use-debounce",
    importPath: "@custom-react-hooks/all",
    tags: ["debounce", "performance", "input"],
  },
  {
    id: "use-local-storage",
    name: "useLocalStorage",
    description: "Persists state to localStorage and synchronizes it across tabs and windows.",
    category: "Storage",
    packageName: "@custom-react-hooks/use-local-storage",
    importPath: "@custom-react-hooks/all",
    tags: ["storage", "persistence", "state"],
  },
  {
    id: "use-window-size",
    name: "useWindowSize",
    description: "Tracks the current window dimensions and updates on resize events.",
    category: "Browser",
    packageName: "@custom-react-hooks/use-window-size",
    importPath: "@custom-react-hooks/all",
    tags: ["window", "resize", "responsive"],
  },
  {
    id: "use-click-outside",
    name: "useClickOutside",
    description: "Detects clicks outside a referenced element, ideal for closing dropdowns and modals.",
    category: "Events",
    packageName: "@custom-react-hooks/use-click-outside",
    importPath: "@custom-react-hooks/all",
    tags: ["click", "outside", "events", "modal"],
  },
  {
    id: "use-hover",
    name: "useHover",
    description: "Tracks whether the mouse is currently hovering over a referenced element.",
    category: "Events",
    packageName: "@custom-react-hooks/use-hover",
    importPath: "@custom-react-hooks/all",
    tags: ["hover", "mouse", "events"],
  },
  {
    id: "use-toggle",
    name: "useToggle",
    description: "Manages a boolean toggle state with a convenient toggle function.",
    category: "State",
    packageName: "@custom-react-hooks/use-toggle",
    importPath: "@custom-react-hooks/all",
    tags: ["toggle", "boolean", "state"],
  },
  {
    id: "use-async",
    name: "useAsync",
    description: "Handles async operations with loading, error, and data states automatically.",
    category: "Async",
    packageName: "@custom-react-hooks/use-async",
    importPath: "@custom-react-hooks/all",
    tags: ["async", "promise", "loading", "error"],
  },
  {
    id: "use-media-query",
    name: "useMediaQuery",
    description: "Evaluates a CSS media query string and returns whether it currently matches.",
    category: "Browser",
    packageName: "@custom-react-hooks/use-media-query",
    importPath: "@custom-react-hooks/all",
    tags: ["media", "responsive", "css", "breakpoint"],
  },
];

const COMPONENTS: ComponentMeta[] = [
  {
    id: "immutable-list",
    name: "ImmutableList",
    description: "A React component backed by Immutable.js List, providing persistent, structural sharing for list data.",
    type: "immutable",
    pattern: "Immutable.js List",
    exportedAs: "ImmutableList",
    packageName: "@monadic-showcase/immutable-components",
  },
  {
    id: "immutable-queue",
    name: "ImmutableQueue",
    description: "A FIFO queue component built on Immutable.js List with enqueue/dequeue operations.",
    type: "immutable",
    pattern: "Immutable.js Queue",
    exportedAs: "ImmutableQueue",
    packageName: "@monadic-showcase/immutable-components",
  },
  {
    id: "option-component",
    name: "OptionComponent",
    description: "Renders fp-ts Option<A> values as Some or None branches with type-safe rendering.",
    type: "monadic",
    pattern: "fp-ts Option",
    exportedAs: "OptionComponent",
    packageName: "@monadic-showcase/monadic-components",
  },
  {
    id: "either-component",
    name: "EitherComponent",
    description: "Renders fp-ts Either<E, A> as Right (success) or Left (failure) branches.",
    type: "monadic",
    pattern: "fp-ts Either",
    exportedAs: "EitherComponent",
    packageName: "@monadic-showcase/monadic-components",
  },
  {
    id: "task-either-component",
    name: "TaskEitherComponent",
    description: "Handles async fp-ts TaskEither with pending, success, and failure rendering states.",
    type: "monadic",
    pattern: "fp-ts TaskEither",
    exportedAs: "TaskEitherComponent",
    packageName: "@monadic-showcase/monadic-components",
  },
];

const DEMO_ITEMS: DemoItem[] = Array.from({ length: 12 }, (_, i) => ({
  id: `item-${i + 1}`,
  title: `Demo Item ${i + 1}`,
  value: Math.floor(Math.random() * 1000),
  category: ["alpha", "beta", "gamma"][i % 3],
  createdAt: Date.now() - i * 86400000,
}));

const PACKAGES: PackageMeta[] = [
  {
    name: "@monadic-showcase/immutable-components",
    version: "1.0.0",
    description: "Immutable React components built with Immutable.js",
    keywords: ["react", "immutable", "immutable.js", "components", "list", "queue"],
    main: "./dist/index.js",
    types: "./dist/index.d.ts",
    exports: { ".": "./dist/index.js" },
  },
  {
    name: "@monadic-showcase/monadic-components",
    version: "1.0.0",
    description: "Monadic React components using fp-ts (Option, Either, TaskEither)",
    keywords: ["react", "fp-ts", "monadic", "option", "either", "functional"],
    main: "./dist/index.js",
    types: "./dist/index.d.ts",
    exports: { ".": "./dist/index.js" },
  },
  {
    name: "@monadic-showcase/react-hooks-collection",
    version: "1.0.0",
    description: "Curated React hooks collection for production use",
    keywords: ["react", "hooks", "custom-hooks", "typescript"],
    main: "./dist/index.js",
    types: "./dist/index.d.ts",
    exports: { ".": "./dist/index.js" },
  },
];

export const showcaseRouter = router({
  hooks: router({
    list: publicProcedure.query((): HookMeta[] => HOOKS),
    byId: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }): HookMeta | null => HOOKS.find((h) => h.id === input.id) ?? null),
    byCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(({ input }): HookMeta[] => HOOKS.filter((h) => h.category === input.category)),
  }),

  components: router({
    list: publicProcedure.query((): ComponentMeta[] => COMPONENTS),
    byType: publicProcedure
      .input(z.object({ type: z.enum(["immutable", "monadic"]) }))
      .query(({ input }): ComponentMeta[] => COMPONENTS.filter((c) => c.type === input.type)),
  }),

  demoData: router({
    items: publicProcedure
      .input(z.object({ limit: z.number().min(1).max(50).default(10) }).optional())
      .query(({ input }): DemoItem[] => DEMO_ITEMS.slice(0, input?.limit ?? 10)),
    stats: publicProcedure.query(() => ({
      totalHooks: HOOKS.length,
      totalComponents: COMPONENTS.length,
      immutableComponents: COMPONENTS.filter((c) => c.type === "immutable").length,
      monadicComponents: COMPONENTS.filter((c) => c.type === "monadic").length,
      categories: Array.from(new Set(HOOKS.map((h) => h.category))),
    })),
  }),

  packages: router({
    list: publicProcedure.query((): PackageMeta[] => PACKAGES),
  }),
});

export type ShowcaseRouter = typeof showcaseRouter;
