import React, { useMemo, useState } from "react";
import { analyzePolicy } from "./lib/analyze";
import { SAMPLES } from "./lib/samples";
import { C, mono } from "./lib/theme";
import { StatementCard } from "./components/StatementCard";
import { Footer } from "./components/Footer";

const DEFAULT_POLICY = SAMPLES["Overly broad admin"];

export default function App() {
  const [raw, setRaw] = useState(JSON.stringify(DEFAULT_POLICY, null, 2));
  const [error, setError] = useState<string | null>(null);

  const parsed = useMemo(() => {
    try {
      const obj = JSON.parse(raw);
      setError(null);
      return obj;
    } catch (e) {
      setError((e as Error).message);
      return null;
    }
  }, [raw]);

  const statements = useMemo(() => (parsed ? analyzePolicy(parsed) : []), [
    parsed,
  ]);

  const summary = useMemo(() => {
    const counts = { danger: 0, warn: 0, safe: 0 };
    statements.forEach((s) => s.findings.forEach((f) => counts[f.level]++));
    return counts;
  }, [statements]);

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
      <div style={{ maxWidth: 1180, margin: "0 auto 28px" }}>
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
        </div>
      </div>

      <div
        style={{
          maxWidth: 1180,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "minmax(0,420px) 1fr",
          gap: 20,
          alignItems: "start",
        }}
      >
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
                if (sample) setRaw(JSON.stringify(sample, null, 2));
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
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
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
      </div>

      <Footer />
    </div>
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
