import { useState } from "react";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";
import {
  Layers,
  Box,
  GitBranch,
  Cuboid,
  Wallet,
  Zap,
  Github,
  Package,
  ExternalLink,
} from "lucide-react";
import HooksTab from "./tabs/HooksTab";
import ImmutableTab from "./tabs/ImmutableTab";
import MonadicTab from "./tabs/MonadicTab";
import ThreeDTab from "./tabs/ThreeDTab";
import WalletTab from "./tabs/WalletTab";
import ReduxTab from "./tabs/ReduxTab";

const TABS = [
  { id: "hooks", label: "Hooks", icon: Zap, description: "Custom React hooks gallery" },
  { id: "immutable", label: "Immutable Components", icon: Layers, description: "Immutable.js List & Queue" },
  { id: "monadic", label: "Monadic", icon: GitBranch, description: "fp-ts Option, Either, TaskEither" },
  { id: "3d", label: "3D", icon: Cuboid, description: "React Three Fiber + Drei" },
  { id: "wallet", label: "Wallet", icon: Wallet, description: "MetaMask React hooks" },
  { id: "redux", label: "Redux", icon: Box, description: "Redux Toolkit + RTK Query" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function ShowcaseDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>("hooks");
  const { data: stats } = trpc.showcase.demoData.stats.useQuery();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top header */}
      <header className="border-b border-border/50 bg-[oklch(0.11_0.006_240)] sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Package className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground leading-none">
                  React Hooks Monadic
                </div>
                <div className="text-xs text-muted-foreground leading-none mt-0.5">
                  Showcase & Package Library
                </div>
              </div>
            </div>

            {/* Stats */}
            {stats && (
              <div className="hidden md:flex items-center gap-6 text-xs text-muted-foreground">
                <StatBadge label="Hooks" value={stats.totalHooks} color="primary" />
                <StatBadge label="Components" value={stats.totalComponents} color="accent" />
                <StatBadge label="Packages" value={3} color="chart-3" />
              </div>
            )}

            {/* Links */}
            <div className="flex items-center gap-2">
              <a
                href="https://github.com/djkepa/custom-react-hooks"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2.5 py-1.5 rounded-md hover:bg-secondary"
              >
                <Github className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Source</span>
              </a>
              <a
                href="https://redux-toolkit.js.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2.5 py-1.5 rounded-md hover:bg-secondary"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">RTK Docs</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Tab navigation */}
      <nav className="border-b border-border/50 bg-[oklch(0.115_0.007_240)] sticky top-14 z-40">
        <div className="container">
          <div className="flex items-end gap-0 overflow-x-auto scrollbar-none">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-all duration-200 relative border-b-2",
                    isActive
                      ? "text-primary border-primary bg-primary/5"
                      : "text-muted-foreground border-transparent hover:text-foreground hover:bg-secondary/50"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-4 h-4 transition-colors",
                      isActive ? "text-primary" : "text-muted-foreground"
                    )}
                  />
                  <span>{tab.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Tab content */}
      <main className="flex-1 container py-6">
        <div className="fade-up" key={activeTab}>
          {activeTab === "hooks" && <HooksTab />}
          {activeTab === "immutable" && <ImmutableTab />}
          {activeTab === "monadic" && <MonadicTab />}
          {activeTab === "3d" && <ThreeDTab />}
          {activeTab === "wallet" && <WalletTab />}
          {activeTab === "redux" && <ReduxTab />}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-4">
        <div className="container">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>React Hooks Monadic Showcase — npm/pnpm publishable</span>
            <div className="flex items-center gap-4">
              <span>fp-ts · Immutable.js · RTK · Drei · MetaMask</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function StatBadge({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <div
        className={cn(
          "w-1.5 h-1.5 rounded-full pulse-dot",
          color === "primary" && "bg-primary",
          color === "accent" && "bg-accent",
          color === "chart-3" && "bg-[oklch(0.68_0.20_160)]"
        )}
      />
      <span className="font-medium text-foreground">{value}</span>
      <span>{label}</span>
    </div>
  );
}
