/**
 * dsh-codeowners-doctor — Browser UI (Apple HIG CODEOWNERS Doctor Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-codeowners-doctor",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-codeowners-doctor-panel";
    const SIDE_ID = "dsh-codeowners-doctor-side";
    const API_BASE = "/dsh-codeowners-doctor/api";
    const STYLE_ID = "dsh-codeowners-doctor-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "CODEOWNERS Doctor",
        "subtitle": "Late '*' Override · Unowned Workflows · Missing '@' · Bus Factor=1 · Duplicate Rule",
        "auditTab": "Governance Gaps",
        "guardTab": "CODEOWNERS Gen",
        "hits": "Owner Gaps",
        "scanBtn": "Audit CODEOWNERS",
        "genBtn": "Generate CODEOWNERS",
        "noScan": "Click Audit CODEOWNERS to verify CI workflows and auth directories require team review.",
        "cleanMsg": "CODEOWNERS rules order wildcards first, use valid @teams, and protect CI/security."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "CODEOWNERS Doctor 评审治理诊断",
        "subtitle": "末尾 * 覆盖前规 · 漏管工作流 · 缺 @ 标识 · 单人评审瓶颈 · 路径重复冲突",
        "auditTab": "治理缺口",
        "guardTab": "模板生成",
        "hits": "治理隐患",
        "scanBtn": "审计 CODEOWNERS",
        "genBtn": "生成分层 CODEOWNERS",
        "noScan": "点击「审计 CODEOWNERS」，防止末尾通配符悄悄让 CI 工作流失去安全团队把关。",
        "cleanMsg": "规则优先级、团队句柄格式与关键敏感路径保护均符合治理基线！"
      }
    };

    const CSS = `
.co-root { --co-bg:#f5f5f7; --co-surface:#ffffff; --co-glass:rgba(255,255,255,0.78); --co-fill:rgba(118,118,128,0.12); --co-border:rgba(60,60,67,0.12); --co-text:#1d1d1f; --co-text-2:rgba(29,29,31,0.68); --co-blue:#0071e3; --co-green:#248a3d; --co-red:#d70015; --co-red-tint:rgba(255,59,48,0.14); --co-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --co-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--co-font); color:var(--co-text); background:var(--co-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .co-root,[data-theme="dark"] .co-root,[data-color-mode="dark"] .co-root { --co-bg:#000000; --co-surface:#1c1c1e; --co-glass:rgba(28,28,30,0.78); --co-fill:rgba(118,118,128,0.24); --co-border:rgba(255,255,255,0.12); --co-text:#f5f5f7; --co-text-2:rgba(245,245,247,0.70); --co-blue:#0a84ff; --co-green:#30d158; --co-red:#ff453a; --co-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .co-root { --co-bg:#000000; --co-surface:#1c1c1e; --co-glass:rgba(28,28,30,0.78); --co-fill:rgba(118,118,128,0.24); --co-border:rgba(255,255,255,0.12); --co-text:#f5f5f7; --co-text-2:rgba(245,245,247,0.70); --co-blue:#0a84ff; --co-green:#30d158; --co-red:#ff453a; --co-red-tint:rgba(255,69,58,0.18); } }
.co-num { font-variant-numeric:tabular-nums; }
.co-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--co-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--co-border); flex-wrap:wrap; }
.co-seg { display:inline-flex; padding:2px; gap:2px; background:var(--co-fill); border-radius:10px; }
.co-seg button { border:0; background:transparent; color:var(--co-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.co-seg button[aria-selected="true"] { background:var(--co-surface); color:var(--co-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.co-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--co-fill); color:var(--co-text); }
.co-btn-primary { background:var(--co-blue); color:#fff; }
.co-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.co-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.co-card { background:var(--co-surface); border:1px solid var(--co-border); border-radius:14px; padding:13px 15px; }
.co-kpi-label { font-size:11px; color:var(--co-text-2); font-weight:500; }
.co-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.co-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--co-border); background:var(--co-fill); cursor:pointer; }
.co-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.co-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--co-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--co-text); font-family:var(--co-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M8 8L12 8L12 12L8 12L8 8M5 19L7 15L13 15L15 19M15 11L19 11M17 9L17 13" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "co-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("defaultTeam=@org/core secTeam=@org/security infraTeam=@org/platform");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "co-root" },
        h("div", { className: "co-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--co-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "co-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "co-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "co-btn co-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "co-body" },
          h("div", { className: "co-bento co-num" },
            h("div", { className: "co-card" }, h("div", { className: "co-kpi-label" }, t.filesScanned), h("div", { className: "co-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "co-card" }, h("div", { className: "co-kpi-label" }, t.hits), h("div", { className: "co-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--co-red)" : "var(--co-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "co-card" }, h("div", { className: "co-kpi-label" }, t.critical), h("div", { className: "co-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--co-red)" : "var(--co-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "co-card" }, h("div", { className: "co-kpi-label" }, t.liveAlerts), h("div", { className: "co-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "co-card", style: { color: "var(--co-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "co-card", style: { color: "var(--co-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "co-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--co-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "co-badge", style: { background: "var(--co-red-tint)", color: "var(--co-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--co-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--co-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "co-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "co-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "co-btn co-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--co-mono)", fontSize: 11.5, background: "var(--co-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "co-pill co-num", onClick, title: "Open CODEOWNERS Doctor" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `OWNERS · ${c} gaps` : "OWNERS · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 162, label: () => "CODEOWNERS Doctor" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "CODEOWNERS Doctor",
          guide: [{ id: "coguide", order: 152, title: () => "CODEOWNERS Doctor", description: () => "GitHub CODEOWNERS Governance & Security Coverage Auditor" }],
        }), "dsh-codeowners-doctor: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-codeowners-doctor-hdr", order: 134 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
