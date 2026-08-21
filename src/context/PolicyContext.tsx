import React, { createContext, useContext, useMemo, useState } from "react";
import { analyzePolicy, AnalyzedStatement } from "../lib/analyze";
import { SAMPLES } from "../lib/samples";

const DEFAULT_POLICY = SAMPLES["Overly broad admin"];

export interface PolicyContextValue {
    rawJson: string;
    setRawJson: (json: string) => void;
    parsedPolicy: object | null;
    statements: AnalyzedStatement[];
    isValid: boolean;
}

const PolicyContext = createContext<PolicyContextValue | undefined>(undefined);

export function PolicyProvider({ children }: { children: React.ReactNode }) {
    const [rawJson, setRawJson] = useState(JSON.stringify(DEFAULT_POLICY, null, 2));

    const parsedPolicy = useMemo(() => {
        try {
            return JSON.parse(rawJson);
        } catch {
            return null;
        }
    }, [rawJson]);

    const isValid = useMemo(() => {
        if (!parsedPolicy || typeof parsedPolicy !== "object") return false;
        return "Statement" in parsedPolicy;
    }, [parsedPolicy]);

    const statements = useMemo(
        () => (parsedPolicy ? analyzePolicy(parsedPolicy) : []),
        [parsedPolicy]
    );

    const value: PolicyContextValue = {
        rawJson,
        setRawJson,
        parsedPolicy,
        statements,
        isValid,
    };

    return (
        <PolicyContext.Provider value={value}>
            {children}
        </PolicyContext.Provider>
    );
}

export function usePolicyContext(): PolicyContextValue {
    const ctx = useContext(PolicyContext);
    if (!ctx) {
        throw new Error("usePolicyContext must be used within a PolicyProvider");
    }
    return ctx;
}
