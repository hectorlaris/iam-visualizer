import React from "react";
import { C, mono } from "../lib/theme";

export function Footer() {
  return (
    <div
      style={{
        maxWidth: 1180,
        margin: "48px auto 0",
        paddingTop: 20,
        borderTop: `1px solid ${C.border}`,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 10,
      }}
    >
      <span style={{ fontFamily: mono, fontSize: 11.5, color: C.faint }}>
        iam-visualizer — built by{" "}
        <a
          href="https://github.com/yousafkhamza"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: C.muted,
            textDecoration: "none",
            borderBottom: `1px solid ${C.border}`,
          }}
        >
          Yousaf Hamza
        </a>
      </span>
      <a
        href="https://github.com/yousafkhamza/iam-visualizer"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          fontFamily: mono,
          fontSize: 11.5,
          color: C.muted,
          textDecoration: "none",
          borderBottom: `1px solid ${C.border}`,
        }}
      >
        github.com/yousafkhamza/iam-visualizer
      </a>
    </div>
  );
}
