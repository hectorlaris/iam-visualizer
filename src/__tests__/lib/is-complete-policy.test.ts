import { describe, it, expect } from "vitest";
import { isCompletePolicy } from "../../lib/is-complete-policy";

describe("isCompletePolicy", () => {
    it("returns true for a valid policy with Version and Statement array", () => {
        const policy = JSON.stringify({
            Version: "2012-10-17",
            Statement: [
                { Effect: "Allow", Action: "s3:GetObject", Resource: "*" },
            ],
        });
        expect(isCompletePolicy(policy)).toBe(true);
    });

    it("returns true for a valid policy with Statement as a single object", () => {
        const policy = JSON.stringify({
            Version: "2012-10-17",
            Statement: { Effect: "Deny", Action: "*", Resource: "*" },
        });
        expect(isCompletePolicy(policy)).toBe(true);
    });

    it("returns false when Version is missing", () => {
        const json = JSON.stringify({
            Statement: [{ Effect: "Allow", Action: "*", Resource: "*" }],
        });
        expect(isCompletePolicy(json)).toBe(false);
    });

    it("returns false when Statement is missing", () => {
        const json = JSON.stringify({
            Version: "2012-10-17",
        });
        expect(isCompletePolicy(json)).toBe(false);
    });

    it("returns false when Version is not a string", () => {
        const json = JSON.stringify({
            Version: 2012,
            Statement: [],
        });
        expect(isCompletePolicy(json)).toBe(false);
    });

    it("returns false when Statement is a primitive", () => {
        const json = JSON.stringify({
            Version: "2012-10-17",
            Statement: "not-valid",
        });
        expect(isCompletePolicy(json)).toBe(false);
    });

    it("returns false when Statement is null", () => {
        const json = JSON.stringify({
            Version: "2012-10-17",
            Statement: null,
        });
        expect(isCompletePolicy(json)).toBe(false);
    });

    it("returns false for invalid JSON", () => {
        expect(isCompletePolicy("not json at all")).toBe(false);
    });

    it("returns false for an empty string", () => {
        expect(isCompletePolicy("")).toBe(false);
    });

    it("returns false for a JSON array", () => {
        expect(isCompletePolicy('[{"Version": "2012-10-17"}]')).toBe(false);
    });

    it("returns false for JSON null", () => {
        expect(isCompletePolicy("null")).toBe(false);
    });

    it("returns true for empty Statement array with valid Version", () => {
        const json = JSON.stringify({
            Version: "2012-10-17",
            Statement: [],
        });
        expect(isCompletePolicy(json)).toBe(true);
    });
});
