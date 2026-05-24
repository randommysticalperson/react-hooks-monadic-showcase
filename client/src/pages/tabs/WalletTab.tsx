import { useState, useCallback } from "react";
import { MetaMaskProvider, useSDK } from "@metamask/sdk-react";
import { CodeSnippet } from "@/components/CodeSnippet";
import { cn } from "@/lib/utils";
import {
  Wallet,
  Copy,
  Check,
  AlertTriangle,
  ExternalLink,
  Shield,
  Key,
  Activity,
  ChevronRight,
} from "lucide-react";

// ─── Chain metadata ───────────────────────────────────────────────────────────

const CHAIN_NAMES: Record<string, string> = {
  "0x1": "Ethereum Mainnet",
  "0x5": "Goerli Testnet",
  "0xaa36a7": "Sepolia Testnet",
  "0x89": "Polygon Mainnet",
  "0x13881": "Mumbai Testnet",
  "0xa": "Optimism",
  "0xa4b1": "Arbitrum One",
  "0x2105": "Base",
};

// ─── Code Samples ─────────────────────────────────────────────────────────────

const CONNECT_CODE = `import { MetaMaskProvider, useSDK } from "@metamask/sdk-react";

// 1. Wrap your app with MetaMaskProvider
function App() {
  return (
    <MetaMaskProvider
      debug={false}
      sdkOptions={{
        dappMetadata: {
          name: "My DApp",
          url: window.location.href,
        },
      }}
    >
      <WalletButton />
    </MetaMaskProvider>
  );
}

// 2. Use the SDK hook in any component
function WalletButton() {
  const { sdk, connected, connecting, account, chainId } = useSDK();

  const connect = async () => {
    try {
      await sdk?.connect();
    } catch (err) {
      console.error("Connection failed:", err);
    }
  };

  const disconnect = () => sdk?.disconnect();

  return (
    <div>
      {connected ? (
        <>
          <p>Account: {account}</p>
          <p>Chain: {chainId}</p>
          <button onClick={disconnect}>Disconnect</button>
        </>
      ) : (
        <button onClick={connect} disabled={connecting}>
          {connecting ? "Connecting…" : "Connect MetaMask"}
        </button>
      )}
    </div>
  );
}`;

const SIGN_CODE = `import { useSDK } from "@metamask/sdk-react";

function SignMessage() {
  const { sdk, account } = useSDK();

  const signMessage = async (message: string) => {
    if (!sdk || !account) return;

    // eth_sign: signs arbitrary message with personal_sign prefix
    const signature = await sdk.getProvider()?.request({
      method: "personal_sign",
      params: [message, account],
    });

    return signature as string;
  };

  const verifySignature = async (message: string, signature: string) => {
    // Use ethers.js or viem to recover the signer address
    // import { ethers } from "ethers";
    const recovered = ethers.verifyMessage(message, signature);
    return recovered.toLowerCase() === account?.toLowerCase();
  };

  return (
    <button onClick={() => signMessage("Hello from MetaMask!")}>
      Sign Message
    </button>
  );
}`;

const CHAIN_CODE = `import { useSDK } from "@metamask/sdk-react";

function ChainInfo() {
  const { sdk, chainId } = useSDK();

  // Switch to a different chain
  const switchChain = async (targetChainId: string) => {
    await sdk?.getProvider()?.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: targetChainId }],
    });
  };

  // Add a custom chain (e.g., Polygon)
  const addChain = async () => {
    await sdk?.getProvider()?.request({
      method: "wallet_addEthereumChain",
      params: [{
        chainId: "0x89",
        chainName: "Polygon Mainnet",
        rpcUrls: ["https://polygon-rpc.com"],
        nativeCurrency: { name: "MATIC", symbol: "MATIC", decimals: 18 },
        blockExplorerUrls: ["https://polygonscan.com"],
      }],
    });
  };

  return (
    <div>
      <p>Current chain: {chainId}</p>
      <button onClick={() => switchChain("0x1")}>Switch to Mainnet</button>
      <button onClick={addChain}>Add Polygon</button>
    </div>
  );
}`;

// ─── Wallet UI ────────────────────────────────────────────────────────────────

function WalletUI() {
  const { sdk, connected, connecting, account, chainId } = useSDK();
  const [signMessage, setSignMessage] = useState("Hello from React Hooks Monadic Showcase!");
  const [signature, setSignature] = useState<string | null>(null);
  const [signing, setSigning] = useState(false);
  const [signError, setSignError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const connect = useCallback(async () => {
    try {
      await sdk?.connect();
    } catch (err) {
      console.error("MetaMask connection failed:", err);
    }
  }, [sdk]);

  const disconnect = useCallback(() => {
    sdk?.disconnect();
    setSignature(null);
    setSignError(null);
  }, [sdk]);

  const handleSign = useCallback(async () => {
    if (!sdk || !account || !signMessage.trim()) return;
    setSigning(true);
    setSignError(null);
    setSignature(null);
    try {
      const sig = await sdk.getProvider()?.request({
        method: "personal_sign",
        params: [signMessage, account],
      });
      setSignature(sig as string);
    } catch (err) {
      setSignError(err instanceof Error ? err.message : "Signing failed");
    } finally {
      setSigning(false);
    }
  }, [sdk, account, signMessage]);

  const copyAddress = useCallback(async () => {
    if (!account) return;
    await navigator.clipboard.writeText(account);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [account]);

  const chainName = chainId ? (CHAIN_NAMES[chainId] ?? `Chain ${chainId}`) : null;

  return (
    <div className="space-y-6">
      {/* Connection card */}
      <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
        <div className="px-4 py-3 border-b border-border/50 bg-secondary/20 flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Wallet Connection</span>
          <div className="flex items-center gap-1.5 text-xs">
            <div
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                connected ? "bg-[oklch(0.68_0.20_160)] pulse-dot" : "bg-muted-foreground"
              )}
            />
            <span className={connected ? "text-[oklch(0.75_0.18_160)]" : "text-muted-foreground"}>
              {connected ? "Connected" : "Disconnected"}
            </span>
          </div>
        </div>
        <div className="p-4 space-y-4">
          {!connected ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-[oklch(0.72_0.18_50/0.08)] border border-[oklch(0.72_0.18_50/0.25)]">
                <AlertTriangle className="w-4 h-4 text-[oklch(0.78_0.16_50)] shrink-0 mt-0.5" />
                <div className="text-xs text-[oklch(0.78_0.16_50)]">
                  MetaMask extension or mobile app required. This demo uses{" "}
                  <code className="font-mono">@metamask/sdk-react</code> hooks.
                </div>
              </div>
              <button
                onClick={connect}
                disabled={connecting}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f6851b] text-white font-semibold text-sm hover:bg-[#e2761b] disabled:opacity-60 transition-all duration-150 active:scale-[0.97]"
              >
                <Wallet className="w-4 h-4" />
                {connecting ? "Connecting…" : "Connect MetaMask"}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Account */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border/50">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">
                    Account
                  </div>
                  <div className="text-sm font-mono text-foreground">
                    {account
                      ? `${account.slice(0, 6)}…${account.slice(-4)}`
                      : "—"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={copyAddress}
                    className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[oklch(0.75_0.18_160)]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  {account && (
                    <a
                      href={`https://etherscan.io/address/${account}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Chain */}
              <div className="p-3 rounded-lg bg-secondary/30 border border-border/50">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">
                  Network
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[oklch(0.68_0.20_160)]" />
                  <span className="text-sm text-foreground font-medium">{chainName}</span>
                  <span className="text-xs font-mono text-muted-foreground">({chainId})</span>
                </div>
              </div>

              <button
                onClick={disconnect}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Disconnect wallet
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sign message */}
      <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
        <div className="px-4 py-3 border-b border-border/50 bg-secondary/20 flex items-center gap-2">
          <Key className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-foreground">Sign Message</span>
          {!connected && (
            <span className="text-xs text-muted-foreground ml-auto">Connect wallet first</span>
          )}
        </div>
        <div className="p-4 space-y-3">
          <textarea
            value={signMessage}
            onChange={(e) => setSignMessage(e.target.value)}
            disabled={!connected}
            rows={3}
            className="w-full px-3 py-2 text-sm rounded-lg bg-input border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 disabled:opacity-40 resize-none transition-colors font-mono"
          />
          <button
            onClick={handleSign}
            disabled={!connected || signing || !signMessage.trim()}
            className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-40 transition-all duration-150 active:scale-[0.97]"
          >
            <Shield className="w-4 h-4" />
            {signing ? "Waiting for signature…" : "Sign with MetaMask"}
          </button>

          {signature && (
            <div className="rounded-lg border border-[oklch(0.68_0.20_160/0.3)] bg-[oklch(0.68_0.20_160/0.06)] p-3 fade-up">
              <div className="flex items-center gap-1.5 text-xs font-mono text-[oklch(0.75_0.18_160)] mb-2">
                <Check className="w-3 h-3" />
                Signature (personal_sign)
              </div>
              <div className="text-xs font-mono text-muted-foreground break-all leading-relaxed">
                {signature}
              </div>
            </div>
          )}

          {signError && (
            <div className="rounded-lg border border-[oklch(0.60_0.22_25/0.3)] bg-[oklch(0.60_0.22_25/0.06)] p-3 fade-up">
              <div className="text-xs font-mono text-[oklch(0.70_0.20_25)]">{signError}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Tab ─────────────────────────────────────────────────────────────────

export default function WalletTab() {
  const [activeCode, setActiveCode] = useState<"connect" | "sign" | "chain">("connect");

  const CODE_MAP = {
    connect: { code: CONNECT_CODE, title: "ConnectWallet.tsx" },
    sign: { code: SIGN_CODE, title: "SignMessage.tsx" },
    chain: { code: CHAIN_CODE, title: "ChainInfo.tsx" },
  };

  return (
    <MetaMaskProvider
      debug={false}
      sdkOptions={{
        dappMetadata: {
          name: "React Hooks Monadic Showcase",
          url: typeof window !== "undefined" ? window.location.href : "",
        },
      }}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Wallet Integration</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              MetaMask embedded wallet using{" "}
              <a
                href="https://docs.metamask.io/embedded-wallets/sdk/react/hooks"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                @metamask/sdk-react
              </a>{" "}
              hooks.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground px-3 py-1.5 rounded-full border border-border/50 bg-secondary/30">
            <Activity className="w-3.5 h-3.5" />
            <span>MetaMask SDK</span>
          </div>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { icon: Wallet, title: "Connect / Disconnect", desc: "useSDK hook for wallet state" },
            { icon: Key, title: "Sign Messages", desc: "personal_sign via provider" },
            { icon: Activity, title: "Chain & Account", desc: "chainId, account, network info" },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-start gap-3 p-3 rounded-xl border border-border/50 bg-secondary/10"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">{title}</div>
                <div className="text-xs text-muted-foreground">{desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Demo + Code */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {/* Live demo */}
          <WalletUI />

          {/* Code panel */}
          <div className="space-y-3">
            {/* Code tabs */}
            <div className="flex gap-1 p-1 rounded-lg bg-secondary/30 border border-border/50">
              {(["connect", "sign", "chain"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveCode(tab)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs rounded-md font-medium capitalize transition-all duration-150",
                    activeCode === tab
                      ? "bg-card text-foreground shadow-sm border border-border/50"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <ChevronRight className={cn("w-3 h-3 transition-transform", activeCode === tab && "rotate-90")} />
                  {tab}
                </button>
              ))}
            </div>
            <CodeSnippet
              code={CODE_MAP[activeCode].code}
              language="typescript"
              title={CODE_MAP[activeCode].title}
              maxHeight="520px"
            />
          </div>
        </div>

        {/* Info box */}
        <div className="rounded-xl border border-[oklch(0.65_0.22_275/0.3)] bg-[oklch(0.65_0.22_275/0.05)] p-4">
          <div className="flex items-start gap-3">
            <Shield className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground">
              <span className="text-foreground font-medium">Security note: </span>
              MetaMask SDK handles all cryptographic operations inside the extension. Private keys
              never leave the user&apos;s device. The{" "}
              <code className="text-primary font-mono text-xs">personal_sign</code> method prepends
              a standard prefix to prevent phishing attacks.
            </div>
          </div>
        </div>
      </div>
    </MetaMaskProvider>
  );
}
