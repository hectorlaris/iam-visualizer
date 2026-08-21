import type { AgentConfig, LLMRequest, LLMResponse } from "./agent-types";

export type LLMErrorType = "auth" | "rate_limit" | "server" | "timeout" | "network";

export class LLMError extends Error {
    type: LLMErrorType;

    constructor(type: LLMErrorType, message: string) {
        super(message);
        this.name = "LLMError";
        this.type = type;
    }
}

export class LLMAdapter {
    private config: AgentConfig;

    constructor(config: AgentConfig) {
        this.config = config;
    }

    async complete(request: LLMRequest): Promise<LLMResponse> {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.config.timeoutMs);

        try {
            const response = await fetch(this.config.apiEndpoint, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${this.config.apiKey}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: this.config.model,
                    messages: request.messages,
                    temperature: request.temperature,
                    max_tokens: request.maxTokens,
                }),
                signal: controller.signal,
            });

            if (!response.ok) {
                throw this.createHttpError(response.status);
            }

            const data = await response.json();
            const choice = data.choices?.[0];

            return {
                content: choice?.message?.content ?? "",
                finishReason: choice?.finish_reason ?? "unknown",
            };
        } catch (error: unknown) {
            if (error instanceof LLMError) {
                throw error;
            }
            if (error instanceof DOMException && error.name === "AbortError") {
                throw new LLMError(
                    "timeout",
                    "The request took too long. Try a simpler question or retry."
                );
            }
            throw new LLMError(
                "network",
                "Unable to reach the AI service. Check your connection and API configuration."
            );
        } finally {
            clearTimeout(timeoutId);
        }
    }

    private createHttpError(status: number): LLMError {
        if (status === 401) {
            return new LLMError(
                "auth",
                "API key is missing or invalid. Please configure your API key in settings."
            );
        }
        if (status === 429) {
            return new LLMError(
                "rate_limit",
                "Too many requests. Please wait a moment and try again."
            );
        }
        return new LLMError(
            "server",
            "The AI service encountered an error. Please try again later."
        );
    }
}
