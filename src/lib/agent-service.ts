import type { AnalysisContext, Message, AgentResponse } from "./agent-types";
import { buildConversationMessages } from "./context-builder";
import { LLMAdapter, LLMError } from "./llm-adapter";
import { parseCodeBlocks } from "./parse-code-blocks";
import { isCompletePolicy } from "./is-complete-policy";
import { loadConfig } from "./agent-config";

/**
 * Sends a user message to the LLM agent and returns a structured response.
 *
 * Orchestrates the full agent flow: validates context, builds conversation,
 * calls the LLM, and parses the response for code blocks and complete policies.
 */
export async function sendMessage(
    userMessage: string,
    context: AnalysisContext,
    history: Message[]
): Promise<AgentResponse> {
    if (!context.isValid) {
        return {
            content: "",
            codeBlocks: [],
            status: "error",
            errorMessage:
                "Please load a valid IAM policy document before asking questions.",
        };
    }

    const config = loadConfig();

    if (!config.apiKey) {
        return {
            content: "",
            codeBlocks: [],
            status: "error",
            errorMessage:
                "API key is not configured. Please add your API key in settings to use the assistant.",
        };
    }

    try {
        const messages = buildConversationMessages(context, history, userMessage);
        const adapter = new LLMAdapter(config);

        const response = await adapter.complete({
            messages,
            temperature: config.temperature,
            maxTokens: config.maxTokens,
        });

        const codeBlocks = parseCodeBlocks(response.content);

        for (const block of codeBlocks) {
            block.isCompletePolicy = isCompletePolicy(block.code);
        }

        return {
            content: response.content,
            codeBlocks,
            status: "success",
        };
    } catch (error: unknown) {
        if (error instanceof LLMError) {
            return {
                content: "",
                codeBlocks: [],
                status: error.type === "timeout" ? "timeout" : "error",
                errorMessage: error.message,
            };
        }

        return {
            content: "",
            codeBlocks: [],
            status: "error",
            errorMessage:
                "An unexpected error occurred. Please try again.",
        };
    }
}
