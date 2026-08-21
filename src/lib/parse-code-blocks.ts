import type { ParsedCodeBlock } from "./agent-types";

/**
 * Extracts fenced code blocks from a markdown string.
 *
 * Parses markdown text and finds all fenced code blocks delimited by triple backticks.
 * For each block, extracts the language identifier and code content.
 *
 * @param markdown - The markdown string to parse
 * @returns An array of ParsedCodeBlock objects
 */
export function parseCodeBlocks(markdown: string): ParsedCodeBlock[] {
    const blocks: ParsedCodeBlock[] = [];

    // Match fenced code blocks: ``` optionally followed by a language identifier
    // Uses a line-based approach to handle nested backticks within code content
    const lines = markdown.split("\n");
    let i = 0;

    while (i < lines.length) {
        const openMatch = lines[i].match(/^(`{3,})(\s*\S+)?\s*$/);

        if (openMatch) {
            const fence = openMatch[1]; // The backtick sequence (e.g., ``` or ````)
            const language = openMatch[2]?.trim() ?? "";
            const codeLines: string[] = [];
            i++;

            // Find the closing fence (must be at least as many backticks as the opening)
            let closed = false;
            while (i < lines.length) {
                const closePattern = new RegExp(`^${"`".repeat(fence.length)}+\\s*$`);
                if (closePattern.test(lines[i])) {
                    closed = true;
                    i++;
                    break;
                }
                codeLines.push(lines[i]);
                i++;
            }

            // Only include blocks where we found a closing fence or reached EOF
            // (treat unclosed blocks as valid per common markdown parsers)
            blocks.push({
                code: codeLines.join("\n"),
                language,
                isCompletePolicy: false,
            });
        } else {
            i++;
        }
    }

    return blocks;
}
