import React from "react";
import { AnalyzedStatement } from "../lib/analyze";
import { C, mono, sans, levelColor } from "../lib/theme";
import { Badge, Chip } from "./Primitives";

export function StatementCard({ s }: { s: AnalyzedStatement }) {
  return (
    <div
      style={{
        background: C.panel,
        border: `1px solid ${C.border}`,
        borderLeft: `3px solid ${levelColor(s.worstLevel)}`,
        borderRadius: 8,
        padding: "16px 18px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontFamily: mono, fontWeight: 600, fontSize: 14 }}>
            {s.sid}
          </span>
          <Badge color={s.effect === "Allow" ? C.safe : C.danger} filled>
            {s.effect}
          </Badge>
        </div>
        <Badge color={levelColor(s.worstLevel)}>
          {s.worstLevel === "danger"
            ? "high risk"
            : s.worstLevel === "warn"
            ? "review"
            : "scoped"}
        </Badge>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div>
          <SectionLabel>Actions</SectionLabel>
          <div>
            {s.actions.map((a, i) => (
              <Chip key={i} muted={a === "*" || a.endsWith(":*")}>
                {a}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <SectionLabel>Resources</SectionLabel>
          <div>
            {s.resources.length === 0 ? (
              <Chip muted>—</Chip>
            ) : (
              s.resources.map((r, i) => (
                <Chip key={i} muted={r === "*"}>
                  {r}
                </Chip>
              ))
            )}
          </div>
        </div>
      </div>

      {s.hasCondition && (
        <div style={{ marginTop: 10 }}>
          <SectionLabel>Condition</SectionLabel>
          <pre
            style={{
              margin: 0,
              fontFamily: mono,
              fontSize: 11.5,
              color: C.muted,
              background: "#0D1218",
              border: `1px solid ${C.border}`,
              borderRadius: 5,
              padding: 10,
              overflowX: "auto",
            }}
          >
            {JSON.stringify(s.condition, null, 2)}
          </pre>
        </div>
      )}

      <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
        {s.findings.map((f, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              gap: 8,
              alignItems: "flex-start",
              fontSize: 12.5,
              fontFamily: sans,
              color: C.text,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: levelColor(f.level),
                marginTop: 5,
                flexShrink: 0,
              }}
            />
            <span>{f.msg}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 10.5,
        color: C.muted,
        fontFamily: mono,
        textTransform: "uppercase",
        letterSpacing: 0.6,
        marginBottom: 6,
      }}
    >
      {children}
    </div>
  );
}
