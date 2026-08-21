import React from "react";
import type { Message } from "../../lib/agent-types";

interface MessageBubbleProps {
    message: Message;
    onCopySnippet: (code: string) => void;
    onLoadPolicy: (policyJson: string) => void;
}

/** Placeholder for MessageBubble – will be implemented in a dedicated task. */
export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
    return <div>{message.content}</div>;
};
