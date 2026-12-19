import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".mts", ".cts", ".py", ".json", ".yml", ".yaml", ".toml", ".sql", ".proto", ".caddy", ".conf"]);
const BASENAMES = new Set(["codeowners", "caddyfile"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  const base = path.basename(norm);
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js") || base === "package-lock.json" || base === "last-scan.json") return false;
  return BASENAMES.has(base) || EXTS.has(path.extname(norm));
}

function codeLines(text, ext, base = "") {
  let src = String(text || "");
  const hashComment = ext === ".py" || ext === ".yml" || ext === ".yaml" || ext === ".toml" || ext === ".conf" || base === "codeowners" || base === "caddyfile";
  if (!hashComment) src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return src.split(/\r?\n/).map((line) => (hashComment ? line.replace(/(^|\s)#.*$/, "$1") : line.replace(/(^|[^:"'\\])\/\/.*$/, "$1")));
}

export function scanText(rawText, fileLabel = ".github/CODEOWNERS") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const base = path.basename(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext, base);
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };

  let seenSpecific = false;
  let hasWorkflows = false;
  const seenPatterns = new Set();

  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    const parts = trimmed.split(/\s+/);
    const pattern = parts[0];
    const owners = parts.slice(1);
    if (pattern.includes(".github/workflows")) hasWorkflows = true;
    if (pattern === "*" && seenSpecific) {
      push("CODEOWNERS_TRAILING_WILDCARD_OVERRIDE", "CRITICAL", i, 0,
        "Last-match-wins: placing '*' after specific rules overrides every earlier security owner rule.",
        "Move the default '*' rule to the very top of CODEOWNERS.");
    }
    if (pattern !== "*") seenSpecific = true;
    if (seenPatterns.has(pattern)) {
      push("CODEOWNERS_DUPLICATE_CONFLICTING_PATTERN", "MEDIUM", i, 0,
        "Duplicate CODEOWNERS pattern silently shadows the earlier definition.",
        "Merge owners onto a single rule line per path pattern.");
    }
    seenPatterns.add(pattern);
    if (owners.some((o) => !o.startsWith("@") && !o.includes("@"))) {
      push("CODEOWNERS_MALFORMED_OWNER_HANDLE", "HIGH", i, 0,
        "Owner identifier omits '@' prefix (GitHub silently ignores invalid CODEOWNERS handles).",
        "Prefix usernames/teams with '@' (e.g. @org/security).");
    }
    if (owners.length === 1 && !owners[0].includes("/") && owners[0].startsWith("@")) {
      push("CODEOWNERS_SINGLE_PERSON_BUS_FACTOR", "MEDIUM", i, 0,
        "Assigning a path exclusively to a single individual creates review bottlenecks.",
        "Assign an @org/team group or at least two reviewers.");
    }
  }
  if (lines.some((l) => l.trim()) && !hasWorkflows) {
    push("CODEOWNERS_MISSING_WORKFLOWS_PROTECTION", "HIGH", 0, 0,
      "CODEOWNERS lacks an explicit owner rule protecting .github/workflows/ CI pipelines.",
      "Add '/.github/workflows/ @org/security @org/platform'.");
  }
  return findings;
}
