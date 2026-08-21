import React, { useState, useCallback } from "react";
import { MessageList } from "./MessageList";
import { PromptInput } from "./PromptInput";
import { ExamplePrompts } from "./ExamplePrompts";
import { AgentSettings } from "../AgentSettings";
import { useConversation } from "../../hooks/useConversation";
import { usePolicyContext } from "../../context/PolicyContext";
import { sendMessage } from "../../lib/agent-service";
import { C, mono } from "../../lib/theme";
import type { AnalysisContext } from "../../lib/agent-types";

export interface ChatPanelProps {
    isOpen: boolean;
    onToggle: () => void;
    onLoadPolicy: (policyJson: string) => void;
}

/** Error boundary to prevent chat crashes from affecting the main app */
class ChatErrorBoundary extends React.Component<
    { children: React.ReactNode },
    { hasError: boolean }
> {
    constructor(props: { children: React.ReactNode }) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(): { hasError: boolean } {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={errorFallbackStyle}>
                    <p style={{ color: C.danger, fontFamily: mono, fontSize: 13 }}>
                        Something went wrong in the chat panel.
                    </p>
                    <button
                        onClick={() => this.setState({ hasError: false })}
                        style={errorResetBtnStyle}
                    >
                        Try again
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

export function ChatPanel({ isOpen, onToggle, onLoadPolicy }: ChatPanelProps) {
    const [settingsOpen, setSettingsOpen] = useState(false);
    const {
        messages,
        addUserMessage,
        addAssistantMessage,
        updateMessageStatus,
        clearConversation,
        isLoading,
    } = useConversation();
    const { rawJson, parsedPolicy, statements, isValid } = usePolicyContext();

    const handleSubmit = useCallback(
        async (text: string) => {
            addUserMessage(text);

            const placeholder = addAssistantMessage("");
            updateMessageStatus(placeholder.id, "streaming");

            const context: AnalysisContext = {
                rawJson,
                parsedPolicy,
                statements,
                isValid,
            };

            try {
                const response = await sendMessage(text, context, messages);

                if (response.status === "success") {
                    updateMessageStatus(placeholder.id, "complete");
                    // Update content by re-setting via the messages state
                    // Since updateMessageStatus only updates status, we need to
                    // set content on the placeholder. We'll use a workaround:
                    // remove placeholder and add a proper message.
                    // Actually, let's update message content directly:
                    setMessageContent(placeholder.id, response.content);
                } else {
                    updateMessageStatus(
                        placeholder.id,
                        "error",
                        response.errorMessage || "An error occurred"
                    );
                    setMessageContent(
                        placeholder.id,
                        response.errorMessage || "An error occurred"
                    );
                }
            } catch {
                updateMessageStatus(
                    placeholder.id,
                    "error",
                    "An unexpected error occurred. Please try again."
                );
                setMessageContent(
                    placeholder.id,
                    "An unexpected error occurred. Please try again."
                );
            }
        },
        [
            addUserMessage,
            addAssistantMessage,
            updateMessageStatus,
            rawJson,
            parsedPolicy,
            statements,
            isValid,
            messages,
        ]
    );

    // We need a way to update message content. The useConversation hook
    // doesn't expose this directly, so we'll track a content override map.
    const [contentOverrides, setContentOverrides] = useState<
        Record<string, string>
    >({});

    const setMessageContent = useCallback((id: string, content: string) => {
        setContentOverrides((prev) => ({ ...prev, [id]: content }));
    }, []);

    // Apply content overrides to messages
    const displayMessages = messages.map((msg) =>
        contentOverrides[msg.id] !== undefined
            ? { ...msg, content: contentOverrides[msg.id] }
            : msg
    );

    const handleCopySnippet = useCallback((code: string) => {
        navigator.clipboard.writeText(code).catch(() => {
            // Clipboard API not available
        });
    }, []);

    const handleClear = useCallback(() => {
        clearConversation();
        setContentOverrides({});
    }, [clearConversation]);

    if (!isOpen) return null;

    return (
        <ChatErrorBoundary>
            <div style={panelStyle}>
                {/* Header */}
                <div style={headerStyle}>
                    <span style={titleStyle}>Agent</span>
                    <div style={headerActionsStyle}>
                        <button
                            onClick={handleClear}
                            style={headerBtnStyle}
                            title="Clear conversation"
                        >
                            Clear
                        </button>
                        <button
                            onClick={() => setSettingsOpen(true)}
                            style={headerBtnStyle}
                            title="Agent settings"
                        >
                            Settings
                        </button>
                        <button
                            onClick={onToggle}
                            style={headerBtnStyle}
                            title="Close panel"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* Message area */}
                <div style={messageAreaStyle}>
                    {displayMessages.length === 0 ? (
                        <ExamplePrompts onSelect={handleSubmit} />
                    ) : (
                        <MessageList
                            messages={displayMessages}
                            isLoading={isLoading}
                            onCopySnippet={handleCopySnippet}
                            onLoadPolicy={onLoadPolicy}
                        />
                    )}
                </div>

                {/* Input area */}
                <PromptInput onSubmit={handleSubmit} disabled={isLoading} />

                {/* Settings modal */}
                <AgentSettings
                    isOpen={settingsOpen}
                    onClose={() => setSettingsOpen(false)}
                />
            </div>
        </ChatErrorBoundary>
    );
}

// --- Styles ---

const panelStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    width: 380,
    height: "100%",
    borderLeft: `1px solid ${C.border}`,
    background: C.panel,
    overflow: "hidden",
};

const headerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 16px",
    borderBottom: `1px solid ${C.border}`,
    background: C.panel,
    flexShrink: 0,
};

const titleStyle: React.CSSProperties = {
    color: C.text,
    fontFamily: mono,
    fontSize: 14,
    fontWeight: 600,
};

const headerActionsStyle: React.CSSProperties = {
    display: "flex",
    gap: 8,
};

const headerBtnStyle: React.CSSProperties = {
    background: "transparent",
    border: `1px solid ${C.border}`,
    borderRadius: 4,
    color: C.muted,
    fontFamily: mono,
    fontSize: 11,
    padding: "4px 10px",
    cursor: "pointer",
    transition: "border-color 0.15s, color 0.15s",
};

const messageAreaStyle: React.CSSProperties = {
    flex: 1,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
};

const errorFallbackStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    gap: 12,
    padding: 24,
};

const errorResetBtnStyle: React.CSSProperties = {
    background: "transparent",
    border: `1px solid ${C.border}`,
    borderRadius: 4,
    color: C.text,
    fontFamily: mono,
    fontSize: 12,
    padding: "6px 14px",
    cursor: "pointer",
};
