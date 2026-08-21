/**
 * Default character count threshold above which a response should be collapsed.
 */
const DEFAULT_THRESHOLD = 1500;

/**
 * Determines whether an agent response should be rendered with collapsible sections.
 *
 * Returns `true` if the content length exceeds the configured threshold,
 * `false` otherwise.
 */
export function shouldCollapse(
    content: string,
    threshold: number = DEFAULT_THRESHOLD
): boolean {
    return content.length > threshold;
}
