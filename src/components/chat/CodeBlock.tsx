import React, { useState } from "react";
import { C, mono } from "../../lib/theme";

export interface CodeBlockProps {
    code: string;
    language: string;
    onCopy: () => void;
    onLoadPolicy?: () => void;
    isCompletePolicy: boolean;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
    code,
    language,
    onCopy,
    onLoadPolicy,
    isCompletePolicy,
}) => {
    const [copyLabel, setCopyLabel] = useState("Copy");

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopyLabel("Copied!");
            onCopy();
            setTimeout(() => setCopyLabel("Copy"), 2000);
        } catch {
            setCopyLabel("Copy failed");
            setTimeout(() => setCopyLabel("Copy"), 2000);
        }
    };

    return (
        <div style={{ margin: "8px 0", borderRadius: 6, overflow: "hidden", border: `1px solid ${C.border}` }}>
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "4px 12px",
                    background: C.panel2,
                    borderBottom: `1px solid ${C.border}`,
                }}
            >
                <span style={{ fontSize: 11, color: C.muted, fontFamily: mono }}>{language || "text"}</span>
                <div style={{ display: "flex", gap: 8 }}>
                    {isCompletePolicy && onLoadPolicy && (
                        <button
                            onClick={onLoadPolicy}
                            style={{
                                background: "none",
                                border: `1px solid ${C.safe}`,
                                color: C.safe,
                                fontSize: 11,
                                padding: "2px 8px",
                                borderRadius: 4,
                                cursor: "pointer",
                                fontFamily: mono,
                            }}
                        >
                            Load into editor
                        </button>
                    )}
                    <button
                        onClick={handleCopy}
                        style={{
                            background: "none",
                            border: `1px solid ${C.borderLit}`,
                            color: C.muted,
                            fontSize: 11,
                            padding: "2px 8px",
                            borderRadius: 4,
                            cursor: "pointer",
                            fontFamily: mono,
                        }}
                    >
                        {copyLabel}
                    </button>
                </div>
            </div>
            <pre
                style={{
                    margin: 0,
                    padding: 12,
                    background: C.bg,
                    color: C.text,
                    fontFamily: mono,
                    fontSize: 13,
                    lineHeight: 1.5,
                    overflowX: "auto",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                }}
            >
                {code}
            </pre>
        </div>
    );
};
