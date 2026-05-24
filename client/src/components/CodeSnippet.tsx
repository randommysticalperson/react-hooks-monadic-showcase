import { useState, useCallback } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Check, Copy, Code2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CodeSnippetProps {
  code: string;
  language?: string;
  title?: string;
  className?: string;
  maxHeight?: string;
  showLineNumbers?: boolean;
}

export function CodeSnippet({
  code,
  language = "typescript",
  title,
  className,
  maxHeight = "400px",
  showLineNumbers = true,
}: CodeSnippetProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const el = document.createElement("textarea");
      el.value = code.trim();
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [code]);

  return (
    <div
      className={cn(
        "relative rounded-xl overflow-hidden border border-[var(--code-border)] bg-[var(--code-bg)]",
        className
      )}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--code-border)] bg-[oklch(0.09_0.005_240)]">
        <div className="flex items-center gap-2.5">
          {/* Traffic lights */}
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[oklch(0.60_0.22_25)]" />
            <div className="w-3 h-3 rounded-full bg-[oklch(0.72_0.18_50)]" />
            <div className="w-3 h-3 rounded-full bg-[oklch(0.68_0.20_160)]" />
          </div>
          {title && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
              <Code2 className="w-3 h-3" />
              <span>{title}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-mono opacity-60">{language}</span>
          <button
            onClick={handleCopy}
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-150",
              "border border-[var(--code-border)] hover:border-primary/50",
              copied
                ? "bg-[oklch(0.68_0.20_160/0.15)] text-[oklch(0.75_0.18_160)] border-[oklch(0.68_0.20_160/0.3)]"
                : "bg-[oklch(0.14_0.008_240)] text-muted-foreground hover:text-foreground hover:bg-[oklch(0.18_0.01_240)]"
            )}
            aria-label="Copy code"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code content */}
      <div style={{ maxHeight, overflowY: "auto" }} className="text-sm">
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          showLineNumbers={showLineNumbers}
          customStyle={{
            margin: 0,
            padding: "1rem 1rem 1rem 0",
            background: "transparent",
            fontSize: "0.8125rem",
            lineHeight: "1.6",
          }}
          lineNumberStyle={{
            color: "oklch(0.35 0.008 240)",
            minWidth: "2.5rem",
            paddingRight: "1rem",
            userSelect: "none",
          }}
          wrapLines
          wrapLongLines={false}
        >
          {code.trim()}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}

export default CodeSnippet;
