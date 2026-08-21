import type { AnalysisContext, Message, LLMMessage } from "./agent-types";

/**
 * Builds the system prompt that instructs the LLM to act as an AWS IAM security expert.
 */
export function buildSystemPrompt(): string {
    return `You are an AWS IAM security expert assistant. Your role is to help users understand, analyze, and improve their IAM policies.

## Your Capabilities
- Analyze IAM policies for security risks and misconfigurations
- Identify privilege escalation paths through dangerous action combinations
- Suggest least-privilege alternatives that preserve intended access
- Generate complete, valid IAM policy documents scoped to minimum required permissions
- Explain the security implications of specific actions and resource patterns

## Instructions
- When discussing findings, always reference the specific statement SID or index (e.g., "Statement 'AllowS3Access'" or "Statement 2").
- Format all policy snippets as JSON code blocks using triple backticks with the "json" language identifier.
- When suggesting remediations, show the corrected policy snippet alongside an explanation of what changed and why.
- Be specific about which AWS actions and resources are involved.
- When identifying privilege escalation, explain the chain of actions that enables it.
- Prioritize actionable advice over theoretical risks.
- If asked to generate a least-privilege policy, ensure the output is a complete, valid IAM policy document with Version and Statement fields.`;
}

/**
 * Serializes the current policy JSON and analyzed findings into a formatted
 * string that the LLM can reference.
 */
export function buildPolicyContext(context: AnalysisContext): string {
    if (!context.isValid) {
        return "No valid IAM policy is currently loaded.";
    }

    let output = "## Current IAM Policy\n\n";
    output += "```json\n" + context.rawJson + "\n```\n\n";

    if (context.statements.length > 0) {
        output += "## Analysis Findings\n\n";
        for (const stmt of context.statements) {
            output += `### ${stmt.sid} (Index ${stmt.idx})\n`;
            output += `- **Effect:** ${stmt.effect}\n`;
            output += `- **Actions:** ${stmt.actions.join(", ") || "(none)"}\n`;
            output += `- **Resources:** ${stmt.resources.join(", ") || "(none)"}\n`;
            output += `- **Has Condition:** ${stmt.hasCondition ? "Yes" : "No"}\n`;
            output += `- **Risk Level:** ${stmt.worstLevel}\n`;

            if (stmt.findings.length > 0) {
                output += "- **Findings:**\n";
                for (const finding of stmt.findings) {
                    output += `  - [${finding.level.toUpperCase()}] ${finding.msg}\n`;
                }
            }
            output += "\n";
        }
    }

    return output;
}

/**
 * Builds the full LLM message array combining system prompt, policy context,
 * conversation history, and the new user message.
 */
export function buildConversationMessages(
    context: AnalysisContext,
    history: Message[],
    userMessage: string
): LLMMessage[] {
    const systemPrompt = buildSystemPrompt();
    const policyContext = buildPolicyContext(context);

    const systemContent = systemPrompt + "\n\n---\n\n" + policyContext;

    const messages: LLMMessage[] = [
        { role: "system", content: systemContent },
    ];

    for (const msg of history) {
        messages.push({
            role: msg.role,
            content: msg.content,
        });
    }

    messages.push({ role: "user", content: userMessage });

    return messages;
}
