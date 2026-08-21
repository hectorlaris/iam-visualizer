/**
 * Checks whether a string contains a complete IAM policy document.
 *
 * A complete policy must be valid JSON with:
 * - A `Version` field that is a string
 * - A `Statement` field that is either an array or an object
 */
export function isCompletePolicy(json: string): boolean {
    try {
        const parsed = JSON.parse(json);

        if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
            return false;
        }

        const hasVersion = typeof parsed.Version === "string";
        const hasStatement =
            Array.isArray(parsed.Statement) ||
            (parsed.Statement !== null &&
                typeof parsed.Statement === "object" &&
                !Array.isArray(parsed.Statement));

        return hasVersion && hasStatement;
    } catch {
        return false;
    }
}
