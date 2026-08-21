import React, { useMemo, useState } from "react";
import { SAMPLES } from "./lib/samples";
import { C, mono } from "./lib/theme";
import { StatementCard } from "./components/StatementCard";
import { Footer } from "./components/Footer";
import { ChatPanel } from "./components/chat/ChatPanel";
import { PolicyProvider, usePolicyContext } from "./context/PolicyContext";

export default function App() {
  return (
    <PolicyProvider>
      <AppContent />
    </PolicyProvider>
  );
}

function AppContent() {
  const { rawJson, setRawJson, statements, isValid } = usePolicyContext();
  const [isChatOpen, setIsChatOpen] = useState(false);

  const error = useMemo(() => {
    try {
      JSON.parse(rawJson);
      return null;
    } catch (e) {
      return (e as Error).message;
    }
  }, [rawJson]);

  const summary = useMemo(() => {
    const counts = { danger: 0, warn: 0, safe: 0 };
    statements.forEach((s) => s.findings.forEach((f) => counts[f.level]++));
    return counts;
  }, [statements]);

  const handleLoadPolicy = (policyJson: string) => {
    setRawJson(policyJson);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: C.bg,
        color: C.text,
        fontFamily:
          '"IBM Plex Sans", -apple-system, "Segoe UI", sans-serif',
        padding: "28px 24px 60px",
      }}
    >
      <div style={{ maxWidth: isChatOpen ? 1600 : 1180, margin: "0 auto 28px" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 2,
              background: C.gold,
              transform: "rotate(45deg)",
            }}
          />
          <h1
            style={{
              fontFamily: mono,
              fontWeight: 600,
              fontSize: 22,
              margin: 0,
              letterSpacing: -0.3,
            }}
          >
            iam-visualizer
          </h1>
          <span style={{ color: C.faint, fontFamily: mono, fontSize: 13 }}>
                        // paste a policy, see what it actually grants
          </span>
          <div style={{ marginLeft: "auto" }}>
            <button
              onClick={() => setIsChatOpen((prev) => !prev)}
              title={isChatOpen ? "Close chat" : "Open chat"}
              style={{
                background: isChatOpen ? C.panel2 : "transparent",
                border: `1px solid ${isChatOpen ? C.borderLit : C.border}`,
                borderRadius: 6,
                color: isChatOpen ? C.text : C.muted,
                fontFamily: mono,
                fontSize: 13,
                padding: "6px 12px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
                transition: "border-color 0.15s, color 0.15s, background 0.15s",
              }}
            >
              <ChatIcon />
              <span>Agent</span>
            </button>
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: isChatOpen ? 1600 : 1180,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: isChatOpen
            ? "minmax(0,420px) 1fr 380px"
            : "minmax(0,420px) 1fr",
          gap: 20,
          alignItems: "start",
        }}
      >
        {/* Editor Panel */}
        <div
          style={{
            background: C.panel,
            border: `1px solid ${C.border}`,
            borderRadius: 8,
            padding: 16,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <span
              style={{
                fontFamily: mono,
                fontSize: 12,
                color: C.muted,
                textTransform: "uppercase",
                letterSpacing: 0.6,
              }}
            >
              Policy JSON
            </span>
            <select
              onChange={(e) => {
                const sample = SAMPLES[e.target.value];
                if (sample) setRawJson(JSON.stringify(sample, null, 2));
              }}
              defaultValue=""
              style={{
                background: C.panel2,
                color: C.text,
                border: `1px solid ${C.border}`,
                borderRadius: 5,
                fontFamily: mono,
                fontSize: 11,
                padding: "4px 6px",
              }}
            >
              <option value="" disabled>
                load sample…
              </option>
              {Object.keys(SAMPLES).map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>

          <textarea
            value={rawJson}
            onChange={(e) => setRawJson(e.target.value)}
            spellCheck={false}
            style={{
              width: "100%",
              height: 420,
              background: "#0D1218",
              color: C.text,
              border: `1px solid ${error ? C.danger : C.border}`,
              borderRadius: 6,
              padding: 12,
              fontFamily: mono,
              fontSize: 12.5,
              lineHeight: 1.55,
              resize: "vertical",
              outline: "none",
              boxSizing: "border-box",
            }}
          />
          {error && (
            <div
              style={{
                marginTop: 8,
                color: C.danger,
                fontFamily: mono,
                fontSize: 11.5,
              }}
            >
              Invalid JSON — {error}
            </div>
          )}

          {!error && statements.length > 0 && (
            <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
              <SummaryTile value={summary.danger} label="high risk" color={C.danger} />
              <SummaryTile value={summary.warn} label="worth review" color={C.warn} />
              <SummaryTile value={summary.safe} label="looks scoped" color={C.safe} />
            </div>
          )}
        </div>

        {/* Analysis Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {statements.length === 0 && !error && (
            <div
              style={{
                border: `1px dashed ${C.border}`,
                borderRadius: 8,
                padding: 40,
                textAlign: "center",
                color: C.faint,
                fontFamily: mono,
                fontSize: 13,
              }}
            >
              no statements to show
            </div>
          )}
          {statements.map((s) => (
            <StatementCard key={s.idx} s={s} />
          ))}
        </div>

        {/* Chat Panel (3rd column) */}
        {isChatOpen && (
          <ChatPanel
            isOpen={isChatOpen}
            onToggle={() => setIsChatOpen(false)}
            onLoadPolicy={handleLoadPolicy}
          />
        )}
      </div>

      <Footer />
    </div>
  );
}

/** Simple chat bubble icon as inline SVG */
function ChatIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
    >
      <path
        d="M2 3C2 2.44772 2.44772 2 3 2H13C13.5523 2 14 2.44772 14 3V10C14 10.5523 13.5523 11 13 11H5L2 14V3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SummaryTile({
  value,
  label,
  color,
}: {
  value: number;
  label: string;
  color: string;
}) {
  return (
    <div
      style={{
        flex: 1,
        background: C.panel2,
        border: `1px solid ${C.border}`,
        borderRadius: 6,
        padding: "10px 12px",
      }}
    >
      <div style={{ fontFamily: mono, fontSize: 20, color, fontWeight: 600 }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: C.muted, fontFamily: mono }}>
        {label}
      </div>
    </div>
  );
}
