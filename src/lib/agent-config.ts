import type { AgentConfig } from "./agent-types";

const STORAGE_KEY = "iam-visualizer-agent-config";

export const DEFAULT_CONFIG: AgentConfig = {
    apiEndpoint: "http://localhost:3001/v1/chat/completions",
    apiKey: "not-needed-for-bedrock-proxy",
    model: "amazon.nova-lite-v1:0",
    maxTokens: 2048,
    temperature: 0.3,
    timeoutMs: 30000,
};

/**
 * Load agent configuration from localStorage, merging with defaults
 * to handle any missing fields gracefully.
 */
export function loadConfig(): AgentConfig {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return { ...DEFAULT_CONFIG };
        const parsed = JSON.parse(stored) as Partial<AgentConfig>;
        return { ...DEFAULT_CONFIG, ...parsed };
    } catch {
        return { ...DEFAULT_CONFIG };
    }
}

/**
 * Save agent configuration to localStorage.
 */
export function saveConfig(config: AgentConfig): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}
