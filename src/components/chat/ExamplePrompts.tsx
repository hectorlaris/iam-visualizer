import React from "react";
import { C, mono } from "../../lib/theme";

export interface ExamplePromptsProps {
    onSelect: (prompt: string) => void;
}

const SUGGESTED_PROMPTS = [
    "What are the security risks in this policy?",
    "How can I reduce these permissions?",
    "Generate a least-privilege policy for S3 read-only access",
    "Explain the privilege escalation paths",
];

export const ExamplePrompts: React.FC<ExamplePromptsProps> = ({ onSelect }) => {
    return (
        <div style={{ padding: "24px 16px" }}>
            <p
                style={{
                    color: C.muted,
                    fontSize: 13,
                    fontFamily: mono,
                    marginBottom: 12,
                }}
            >
                Try asking...
            </p>
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                }}
            >
                {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                        key={prompt}
                        onClick={() => onSelect(prompt)}
                        style={{
                            background: C.panel2,
                            border: `1px solid ${C.border}`,
                            borderRadius: 6,
                            padding: "10px 14px",
                            color: C.text,
                            fontFamily: mono,
                            fontSize: 12,
                            textAlign: "left",
                            cursor: "pointer",
                            transition: "border-color 0.15s ease",
                        }}
                        onMouseEnter={(e) => {
                            (e.currentTarget as HTMLButtonElement).style.borderColor = C.borderLit;
                        }}
                        onMouseLeave={(e) => {
                            (e.currentTarget as HTMLButtonElement).style.borderColor = C.border;
                        }}
                    >
                        {prompt}
                    </button>
                ))}
            </div>
        </div>
    );
};
