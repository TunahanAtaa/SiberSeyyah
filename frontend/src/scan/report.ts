/**
 * Tarama sonuçlarını tek dosyalık bir HTML raporu olarak indirir. Rapor kendi
 * stilini taşır; uygulamanın CSS'ine veya ağa bağımlı değildir.
 *
 * GÜVENLİK: hedeften gelen her değer (URL, parametre, kanıt, hata, metot)
 * escapeHtml'den geçmeden şablona konmaz.
 */

import { translate, type Lang, type MessageKey, type Translate } from "../i18n/index.ts";
import { formatDuration, formatSpan } from "../lib/time.ts";
import {
  buildFindingItems,
  countResults,
  getCertainty,
  getDisplayPath,
  getParamLabel,
  getUntestedReason,
  LEVELS,
  METHOD_KEYS,
  toMethod,
  type FindingItem,
  type Level,
} from "./findings.ts";
import { FIX_EXAMPLES } from "./fixExamples.ts";
import type { Category } from "./protocol.ts";
import type { ScanState, ScanStatus } from "./state.ts";

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ESCAPES[char]!);
}

// Tamamlanmamış tarama durumlarının rapordaki açıklaması
const INCOMPLETE_REASON_KEYS: Partial<Record<ScanStatus, MessageKey>> = {
  stopped: "reportReasonStopped",
  failed: "reportReasonFailed",
  disconnected: "reportReasonDisconnected",
};

const CATEGORY_LABELS: Record<Category, string> = { sqli: "SQL Injection", xss: "XSS" };
const ALWAYS_SHOWN: Level[] = ["critical", "high", "medium"];

/** depth: paneldeki iskandil işaretinin derinliği; seviye yalnız renkle anlatılmaz. */
const LEVEL_MARKS: Record<Level, { labelKey: MessageKey; depth: number }> = {
  critical: { labelKey: "sevCritical", depth: 4 },
  high: { labelKey: "sevHigh", depth: 3 },
  medium: { labelKey: "sevMedium", depth: 2 },
  low: { labelKey: "sevLow", depth: 1 },
  info: { labelKey: "sevInfo", depth: 1 },
  unclassified: { labelKey: "sevUnclassified", depth: 1 },
  untested: { labelKey: "untestedBadge", depth: 0 },
};

// Renkler src/styles/tokens.css değişkenlerinin kopyasıdır; orası değişirse burası da değişmeli.
const LIGHT = `
      --bg: #e7eeec; --surface: #f7faf9; --text: #0e282f; --secondary: #3a545a; --muted: #4e666b;
      --line: #c1d0cc; --control: #688286; --critical: #b02016; --high: #9e4200; --medium: #705200;
      --low: #185a8a; --info: #3a545a; --action: #10343d;`;
const DARK = `
      --bg: #0c1f25; --surface: #122930; --text: #eaf1ed; --secondary: #b1c6c4; --muted: #8fa8a8;
      --line: #29464e; --control: #6c8e92; --critical: #ff8177; --high: #ffa35e; --medium: #f0cc54;
      --low: #82c0e8; --info: #b1c6c4; --action: #f0e2b8;`;

const STYLES = `
    :root { color-scheme: light;${LIGHT} }
    @media screen and (prefers-color-scheme: dark) { :root { color-scheme: dark;${DARK} } }
    * { box-sizing: border-box; }
    html { -webkit-text-size-adjust: 100%; }
    body { margin: 0; padding: 56px 24px; background: var(--bg); color: var(--text); font: 15px/24px Archivo, system-ui, sans-serif; }
    main, header, footer { max-width: 920px; margin: 0 auto; }
    h1, h2, h3, p, dl, dd, ol, ul { margin: 0; padding: 0; }
    h1 { margin-top: 28px; font-size: 40px; line-height: 1.1; font-stretch: 116%; letter-spacing: -0.028em; }
    h2 { margin-top: 56px; font-size: 25px; line-height: 31px; font-stretch: 116%; letter-spacing: -0.02em; }
    h3 { font-size: 20px; line-height: 28px; }
    a { color: inherit; }
    code, pre { margin: 0; font: 12px/20px "Martian Mono", ui-monospace, Consolas, monospace; font-stretch: 75%; font-variant-ligatures: none; white-space: pre-wrap; overflow-wrap: anywhere; }
    .brand { display: flex; align-items: center; gap: 8px; font-weight: 700; }
    .brand svg { color: var(--action); }
    .meta { margin-top: 12px; color: var(--secondary); overflow-wrap: anywhere; }
    .scope { margin-top: 4px; color: var(--secondary); }
    .notice { margin-top: 20px; padding-left: 16px; border-left: 2px solid var(--medium); }
    .sounding { display: flex; margin-top: 40px; padding: 0 0 8px; border-top: 2px solid var(--action); list-style: none; }
    .sounding li { flex: 1 1 0; min-width: 0; }
    .sounding a { display: flex; flex-direction: column; align-items: center; text-decoration: none; font-size: 13px; font-weight: 600; }
    .sounding i { width: 1px; background: currentColor; }
    .sounding b { width: 11px; height: 11px; margin-top: -1px; border-radius: 50%; background: currentColor; }
    .levels { display: flex; flex-wrap: wrap; gap: 8px 28px; margin-top: 20px; }
    .level { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; white-space: nowrap; }
    .level svg { flex: none; }
    .levels strong { margin-left: 2px; color: var(--text); font-variant-numeric: tabular-nums; }
    .critical { color: var(--critical); } .high { color: var(--high); } .medium { color: var(--medium); }
    .low { color: var(--low); } .info { color: var(--info); } .unclassified { color: var(--secondary); } .untested { color: var(--muted); }
    .facts { margin-top: 20px; border-top: 1px solid var(--line); }
    .facts div { display: flex; justify-content: space-between; gap: 24px; padding: 9px 0; border-bottom: 1px solid var(--line); }
    .facts dt { color: var(--secondary); }
    .facts dd { font-weight: 600; text-align: right; font-variant-numeric: tabular-nums; }
    .aside { margin-top: 14px; color: var(--secondary); }
    table { width: 100%; margin-top: 16px; border-collapse: collapse; }
    th, td { padding: 9px 16px 9px 0; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
    th { color: var(--muted); font-size: 13px; font-weight: 600; }
    .n { width: 32px; color: var(--muted); font-variant-numeric: tabular-nums; }
    .finding { margin-top: 28px; padding: 24px; border: 1px solid var(--line); border-radius: 6px; background: var(--surface); }
    .finding header { max-width: none; margin: 0; }
    .tags { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; margin-bottom: 4px; }
    .tag { padding: 0 6px; border: 1px solid var(--control); border-radius: 3px; color: var(--secondary); font-size: 12px; line-height: 20px; font-weight: 600; }
    .tag.strong { border-style: dashed; }
    .finding h3 span { margin-right: 10px; color: var(--muted); }
    .finding .lead { color: var(--secondary); }
    .finding h4 { margin: 20px 0 4px; color: var(--muted); font-size: 14px; line-height: 21px; }
    .box { display: block; padding: 12px; border: 1px solid var(--line); border-radius: 6px; background: var(--bg); }
    .example { margin-top: 10px; }
    .example p { margin-top: 8px; font-size: 13px; line-height: 20px; font-weight: 600; }
    .example p:first-child { margin-top: 0; color: var(--muted); }
    .tech { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px 24px; }
    .tech dt { color: var(--muted); font-size: 13px; }
    .tech .wide { grid-column: 1 / -1; }
    footer { margin-top: 56px; padding-top: 16px; border-top: 1px solid var(--line); color: var(--muted); font-size: 13px; }
    @media (max-width: 640px) {
      body { padding: 28px 16px; }
      h1 { font-size: 30px; }
      .finding { padding: 16px; }
      .tech { grid-template-columns: minmax(0, 1fr); }
      .stack thead { display: none; }
      .stack tr { display: block; padding: 12px 0; border-bottom: 1px solid var(--line); }
      .stack td { display: block; width: auto; padding: 0 0 2px; border: 0; }
      .stack .n { display: none; }
    }
    @media print {
      :root { --bg: #ffffff; --surface: #ffffff; }
      body { padding: 0; font-size: 11pt; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
      h2, h3, h4, .finding header { break-after: avoid; }
      tr, .finding, .facts div, .notice, .sounding { break-inside: avoid; }
    }`;

const MARK = `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5 16.2 13.1 7.8 9.7Z" fill="currentColor"/><path d="M12 23.5 7.8 10.9 16.2 14.3Z" fill="currentColor" opacity=".55"/></svg>`;

function renderLevel(level: Level, t: Translate, count?: string | number): string {
  const { labelKey, depth } = LEVEL_MARKS[level];
  const y = 3 + depth * 3;
  const pin = depth
    ? `<path d="M6 2V${y}" stroke="currentColor" stroke-width="1.5"/><circle cx="6" cy="${y}" r="2.6" fill="currentColor"/>`
    : '<circle cx="6" cy="9" r="2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 1.5"/>';
  const icon = `<svg width="12" height="18" viewBox="0 0 12 18" aria-hidden="true"><path d="M1 2H11" stroke="currentColor" stroke-width="1.5" opacity=".6"/>${pin}</svg>`;
  return `<span class="level ${level}">${icon}${t(labelKey)}${count === undefined ? "" : ` <strong>${count}</strong>`}</span>`;
}

/** fontCss: gömülecek @font-face kuralları; verilmezse sistem yazı tipi kullanılır. */
export function buildHtmlReport(scan: ScanState, lang: Lang, fontCss = ""): string {
  const { targetUrl, results, endpoints, duration, status: scanStatus } = scan;
  const t: Translate = (key, data) => translate(lang, key, data);
  const items = buildFindingItems(results);
  const findings = items.filter((item) => item.level !== "untested");
  const untestedItems = items.filter((item) => item.level === "untested");
  const counts = countResults(results);

  // Yalnızca "completed" kesin sonuçtur; diğer her durumda sayılar alt sınırdır.
  const isIncomplete = scanStatus !== "completed";
  const emptyText = t(isIncomplete ? "reportEmptyIncomplete" : "reportEmpty");
  const formatCount = (count: number) => {
    if (!isIncomplete) return String(count);
    return count > 0 ? t("reportAtLeast", { n: count }) : t("reportUncertain");
  };

  const numberOf = new Map(findings.map((item, index) => [item.id, index + 1]));
  const getTitle = ({ category, result }: FindingItem) => {
    const method = toMethod(result.detection_method);
    return method ? t(`title_${method}`) : CATEGORY_LABELS[category];
  };
  const pathOf = ({ result }: FindingItem) => escapeHtml(getDisplayPath(result.target, targetUrl));
  const paramOf = ({ result }: FindingItem) => escapeHtml(getParamLabel(result.target.param_name, t) || "-");

  const notices: [string, string][] = [];
  if (isIncomplete) {
    notices.push([t("reportIncompleteTitle"), `${t(INCOMPLETE_REASON_KEYS[scanStatus] ?? "reportReasonEarly")} ${t("reportIncompleteBody")}`]);
  }
  if (counts.untested > 0) notices.push([`${t("reportUntested", { n: counts.untested })}.`, t("reportUntestedBody")]);
  if (scan.xssBudget !== null) notices.push(["", t("budgetNote", { n: scan.xssBudget })]);

  // Bulunma sırasıyla; panelin çizgisiyle aynı okunur
  const pins = findings
    .toSorted((a, b) => (scan.foundAt[a.id]?.at ?? 0) - (scan.foundAt[b.id]?.at ?? 0))
    .map((item) => {
      const n = numberOf.get(item.id)!;
      const { labelKey, depth } = LEVEL_MARKS[item.level];
      return `
        <li><a class="${item.level}" href="#bulgu-${n}" aria-label="${n}. ${t(labelKey)}: ${getTitle(item)}"><i style="height:${depth * 22}px"></i><b></b>${n}</a></li>`;
    });

  const levels = LEVELS.filter((level) => level !== "untested")
    .map((level) => ({ level, count: findings.filter((item) => item.level === level).length }))
    .filter(({ level, count }) => count > 0 || ALWAYS_SHOWN.includes(level))
    .map(({ level, count }) => renderLevel(level, t, formatCount(count)));

  const facts: [string, string | number][] = [
    [t("reportTested"), t("reportTestedSplit", { total: formatCount(counts.tested), sqli: results.sqli.length, xss: results.xss.length })],
    [t("reportVulns"), formatCount(counts.vulnerable)],
    [t("reportSafe"), formatCount(counts.safe)],
    [t("untestedBadge"), formatCount(counts.untested)],
    [t("reportDuration"), formatSpan(duration, lang)],
  ];

  // Bulgusu olmayan tür açıkça yazılır: "bakılmadı" ile "bulunmadı" karışmasın
  const emptyLines = (["sqli", "xss"] as const)
    .filter((category) => !findings.some((item) => item.category === category))
    .map((category) => {
      const untested = untestedItems.filter((item) => item.category === category).length;
      let text = emptyText;
      if (!isIncomplete && counts.total === 0) text = t("noTargetsFound");
      else if (!isIncomplete && untested > 0) text = t("reportEmptyUntested", { untested: t("reportUntested", { n: untested }) });
      return `
      <p class="aside"><strong>${CATEGORY_LABELS[category]}:</strong> ${text}</p>`;
    });

  const summaryRows = findings.map((item) => `
          <tr>
            <td class="n">${numberOf.get(item.id)}</td>
            <td>${renderLevel(item.level, t)}</td>
            <td><a href="#bulgu-${numberOf.get(item.id)}">${getTitle(item)}</a></td>
            <td><code>${pathOf(item)}</code></td>
            <td><code>${paramOf(item)}</code></td>
          </tr>`);

  const renderFinding = (item: FindingItem) => {
    const { result, category, level } = item;
    const { target } = result;
    const method = toMethod(result.detection_method);
    const certainty = getCertainty(result);
    const found = scan.foundAt[item.id];
    const example = method && FIX_EXAMPLES[method];
    const methodName = method ? t(METHOD_KEYS[method]) : escapeHtml(result.detection_method ?? "-");
    return `
      <article class="finding" id="bulgu-${numberOf.get(item.id)}">
        <header>
          <p class="tags">${renderLevel(level, t)}${certainty ? `<span class="tag ${certainty}">${t(certainty === "proven" ? "certaintyProven" : "certaintyStrong")}</span>` : ""}</p>
          <h3><span>${numberOf.get(item.id)}</span>${getTitle(item)}</h3>
          <p class="lead">${t(method ? `reason_${method}` : "reason_unknown")}</p>
        </header>
        <h4>${t("detailEvidence")}</h4>
        <code class="box">${escapeHtml(result.evidence || "-")}</code>${method && example ? `
        <h4>${t("detailFix")}</h4>
        <p>${t(`fix_${method}`)}</p>
        <div class="box example">
          <p>${t("detailExample")}</p>
          <p>${t("exampleBefore")}</p><pre>${escapeHtml(example.before)}</pre>
          <p>${t("exampleAfter")}</p><pre>${escapeHtml(example.after)}</pre>
        </div>` : ""}
        <h4>${t("detailMeaning")}</h4>
        <p>${t(method ? `meaning_${method}` : "meaning_unknown")}</p>
        <h4>${t("detailTech")}</h4>
        <dl class="tech">
          <div><dt>${t("detailMethod")}</dt><dd>${CATEGORY_LABELS[category]}, ${methodName}</dd></div>
          <div><dt>${t("detailParam")}</dt><dd><code>${paramOf(item)}</code></dd></div>
          <div><dt>${t("detailFoundAt")}</dt><dd>${found ? formatDuration(found.t) : "-"}</dd></div>
          <div class="wide"><dt>${t("detailAddress")}</dt><dd><code>${escapeHtml([target.method, target.url].filter(Boolean).join(" "))}</code></dd></div>
        </dl>
      </article>`;
  };

  const now = new Date();
  const scope = [
    t("reportScopePages", { n: scan.pageCount }),
    t(scan.withAuth ? "reportScopeAuth" : "reportScopeNoAuth"),
    t("reportScopeKinds"),
  ].join(" ");

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t("reportTitle")} - ${escapeHtml(targetUrl)}</title>
  <style>${fontCss}${STYLES}
  </style>
</head>
<body>
  <header>
    <p class="brand">${MARK}SiberSeyyah</p>
    <h1>${t("reportHeading")}</h1>
    <p class="meta">${t("reportTarget")}: <strong>${escapeHtml(targetUrl)}</strong><br>${t("reportDate")}: ${now.toLocaleString(lang === "tr" ? "tr-TR" : "en-GB")}</p>
    <p class="scope">${scope}</p>${notices.map(([title, body]) => `
    <div class="notice" role="note">${title && `<strong>${title}</strong><br>`}${body}</div>`).join("")}
  </header>
  <main>${pins.length ? `
    <ol class="sounding">${pins.join("")}
    </ol>` : ""}
    <section>
      <h2>${t("reportOverview")}</h2>
      <p class="levels">${levels.join("")}</p>
      <dl class="facts">${facts.map(([label, value]) => `
        <div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}
      </dl>
      <p class="aside">${t("reportNotSafe")}</p>
    </section>
    <section>
      <h2>${t("reportFindings")}</h2>${emptyLines.join("")}${findings.length ? `
      <table class="stack">
        <thead><tr><th class="n"></th><th>${t("reportColLevel")}</th><th>${t("reportColFinding")}</th><th>${t("detailAddress")}</th><th>${t("detailParam")}</th></tr></thead>
        <tbody>${summaryRows.join("")}
        </tbody>
      </table>${findings.map(renderFinding).join("")}` : ""}
    </section>${untestedItems.length ? `
    <section>
      <h2>${t("reportUntestedList")}</h2>
      <table class="stack">
        <thead><tr><th>${t("detailAddress")}</th><th>${t("detailParam")}</th><th>${t("reportColReason")}</th></tr></thead>
        <tbody>${untestedItems.map((item) => `
          <tr><td><code>${pathOf(item)}</code></td><td><code>${paramOf(item)}</code></td><td>${escapeHtml(getUntestedReason(item.result))}</td></tr>`).join("")}
        </tbody>
      </table>
    </section>` : ""}
    <section>
      <h2>${t("reportEndpoints")}</h2>${endpoints.length ? `
      <table>
        <thead><tr><th>${t("reportColMethod")}</th><th>${t("detailAddress")}</th></tr></thead>
        <tbody>${endpoints.map(({ method, url }) => `
          <tr><td><code>${escapeHtml(method)}</code></td><td><code>${escapeHtml(url)}</code></td></tr>`).join("")}
        </tbody>
      </table>` : `
      <p class="aside">${emptyText}</p>`}
    </section>
  </main>
  <footer>${t("reportFooter")}</footer>
</body>
</html>
`;
}

/** İndirilen dosyanın adını döner. */
export default async function downloadReport(scan: ScanState, lang: Lang): Promise<string> {
  const { loadReportFonts } = await import("./reportFonts.ts");
  const html = buildHtmlReport(scan, lang, await loadReportFonts());
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const host = URL.canParse(scan.targetUrl) ? new URL(scan.targetUrl).hostname.replace(/[^a-z0-9]/gi, "_").toLowerCase() : "hedef";
  const file = `siberseyyah-rapor-${host}.html`;

  const link = document.createElement("a");
  link.href = url;
  link.download = file;
  link.click();
  URL.revokeObjectURL(url);
  return file;
}
