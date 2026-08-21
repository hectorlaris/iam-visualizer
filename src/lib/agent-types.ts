import type { AnalyzedStatement } from "./analyze";

/** A single message in the conversation */
export interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    timestamp: number;
    status: "sent" | "streaming" | "complete" | "error";
    errorMessage?: string;
}

/** The policy context shared with the agent */
export interface AnalysisContext {
    rawJson: string;
    parsedPolicy: object | null;
    statements: AnalyzedStatement[];
    isValid: boolean;
}

/** Configuration for the LLM connection */
export interface AgentConfig {
    apiEndpoint: string;
    apiKey: string;
    model: string;
    maxTokens: number;
    temperature: number;
    timeoutMs: number;
}

/** LLM message format (OpenAI-compatible) */
export interface LLMMessage {
    role: "system" | "user" | "assistant";
    content: string;
}

/** Parsed code blocks from agent responses */
export interface ParsedCodeBlock {
    code: string;
    language: string;
    isCompletePolicy: boolean;
}

/** Agent response after processing */
export interface AgentResponse {
    content: string;
    codeBlocks: ParsedCodeBlock[];
    status: "success" | "error" | "timeout";
    errorMessage?: string;
}

/** LLM request format */
export interface LLMRequest {
    messages: LLMMessage[];
    temperature: number;
    maxTokens: number;
}

/** LLM response format */
export interface LLMResponse {
    content: string;
    finishReason: string;
}
