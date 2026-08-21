import React, { useEffect, useRef } from "react";
import type { Message } from "../../lib/agent-types";
import { C, mono } from "../../lib/theme";
import { MessageBubble } from "./MessageBubble";

interface MessageListProps {
    messages: Message[];
    isLoading: boolean;
    onCopySnippet: (code: string) => void;
    onLoadPolicy: (policyJson: string) => void;
}

export const MessageList: React.FC<MessageListProps> = ({
    messages,
    isLoading,
    onCopySnippet,
    onLoadPolicy,
}) => {
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    return (
        <div
            style={{
                flex: 1,
                overflowY: "auto",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
            }}
        >
            <style>{`
                @keyframes dotPulse {
                    0%, 80%, 100% {
                        opacity: 0.3;
                        transform: scale(0.8);
                    }
                    40% {
                        opacity: 1;
                        transform: scale(1);
                    }
                }
            `}</style>

            {messages.map((msg) => (
                <MessageBubble
                    key={msg.id}
                    message={msg}
                    onCopySnippet={onCopySnippet}
                    onLoadPolicy={onLoadPolicy}
                />
            ))}

            {isLoading && (
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        padding: "12px 16px",
                        fontFamily: mono,
                        color: C.muted,
                    }}
                >
                    {[0, 1, 2].map((i) => (
                        <span
                            key={i}
                            style={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                backgroundColor: C.muted,
                                display: "inline-block",
                                animation: `dotPulse 1.4s infinite ease-in-out`,
                                animationDelay: `${i * 0.2}s`,
                            }}
                        />
                    ))}
                </div>
            )}

            <div ref={bottomRef} />
        </div>
    );
};
