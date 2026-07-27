export type Level = "danger" | "warn" | "safe";

export interface Finding {
  level: Level;
  msg: string;
}

export interface AnalyzedStatement {
  idx: number;
  sid: string;
  effect: string;
  actions: string[];
  resources: string[];
  hasCondition: boolean;
  condition?: Record<string, unknown>;
  findings: Finding[];
  worstLevel: Level;
}

// Actions that grant meaningful power over identity, secrets, or account
// boundaries. Not exhaustive — a starting set worth flagging when granted
// without a Condition block.
const SENSITIVE_ACTIONS = [
  "iam:createaccesskey",
  "iam:attachuserpolicy",
  "iam:attachrolepolicy",
  "iam:putuserpolicy",
  "iam:putrolepolicy",
  "iam:createpolicyversion",
  "iam:passrole",
  "iam:createuser",
  "sts:assumerole",
  "kms:decrypt",
  "kms:disablekey",
  "organizations:leaveorganization",
];

function normalizeToArray(v: unknown): string[] {
  if (v == null) return [];
  return (Array.isArray(v) ? v : [v]).map(String);
}

interface RawStatement {
  Sid?: string;
  Effect?: string;
  Action?: unknown;
  NotAction?: unknown;
  Resource?: unknown;
  NotResource?: unknown;
  Condition?: Record<string, unknown>;
}

export function analyzeStatement(
  stmt: RawStatement,
  idx: number
): AnalyzedStatement {
  const findings: Finding[] = [];
  const actions = normalizeToArray(stmt.Action ?? stmt.NotAction);
  const resources = normalizeToArray(stmt.Resource ?? stmt.NotResource);
  const hasCondition = !!stmt.Condition && Object.keys(stmt.Condition).length > 0;
  const effect = stmt.Effect || "Allow";
  const isAllow = effect === "Allow";

  const hasWildcardAction = actions.some((a) => a === "*" || a.endsWith(":*"));
  const hasFullWildcardAction = actions.includes("*");
  const hasWildcardResource = resources.some((r) => r === "*");

  const lowerActions = actions.map((a) => a.toLowerCase());
  const sensitiveHits = lowerActions.filter((a) =>
    SENSITIVE_ACTIONS.includes(a)
  );

  if (isAllow && hasFullWildcardAction && hasWildcardResource) {
    findings.push({
      level: "danger",
      msg: "Grants every action on every resource — full administrative access.",
    });
  } else {
    if (isAllow && hasWildcardAction) {
      findings.push({
        level: "warn",
        msg: "Uses a wildcard action (service:*) — broader than most least-privilege policies need.",
      });
    }
    if (isAllow && hasWildcardResource && actions.length > 0) {
      findings.push({
        level: "warn",
        msg: 'Resource is "*" — not scoped to specific ARNs.',
      });
    }
  }

  if (isAllow && lowerActions.includes("iam:passrole") && !hasCondition) {
    findings.push({
      level: "danger",
      msg: "iam:PassRole with no condition — can hand any role to a service, a classic privilege-escalation path.",
    });
  }

  if (isAllow && sensitiveHits.length > 0 && !hasCondition) {
    const unique = [...new Set(sensitiveHits)];
    findings.push({
      level: "warn",
      msg: `Sensitive action${unique.length > 1 ? "s" : ""} (${unique.join(
        ", "
      )}) allowed with no Condition block.`,
    });
  }

  if (isAllow && !hasCondition && !hasWildcardAction && !hasWildcardResource) {
    findings.push({
      level: "safe",
      msg: "Scoped actions and resources — reasonable least-privilege shape.",
    });
  } else if (isAllow && hasCondition) {
    findings.push({
      level: "safe",
      msg: "Condition block present — access is gated, not unconditional.",
    });
  }

  const worstLevel: Level = findings.some((f) => f.level === "danger")
    ? "danger"
    : findings.some((f) => f.level === "warn")
    ? "warn"
    : "safe";

  return {
    idx,
    sid: stmt.Sid || `Statement ${idx + 1}`,
    effect,
    actions,
    resources,
    hasCondition,
    condition: stmt.Condition,
    findings,
    worstLevel,
  };
}

export function analyzePolicy(policyJson: unknown): AnalyzedStatement[] {
  if (!policyJson || typeof policyJson !== "object") return [];
  const raw = (policyJson as { Statement?: unknown }).Statement;
  const arr: RawStatement[] = Array.isArray(raw)
    ? (raw as RawStatement[])
    : raw
    ? [raw as RawStatement]
    : [];
  return arr.map((s, i) => analyzeStatement(s, i));
}
