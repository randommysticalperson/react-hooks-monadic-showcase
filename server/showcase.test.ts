import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

describe("showcase.hooks", () => {
  it("list returns all 8 hooks", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const hooks = await caller.showcase.hooks.list();
    expect(hooks).toHaveLength(8);
    expect(hooks[0]).toMatchObject({
      id: expect.any(String),
      name: expect.any(String),
      category: expect.any(String),
      packageName: expect.any(String),
    });
  });

  it("byId returns correct hook", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const hook = await caller.showcase.hooks.byId({ id: "use-debounce" });
    expect(hook).not.toBeNull();
    expect(hook?.name).toBe("useDebounce");
  });

  it("byId returns null for unknown id", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const hook = await caller.showcase.hooks.byId({ id: "non-existent" });
    expect(hook).toBeNull();
  });

  it("byCategory filters correctly", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const browserHooks = await caller.showcase.hooks.byCategory({ category: "Browser" });
    expect(browserHooks.length).toBeGreaterThan(0);
    browserHooks.forEach((h) => expect(h.category).toBe("Browser"));
  });
});

describe("showcase.components", () => {
  it("list returns all 5 components", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const components = await caller.showcase.components.list();
    expect(components).toHaveLength(5);
  });

  it("byType=immutable returns 2 components", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const immutable = await caller.showcase.components.byType({ type: "immutable" });
    expect(immutable).toHaveLength(2);
    immutable.forEach((c) => expect(c.type).toBe("immutable"));
  });

  it("byType=monadic returns 3 components", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const monadic = await caller.showcase.components.byType({ type: "monadic" });
    expect(monadic).toHaveLength(3);
    monadic.forEach((c) => expect(c.type).toBe("monadic"));
  });
});

describe("showcase.demoData", () => {
  it("stats returns correct counts", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const stats = await caller.showcase.demoData.stats();
    expect(stats.totalHooks).toBe(8);
    expect(stats.totalComponents).toBe(5);
    expect(stats.immutableComponents).toBe(2);
    expect(stats.monadicComponents).toBe(3);
    expect(stats.categories).toBeInstanceOf(Array);
    expect(stats.categories.length).toBeGreaterThan(0);
  });

  it("items returns default 10 items", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const items = await caller.showcase.demoData.items();
    expect(items).toHaveLength(10);
  });

  it("items respects limit parameter", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const items = await caller.showcase.demoData.items({ limit: 5 });
    expect(items).toHaveLength(5);
  });
});

describe("showcase.packages", () => {
  it("list returns 3 packages", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const packages = await caller.showcase.packages.list();
    expect(packages).toHaveLength(3);
  });

  it("packages have correct names", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const packages = await caller.showcase.packages.list();
    const names = packages.map((p) => p.name);
    expect(names).toContain("@monadic-showcase/immutable-components");
    expect(names).toContain("@monadic-showcase/monadic-components");
    expect(names).toContain("@monadic-showcase/react-hooks-collection");
  });

  it("each package has required fields", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const packages = await caller.showcase.packages.list();
    packages.forEach((pkg) => {
      expect(pkg.name).toMatch(/^@monadic-showcase\//);
      expect(pkg.version).toBe("1.0.0");
      expect(pkg.main).toBe("./dist/index.js");
      expect(pkg.types).toBe("./dist/index.d.ts");
    });
  });
});
