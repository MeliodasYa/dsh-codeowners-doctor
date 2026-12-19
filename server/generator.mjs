function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

export function generate({ input = "defaultTeam=@org/core secTeam=@org/security infraTeam=@org/platform" } = {}) {
  const kv = parseKv(input);
  const defaultTeam = kv.defaultTeam || "@org/core";
  const secTeam = kv.secTeam || "@org/security";
  const infraTeam = kv.infraTeam || "@org/platform";
  if (![defaultTeam, secTeam, infraTeam].every((t) => /^@[a-z0-9_-]+\/[a-z0-9_-]+$/i.test(t))) {
    return { ok: false, error: "Teams must match @org/team format." };
  }
  const code = [
    "# Default fallback owner FIRST (last-match-wins)",
    "* " + defaultTeam,
    "",
    "# High-sensitivity governance paths",
    "/.github/CODEOWNERS " + secTeam + " " + infraTeam,
    "/.github/workflows/ " + secTeam + " " + infraTeam,
    "/infra/ " + infraTeam,
    "/migrations/ " + defaultTeam + " " + infraTeam,
    "/src/auth/ " + secTeam,
  ].join("\n") + "\n";
  return { ok: true, defaultTeam, secTeam, infraTeam, code };
}
