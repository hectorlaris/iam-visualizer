import React from "react";
import { C, mono } from "../lib/theme";

export function Badge({
  children,
  color,
  filled,
}: {
  children: React.ReactNode;
  color: string;
  filled?: boolean;
}) {
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 11,
        padding: "2px 7px",
        borderRadius: 4,
        border: `1px solid ${color}`,
        color: filled ? C.bg : color,
        background: filled ? color : "transparent",
        letterSpacing: 0.2,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

export function Chip({
  children,
  muted,
}: {
  children: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 12,
        padding: "3px 8px",
        borderRadius: 4,
        background: C.panel2,
        border: `1px solid ${C.border}`,
        color: muted ? C.muted : C.text,
        marginRight: 6,
        marginBottom: 6,
        display: "inline-block",
      }}
    >
      {children}
    </span>
  );
}
