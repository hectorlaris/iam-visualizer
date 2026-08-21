import { useState, useCallback } from "react";
import type { Message } from "../lib/agent-types";

export interface UseConversationReturn {
    messages: Message[];
    addUserMessage: (content: string) => Message;
    addAssistantMessage: (content: string) => Message;
    updateMessageStatus: (
        id: string,
        status: Message["status"],
        errorMessage?: string
    ) => void;
    clearConversation: () => void;
    isLoading: boolean;
}

export function useConversation(): UseConversationReturn {
    const [messages, setMessages] = useState<Message[]>([]);

    const addUserMessage = useCallback((content: string): Message => {
        const message: Message = {
            id: crypto.randomUUID(),
            role: "user",
            content,
            timestamp: Date.now(),
            status: "sent",
        };
        setMessages((prev) => [...prev, message]);
        return message;
    }, []);

    const addAssistantMessage = useCallback((content: string): Message => {
        const message: Message = {
            id: crypto.randomUUID(),
            role: "assistant",
            content,
            timestamp: Date.now(),
            status: "complete",
        };
        setMessages((prev) => [...prev, message]);
        return message;
    }, []);

    const updateMessageStatus = useCallback(
        (id: string, status: Message["status"], errorMessage?: string) => {
            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === id ? { ...msg, status, errorMessage } : msg
                )
            );
        },
        []
    );

    const clearConversation = useCallback(() => {
        setMessages([]);
    }, []);

    const isLoading = messages.some(
        (msg) => msg.status === "streaming" || msg.status === "sent"
    );

    return {
        messages,
        addUserMessage,
        addAssistantMessage,
        updateMessageStatus,
        clearConversation,
        isLoading,
    };
}
