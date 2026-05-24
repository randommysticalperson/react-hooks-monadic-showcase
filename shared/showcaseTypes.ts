export interface HookMeta {
  id: string;
  name: string;
  description: string;
  category: string;
  packageName: string;
  importPath: string;
  tags: string[];
}

export interface ComponentMeta {
  id: string;
  name: string;
  description: string;
  type: "immutable" | "monadic";
  pattern: string;
  exportedAs: string;
  packageName: string;
}

export interface DemoItem {
  id: string;
  title: string;
  value: string | number;
  category: string;
  createdAt: number;
}

export interface PackageMeta {
  name: string;
  version: string;
  description: string;
  keywords: string[];
  main: string;
  types: string;
  exports: Record<string, string>;
}
