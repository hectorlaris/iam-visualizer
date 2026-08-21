import { describe, it, expect } from "vitest";
import { parseCodeBlocks } from "../../lib/parse-code-blocks";

describe("parseCodeBlocks", () => {
    it("extracts a single code block with language", () => {
        const markdown = `Some text

\`\`\`json
{"Version": "2012-10-17"}
\`\`\`

More text`;

        const result = parseCodeBlocks(markdown);
        expect(result).toHaveLength(1);
        expect(result[0].code).toBe('{"Version": "2012-10-17"}');
        expect(result[0].language).toBe("json");
        expect(result[0].isCompletePolicy).toBe(false);
    });

    it("extracts multiple code blocks", () => {
        const markdown = `\`\`\`typescript
const x = 1;
\`\`\`

\`\`\`python
print("hello")
\`\`\``;

        const result = parseCodeBlocks(markdown);
        expect(result).toHaveLength(2);
        expect(result[0].language).toBe("typescript");
        expect(result[0].code).toBe("const x = 1;");
        expect(result[1].language).toBe("python");
        expect(result[1].code).toBe('print("hello")');
    });

    it("handles blocks without language tags", () => {
        const markdown = `\`\`\`
some code here
\`\`\``;

        const result = parseCodeBlocks(markdown);
        expect(result).toHaveLength(1);
        expect(result[0].language).toBe("");
        expect(result[0].code).toBe("some code here");
    });

    it("handles empty code blocks", () => {
        const markdown = `\`\`\`json
\`\`\``;

        const result = parseCodeBlocks(markdown);
        expect(result).toHaveLength(1);
        expect(result[0].code).toBe("");
        expect(result[0].language).toBe("json");
    });

    it("handles nested backticks (using more backticks for outer fence)", () => {
        const markdown = `\`\`\`\`markdown
Here is some markdown:
\`\`\`json
{"key": "value"}
\`\`\`
\`\`\`\``;

        const result = parseCodeBlocks(markdown);
        expect(result).toHaveLength(1);
        expect(result[0].language).toBe("markdown");
        expect(result[0].code).toContain("```json");
        expect(result[0].code).toContain('{"key": "value"}');
    });

    it("returns empty array for markdown with no code blocks", () => {
        const markdown = "Just some plain text\n\nWith paragraphs.";
        const result = parseCodeBlocks(markdown);
        expect(result).toHaveLength(0);
    });

    it("handles multiline code content", () => {
        const markdown = `\`\`\`json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "*"
    }
  ]
}
\`\`\``;

        const result = parseCodeBlocks(markdown);
        expect(result).toHaveLength(1);
        expect(result[0].code).toContain('"Version": "2012-10-17"');
        expect(result[0].code).toContain('"Statement"');
    });

    it("handles unclosed code blocks (treats as block until EOF)", () => {
        const markdown = `\`\`\`json
{"key": "value"}`;

        const result = parseCodeBlocks(markdown);
        expect(result).toHaveLength(1);
        expect(result[0].code).toBe('{"key": "value"}');
    });

    it("handles empty string input", () => {
        const result = parseCodeBlocks("");
        expect(result).toHaveLength(0);
    });

    it("does not treat inline backticks as code blocks", () => {
        const markdown = "Use `code` inline and ``double`` too.";
        const result = parseCodeBlocks(markdown);
        expect(result).toHaveLength(0);
    });
});
