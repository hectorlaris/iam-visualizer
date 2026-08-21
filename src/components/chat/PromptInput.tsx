import React, { useState, useRef, useCallback } from "react";
import { C, mono } from "../../lib/theme";

interface PromptInputProps {
    onSubmit: (text: string) => void;
    disabled: boolean;
}

const MAX_HEIGHT = 120;

export function PromptInput({ onSubmit, disabled }: PromptInputProps) {
    const [value, setValue] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const resetHeight = useCallback(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }
    }, []);

    const autoResize = useCallback(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
        el.style.overflowY = el.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
    }, []);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLTextAreaElement>) => {
            setValue(e.target.value);
            autoResize();
        },
        [autoResize]
    );

    const handleSubmit = useCallback(() => {
        const trimmed = value.trim();
        if (!trimmed) return;
        onSubmit(trimmed);
        setValue("");
        resetHeight();
    }, [value, onSubmit, resetHeight]);

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
            }
        },
        [handleSubmit]
    );

    return (
        <div
            style={{
                display: "flex",
                alignItems: "flex-end",
                gap: 8,
                padding: "10px 12px",
                borderTop: `1px solid ${C.border}`,
                background: C.panel,
            }}
        >
            <textarea
                ref={textareaRef}
                value={value}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                placeholder="Ask about your IAM policy..."
                rows={1}
                style={{
                    flex: 1,
                    fontFamily: mono,
                    fontSize: 13,
                    lineHeight: 1.5,
                    color: C.text,
                    background: C.panel2,
                    border: `1px solid ${C.border}`,
                    borderRadius: 6,
                    padding: "8px 12px",
                    resize: "none",
                    overflowY: "hidden",
                    maxHeight: MAX_HEIGHT,
                    outline: "none",
                    opacity: disabled ? 0.5 : 1,
                    cursor: disabled ? "not-allowed" : "text",
                    transition: "border-color 0.2s",
                }}
                onFocus={(e) => {
                    if (!disabled) {
                        e.currentTarget.style.borderColor = C.borderLit;
                    }
                }}
                onBlur={(e) => {
                    e.currentTarget.style.borderColor = C.border;
                }}
            />
            <button
                onClick={handleSubmit}
                disabled={disabled || !value.trim()}
                style={{
                    fontFamily: mono,
                    fontSize: 13,
                    padding: "8px 14px",
                    borderRadius: 6,
                    border: `1px solid ${C.border}`,
                    background:
                        disabled || !value.trim() ? "transparent" : C.safe,
                    color:
                        disabled || !value.trim() ? C.muted : C.bg,
                    cursor:
                        disabled || !value.trim() ? "not-allowed" : "pointer",
                    opacity: disabled ? 0.5 : 1,
                    fontWeight: 600,
                    transition: "background 0.2s, color 0.2s",
                    whiteSpace: "nowrap",
                }}
            >
                Send
            </button>
        </div>
    );
}
