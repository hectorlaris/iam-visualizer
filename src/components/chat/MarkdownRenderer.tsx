import React from "react";
import { C, mono } from "../../lib/theme";
import { parseCodeBlocks } from "../../lib/parse-code-blocks";
import { CodeBlock } from "./CodeBlock";

export interface MarkdownRendererProps {
    content: string;
    onCopySnippet: (code: string) => void;
    onLoadPolicy: (policyJson: string) => void;
}

interface TextSegment {
    type: "text";
    content: string;
}

interface CodeSegment {
    type: "code";
    code: string;
    language: string;
    isCompletePolicy: boolean;
}

type Segment = TextSegment | CodeSegment;

/**
 * Splits markdown content into text and code block segments.
 */
function splitIntoSegments(content: string): Segment[] {
    const codeBlocks = parseCodeBlocks(content);
    if (codeBlocks.length === 0) {
        return [{ type: "text", content }];
    }

    const segments: Segment[] = [];
    let remaining = content;

    for (const block of codeBlocks) {
        // Find the fenced code block in the remaining text
        const fencePattern = new RegExp(
            "```" + escapeRegExp(block.language) + "\\s*\\n" + escapeRegExp(block.code) + "\\n```"
        );
        const match = remaining.match(fencePattern);

        if (match && match.index !== undefined) {
            const before = remaining.slice(0, match.index);
            if (before.trim()) {
                segments.push({ type: "text", content: before });
            }
            segments.push({
                type: "code",
                code: block.code,
                language: block.language,
                isCompletePolicy: block.isCompletePolicy,
            });
            remaining = remaining.slice(match.index + match[0].length);
        } else {
            // Try a more lenient match (handles variable whitespace)
            const startMarker = "```" + block.language;
            const startIdx = remaining.indexOf(startMarker);
            if (startIdx !== -1) {
                const afterOpen = remaining.indexOf("\n", startIdx);
                const closeIdx = remaining.indexOf("\n```", afterOpen);
                if (closeIdx !== -1) {
                    const before = remaining.slice(0, startIdx);
                    if (before.trim()) {
                        segments.push({ type: "text", content: before });
                    }
                    segments.push({
                        type: "code",
                        code: block.code,
                        language: block.language,
                        isCompletePolicy: block.isCompletePolicy,
                    });
                    remaining = remaining.slice(closeIdx + 4); // skip \n```
                }
            }
        }
    }

    if (remaining.trim()) {
        segments.push({ type: "text", content: remaining });
    }

    return segments;
}

function escapeRegExp(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Renders a line of inline markdown (bold, inline code).
 */
function renderInlineMarkdown(text: string): React.ReactNode[] {
    const nodes: React.ReactNode[] = [];
    // Match bold (**...**) and inline code (`...`)
    const inlinePattern = /(\*\*(.+?)\*\*|`([^`]+)`)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = inlinePattern.exec(text)) !== null) {
        if (match.index > lastIndex) {
            nodes.push(text.slice(lastIndex, match.index));
        }
        if (match[2]) {
            // Bold
            nodes.push(<strong key={match.index}>{match[2]}</strong>);
        } else if (match[3]) {
            // Inline code
            nodes.push(
                <code
                    key={match.index}
                    style={{
                        fontFamily: mono,
                        fontSize: "0.9em",
                        background: C.panel2,
                        padding: "1px 4px",
                        borderRadius: 3,
                        color: C.safe,
                    }}
                >
                    {match[3]}
                </code>
            );
        }
        lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
        nodes.push(text.slice(lastIndex));
    }

    return nodes;
}

/**
 * Renders a text segment as basic markdown (headings, lists, paragraphs).
 */
function renderTextSegment(text: string, segIndex: number): React.ReactNode {
    const lines = text.split("\n");
    const elements: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];

        // H2
        if (line.startsWith("## ")) {
            elements.push(
                <h2
                    key={`${segIndex}-${i}`}
                    style={{ fontSize: 16, fontWeight: 600, color: C.text, margin: "12px 0 4px" }}
                >
                    {renderInlineMarkdown(line.slice(3))}
                </h2>
            );
            i++;
            continue;
        }

        // H3
        if (line.startsWith("### ")) {
            elements.push(
                <h3
                    key={`${segIndex}-${i}`}
                    style={{ fontSize: 14, fontWeight: 600, color: C.text, margin: "10px 0 4px" }}
                >
                    {renderInlineMarkdown(line.slice(4))}
                </h3>
            );
            i++;
            continue;
        }

        // Unordered list items
        if (/^[\-\*]\s/.test(line)) {
            const items: React.ReactNode[] = [];
            while (i < lines.length && /^[\-\*]\s/.test(lines[i])) {
                items.push(
                    <li key={`${segIndex}-${i}`} style={{ marginBottom: 2 }}>
                        {renderInlineMarkdown(lines[i].slice(2))}
                    </li>
                );
                i++;
            }
            elements.push(
                <ul
                    key={`${segIndex}-ul-${i}`}
                    style={{ margin: "4px 0", paddingLeft: 20, color: C.text }}
                >
                    {items}
                </ul>
            );
            continue;
        }

        // Ordered list items
        if (/^\d+\.\s/.test(line)) {
            const items: React.ReactNode[] = [];
            while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
                const content = lines[i].replace(/^\d+\.\s/, "");
                items.push(
                    <li key={`${segIndex}-${i}`} style={{ marginBottom: 2 }}>
                        {renderInlineMarkdown(content)}
                    </li>
                );
                i++;
            }
            elements.push(
                <ol
                    key={`${segIndex}-ol-${i}`}
                    style={{ margin: "4px 0", paddingLeft: 20, color: C.text }}
                >
                    {items}
                </ol>
            );
            continue;
        }

        // Blank line → paragraph separator
        if (line.trim() === "") {
            i++;
            continue;
        }

        // Regular paragraph text - collect consecutive non-special lines
        const paraLines: string[] = [];
        while (
            i < lines.length &&
            lines[i].trim() !== "" &&
            !lines[i].startsWith("## ") &&
            !lines[i].startsWith("### ") &&
            !/^[\-\*]\s/.test(lines[i]) &&
            !/^\d+\.\s/.test(lines[i])
        ) {
            paraLines.push(lines[i]);
            i++;
        }

        if (paraLines.length > 0) {
            elements.push(
                <p
                    key={`${segIndex}-p-${i}`}
                    style={{ margin: "4px 0", lineHeight: 1.5, color: C.text }}
                >
                    {renderInlineMarkdown(paraLines.join(" "))}
                </p>
            );
        }
    }

    return <>{elements}</>;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
    content,
    onCopySnippet,
    onLoadPolicy,
}) => {
    try {
        const segments = splitIntoSegments(content);

        return (
            <div style={{ fontSize: 13, lineHeight: 1.5 }}>
                {segments.map((seg, idx) => {
                    if (seg.type === "text") {
                        return (
                            <div key={idx}>{renderTextSegment(seg.content, idx)}</div>
                        );
                    }
                    return (
                        <CodeBlock
                            key={idx}
                            code={seg.code}
                            language={seg.language}
                            isCompletePolicy={seg.isCompletePolicy}
                            onCopy={() => onCopySnippet(seg.code)}
                            onLoadPolicy={
                                seg.isCompletePolicy
                                    ? () => onLoadPolicy(seg.code)
                                    : undefined
                            }
                        />
                    );
                })}
            </div>
        );
    } catch {
        // Fallback: render raw content as preformatted text
        return (
            <pre
                style={{
                    fontFamily: mono,
                    fontSize: 13,
                    color: C.text,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    margin: 0,
                }}
            >
                {content}
            </pre>
        );
    }
};
