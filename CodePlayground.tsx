import { useState, useCallback, useRef } from "react";
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
  SandpackConsole,
  useSandpack,
} from "@codesandbox/sandpack-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CodePlaygroundProps {
  initialHTML?: string;
  initialCSS?: string;
  initialJS?: string;
  height?: string;
}

type TabId = "html" | "css" | "js";

// ─── Default Starter Code ─────────────────────────────────────────────────────

const DEFAULT_HTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Playground</title>
  </head>
  <body>
    <h1>Hello, World!</h1>
    <p>Edit the code and click <strong>Run</strong> to see your changes.</p>
  </body>
</html>`;

const DEFAULT_CSS = `body {
  font-family: sans-serif;
  padding: 20px;
}

h1 {
  color: royalblue;
}`;

const DEFAULT_JS = `console.log("Welcome student!");`;

// ─── Tab configuration ────────────────────────────────────────────────────────

const TABS: { id: TabId; label: string; file: string }[] = [
  { id: "html", label: "HTML", file: "/index.html" },
  { id: "css", label: "CSS", file: "/styles.css" },
  { id: "js", label: "JS", file: "/index.js" },
];

// ─── Inner Controls (must live inside SandpackProvider) ───────────────────────

interface InnerControlsProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onRun: () => void;
  onReset: () => void;
  showConsole: boolean;
  onToggleConsole: () => void;
}

function InnerControls({
  activeTab,
  onTabChange,
  onRun,
  onReset,
  showConsole,
  onToggleConsole,
}: InnerControlsProps) {
  const { sandpack } = useSandpack();

  const handleTabClick = (tab: TabId) => {
    const file = TABS.find((t) => t.id === tab)?.file;
    if (file) sandpack.setActiveFile(file);
    onTabChange(tab);
  };

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-[#0f1117] border-b border-[#1e2130]">
      {/* Language Tabs */}
      <div className="flex gap-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab.id)}
            className={`
              px-4 py-1.5 rounded text-xs font-semibold tracking-widest uppercase transition-all duration-150
              ${
                activeTab === tab.id
                  ? "bg-[#1e2130] text-[#7dd3fc] border border-[#334155]"
                  : "text-[#4b5563] hover:text-[#9ca3af] border border-transparent"
              }
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleConsole}
          className={`
            px-3 py-1.5 rounded text-xs font-semibold tracking-wider uppercase border transition-all duration-150
            ${
              showConsole
                ? "bg-[#1e2130] text-[#a78bfa] border-[#334155]"
                : "text-[#4b5563] hover:text-[#9ca3af] border-transparent"
            }
          `}
        >
          Console
        </button>
        <button
          onClick={onReset}
          className="px-3 py-1.5 rounded text-xs font-semibold tracking-wider uppercase text-[#6b7280] hover:text-[#d1d5db] border border-transparent hover:border-[#334155] transition-all duration-150"
        >
          Reset
        </button>
        <button
          onClick={onRun}
          className="px-5 py-1.5 rounded text-xs font-bold tracking-widest uppercase bg-[#7dd3fc] text-[#0a0e1a] hover:bg-[#38bdf8] transition-all duration-150 shadow-[0_0_12px_rgba(125,211,252,0.25)] hover:shadow-[0_0_20px_rgba(56,189,248,0.4)]"
        >
          ▶ Run
        </button>
      </div>
    </div>
  );
}

// ─── Inner Reset Handler (must live inside SandpackProvider) ──────────────────

interface ResetHandlerProps {
  resetKey: number;
  files: Record<string, string>;
  onReady: (fn: () => void) => void;
}

function ResetHandler({ onReady, files }: ResetHandlerProps) {
  const { sandpack } = useSandpack();

  // Expose imperative reset to parent via callback
  const reset = useCallback(() => {
    sandpack.updateFile("/index.html", files["/index.html"]);
    sandpack.updateFile("/styles.css", files["/styles.css"]);
    sandpack.updateFile("/index.js", files["/index.js"]);
  }, [sandpack, files]);

  // Register on mount / when reset changes
  useRef(() => onReady(reset));
  onReady(reset); // safe to call every render; parent stores only latest ref

  return null;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CodePlayground({
  initialHTML = DEFAULT_HTML,
  initialCSS = DEFAULT_CSS,
  initialJS = DEFAULT_JS,
  height = "600px",
}: CodePlaygroundProps) {
  const [activeTab, setActiveTab] = useState<TabId>("html");
  const [showConsole, setShowConsole] = useState(false);
  // Incrementing this key forces a full Sandpack remount (true reset)
  const [sandpackKey, setSandpackKey] = useState(0);

  const resetFnRef = useRef<(() => void) | null>(null);

  const files = {
    "/index.html": initialHTML,
    "/styles.css": initialCSS,
    "/index.js": initialJS,
  };

  const handleRun = () => {
    // Sandpack auto-updates; clicking Run forces a hard refresh of the preview
    setSandpackKey((k) => k + 1);
  };

  const handleReset = () => {
    setSandpackKey((k) => k + 1); // remount restores initial files
  };

  return (
    <div
      className="rounded-xl overflow-hidden border border-[#1e2130] shadow-[0_8px_48px_rgba(0,0,0,0.6)] bg-[#0a0e1a]"
      style={{ height }}
    >
      {/* Header Bar */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-[#0a0e1a] border-b border-[#1e2130]">
        <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
        <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
        <span className="w-3 h-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 text-xs text-[#374151] font-mono tracking-widest uppercase select-none">
          Code Playground
        </span>
      </div>

      <SandpackProvider
        key={sandpackKey}
        template="vanilla"
        files={{
          "/index.html": { code: initialHTML, active: activeTab === "html" },
          "/styles.css": { code: initialCSS, active: activeTab === "css" },
          "/index.js": { code: initialJS, active: activeTab === "js" },
        }}
        options={{
          activeFile:
            activeTab === "html"
              ? "/index.html"
              : activeTab === "css"
              ? "/styles.css"
              : "/index.js",
          externalResources: [],
          recompileMode: "immediate",
          recompileDelay: 400,
        }}
        theme={{
          colors: {
            surface1: "#0f1117",
            surface2: "#151820",
            surface3: "#1e2130",
            clickable: "#4b5563",
            base: "#e2e8f0",
            disabled: "#374151",
            hover: "#7dd3fc",
            accent: "#7dd3fc",
            errorSurface: "#1f1315",
            error: "#f87171",
            warning: "#fbbf24",
          },
          font: {
            body: "'JetBrains Mono', 'Fira Code', monospace",
            mono: "'JetBrains Mono', 'Fira Code', monospace",
            size: "13px",
            lineHeight: "1.7",
          },
        }}
      >
        {/* Register reset fn */}
        <ResetHandler
          resetKey={sandpackKey}
          files={files}
          onReady={(fn) => {
            resetFnRef.current = fn;
          }}
        />

        {/* Tab + Action Bar */}
        <InnerControls
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onRun={handleRun}
          onReset={handleReset}
          showConsole={showConsole}
          onToggleConsole={() => setShowConsole((v) => !v)}
        />

        {/* Editor + Preview split */}
        <SandpackLayout
          style={{
            height: `calc(${height} - 96px)`,
            border: "none",
            borderRadius: 0,
            gap: 0,
          }}
        >
          {/* Code Editor Panel */}
          <div className="flex flex-col" style={{ flex: "0 0 50%" }}>
            <SandpackCodeEditor
              showTabs={false}
              showLineNumbers
              showInlineErrors
              wrapContent={false}
              style={{ flex: 1, overflow: "auto" }}
            />
          </div>

          {/* Right Panel: Preview + optional Console */}
          <div
            className="flex flex-col border-l border-[#1e2130]"
            style={{ flex: "0 0 50%" }}
          >
            {/* Preview */}
            <div
              style={{
                flex: showConsole ? "0 0 65%" : "1 1 auto",
                overflow: "hidden",
              }}
            >
              <SandpackPreview
                showOpenInCodeSandbox={false}
                showRefreshButton={false}
                style={{ height: "100%" }}
              />
            </div>

            {/* Console */}
            {showConsole && (
              <div
                className="border-t border-[#1e2130]"
                style={{ flex: "0 0 35%", overflow: "hidden" }}
              >
                <div className="flex items-center px-3 py-1 bg-[#0f1117] border-b border-[#1e2130]">
                  <span className="text-[10px] font-semibold tracking-widest uppercase text-[#4b5563]">
                    Console
                  </span>
                </div>
                <SandpackConsole
                  style={{ height: "calc(100% - 28px)", background: "#0a0e1a" }}
                />
              </div>
            )}
          </div>
        </SandpackLayout>
      </SandpackProvider>
    </div>
  );
}
