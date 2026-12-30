/**
 * Tarama sonuçlarını tek dosyalık bir HTML raporu olarak indirir. Rapor kendi
 * stilini taşır; uygulamanın CSS'ine veya ağa bağımlı değildir.
 *
 * GÜVENLİK: hedeften gelen her değer (URL, parametre, kanıt, hata, metot)
 * escapeHtml'den geçmeden şablona konmaz.
 */

import { translate, type Lang, type MessageKey, type Translate } from "../i18n/index.ts";
import { formatDuration } from "../lib/time.ts";
import { buildFindingItems, countResults, getTargetPath, getUntestedReason, LEVELS, type FindingItem, type Level } from "./findings.ts";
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

const CATEGORY_LABELS: Record<Category, string> = { sqli: "SQLi", xss: "XSS" };
const CARD_TITLES: Record<Category, string> = { sqli: "SQL Injection", xss: "XSS (Cross-Site Scripting)" };
const ALWAYS_SHOWN: Level[] = ["critical", "high", "medium"];

// Seviye yalnız renkle anlatılmaz: ad + önem çubukları.
const LEVEL_BADGES: Record<Level, { labelKey: MessageKey; bars: number }> = {
  critical: { labelKey: "sevCritical", bars: 4 },
  high: { labelKey: "sevHigh", bars: 3 },
  medium: { labelKey: "sevMedium", bars: 2 },
  low: { labelKey: "sevLow", bars: 1 },
  info: { labelKey: "sevInfo", bars: 0 },
  unclassified: { labelKey: "sevUnclassified", bars: 0 },
  untested: { labelKey: "untestedBadge", bars: 0 },
};

// Renkler src/styles/tokens.css değişkenlerinin kopyasıdır; orası değişirse burası da değişmeli.
const STYLES = `
        :root {
            color-scheme: dark;
            --bg: #0c1f25; --surface: #122930; --inset: #1c3840;
            --text: #eaf1ed; --secondary: #b1c6c4; --muted: #8fa8a8;
            --border: #29464e; --control: #6c8e92;
            --accent: #f0e2b8; --success: #7ed2a6;
            --critical-fill: #d63026; --critical: #ff8177; --high: #ffa35e;
            --medium: #f0cc54; --low: #82c0e8; --info: #b1c6c4;
        }
        @media print {
            :root {
                color-scheme: light;
                --bg: #ffffff; --surface: #ffffff; --inset: #e7eeec;
                --text: #0e282f; --secondary: #3a545a; --muted: #4e666b;
                --border: #c1d0cc; --control: #688286;
                --accent: #705200; --success: #126545;
                --critical: #b02016; --high: #9e4200;
                --medium: #705200; --low: #185a8a; --info: #3a545a;
            }
            body { padding: 0 !important; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            tr, .card, .notice { break-inside: avoid; }
        }
        * { box-sizing: border-box; }
        body {
            margin: 0; padding: 40px 20px;
            background: var(--bg); color: var(--text);
            font: 14px/20px Archivo, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        .container { max-width: 1040px; margin: 0 auto; }
        header { margin-bottom: 24px; padding-bottom: 20px; border-bottom: 1px solid var(--border); }
        h1 { margin: 0 0 8px; font-size: 28px; line-height: 36px; }
        h1 span { color: var(--accent); }
        header p { margin: 0; color: var(--secondary); overflow-wrap: anywhere; }
        h2 { margin: 0; padding: 12px 16px; border-bottom: 1px solid var(--border); color: var(--secondary); font-size: 14px; }
        .notice, .card, .section { border: 1px solid var(--border); border-radius: 6px; background: var(--surface); }
        .notice { margin-bottom: 16px; padding: 16px; border-color: var(--accent); }
        .notice strong { color: var(--accent); }
        .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 12px; }
        .grid.three { grid-template-columns: repeat(3, 1fr); }
        .card { padding: 16px; }
        .card h3 { margin: 0 0 4px; color: var(--muted); font-size: 12px; line-height: 16px; font-weight: 600; }
        .value { font: 700 28px/36px ui-monospace, Consolas, monospace; }
        .value.found { color: var(--critical); }
        .value.clean { color: var(--success); }
        .value.uncertain { color: var(--accent); }
        .value.text { font-size: 20px; }
        .section { margin: 24px 0; overflow: hidden; }
        .levels { display: flex; flex-wrap: wrap; gap: 12px 24px; padding: 16px; }
        .levels > span { display: inline-flex; align-items: center; gap: 8px; }
        .levels b { font-family: ui-monospace, Consolas, monospace; }
        .scroll { overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 10px 16px; border-bottom: 1px solid var(--border); text-align: left; vertical-align: top; }
        th { color: var(--muted); font-size: 12px; font-weight: 600; white-space: nowrap; }
        tr:last-child td { border-bottom: 0; }
        td.empty { color: var(--secondary); }
        code { font: 12px/18px ui-monospace, Consolas, monospace; overflow-wrap: anywhere; white-space: pre-wrap; }
        .path { min-width: 160px; }
        .evidence { min-width: 240px; }
        .badge {
            display: inline-flex; align-items: center; gap: 4px; padding: 0 8px;
            border: 1px solid; border-radius: 3px;
            font-size: 12px; line-height: 20px; font-weight: 600; white-space: nowrap;
        }
        .badge.critical { border-color: var(--critical-fill); background: var(--critical-fill); color: #ffffff; }
        .badge.high { color: var(--high); }
        .badge.medium { color: var(--medium); }
        .badge.low { color: var(--low); }
        .badge.info { color: var(--info); }
        .badge.unclassified, .badge.untested { border-color: var(--control); color: var(--secondary); }
        .badge.untested { border-style: dashed; }
        .bars { display: inline-flex; align-items: flex-end; gap: 1px; }
        .bars i { width: 3px; background: currentColor; }
        .bars i.off { opacity: 0.3; }
        footer { margin-top: 32px; color: var(--muted); font-size: 12px; text-align: center; }
        @media (max-width: 700px) {
            body { padding: 20px 12px; }
            .grid, .grid.three { grid-template-columns: repeat(2, 1fr); }
        }`;

function renderBadge(level: Level, t: Translate): string {
  const { labelKey, bars } = LEVEL_BADGES[level];
  const icon = bars > 0
    ? `<span class="bars" aria-hidden="true">${[1, 2, 3, 4].map((n) => `<i${n > bars ? ' class="off"' : ""} style="height:${2 + n * 2}px"></i>`).join("")}</span>`
    : level === "untested" ? '<span aria-hidden="true">?</span>' : "";
  return `<span class="badge ${level}">${icon}${t(labelKey)}</span>`;
}

function renderCard(title: string, value: string | number, tone = ""): string {
  return `
            <div class="card">
                <h3>${title}</h3>
                <div class="value ${tone}${typeof value === "string" ? " text" : ""}">${value}</div>
            </div>`;
}

export function buildHtmlReport(scan: ScanState, lang: Lang): string {
  const { targetUrl, results, endpoints, duration, status: scanStatus } = scan;
  const t: Translate = (key, data) => translate(lang, key, data);
  const items = buildFindingItems(results);
  const countBy = (match: (item: FindingItem) => boolean) => items.filter(match).length;
  const { total: totalTargets, tested: testedCount, vulnerable: totalVulns, safe: safeCount, untested: untestedCount } = countResults(results);

  // Yalnızca "completed" kesin sonuçtur; diğer her durumda sayılar alt sınırdır.
  const isIncomplete = scanStatus !== "completed";
  const incompleteReason = t(INCOMPLETE_REASON_KEYS[scanStatus] ?? "reportReasonEarly");
  const untestedText = t("reportUntested", { n: untestedCount });
  const emptyText = t(isIncomplete ? "reportEmptyIncomplete" : "reportEmpty");

  const categories = (["sqli", "xss"] as const).map((id) => {
    const untested = countBy((item) => item.category === id && item.level === "untested");
    return { id, untested, vulns: countBy((item) => item.category === id) - untested };
  });
  const getEmptyFindingsText = (untested: number) => {
    if (isIncomplete) return emptyText;
    if (totalTargets === 0) return t("noTargetsFound");
    if (untested === 0) return emptyText;
    return t("reportEmptyUntested", { untested: t("reportUntested", { n: untested }) });
  };

  const formatCount = (count: number) => {
    if (!isIncomplete) return count;
    return count > 0 ? t("reportAtLeast", { n: count }) : t("reportUncertain");
  };
  // Yeşil yalnızca gerçekten test edilip temiz çıkan sonuç içindir
  const vulnTone = (count: number, untested: number) => {
    if (count > 0) return "found";
    return isIncomplete || untested > 0 || totalTargets === 0 ? "uncertain" : "clean";
  };

  const timeStr = formatDuration(duration);

  const levelSummary = LEVELS
    .filter((level) => level !== "untested")
    .map((level) => ({ level, count: countBy((item) => item.level === level) }))
    .filter(({ level, count }) => count > 0 || ALWAYS_SHOWN.includes(level))
    .map(({ level, count }) => `<span>${renderBadge(level, t)}<b>${formatCount(count)}</b></span>`)
    .join("");

  // Bulgusu olmayan tür açıkça yazılır: "bakılmadı" ile "bulunmadı" karışmasın
  const emptyRows = categories
    .filter(({ vulns }) => vulns === 0)
    .map(({ id, untested }) => `
                    <tr><td colspan="5" class="empty">${CATEGORY_LABELS[id]}: ${getEmptyFindingsText(untested)}</td></tr>`);

  const renderItem = ({ level, category, result }: FindingItem) => {
    const { target } = result;
    const detail = level === "untested" ? getUntestedReason(result) : result.evidence;
    return `
                    <tr>
                        <td>${renderBadge(level, t)}</td>
                        <td>${CATEGORY_LABELS[category]}</td>
                        <td class="path"><code>${escapeHtml(getTargetPath(target.url))}</code></td>
                        <td><code>${escapeHtml(target.param_name)}</code></td>
                        <td class="evidence"><code>${escapeHtml(detail || "-")}</code></td>
                    </tr>`;
  };
  const findingRows = [
    ...items.filter((item) => item.level !== "untested").map(renderItem),
    ...emptyRows,
    ...items.filter((item) => item.level === "untested").map(renderItem),
  ].join("");

  const endpointRows = endpoints.length > 0
    ? endpoints.map((ep) => `
                    <tr>
                        <td><code>${escapeHtml(ep.method)}</code></td>
                        <td><code>${escapeHtml(ep.url)}</code></td>
                    </tr>`).join("")
    : `
                    <tr><td colspan="2" class="empty">${emptyText}</td></tr>`;

  const now = new Date();

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${t("reportTitle")} - ${escapeHtml(targetUrl)}</title>
    <style>${STYLES}
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>Siber<span>Seyyah</span> ${t("reportHeading")}</h1>
            <p>${t("reportTarget")}: <strong>${escapeHtml(targetUrl)}</strong> | ${t("reportDate")}: ${now.toLocaleString(lang === "tr" ? "tr-TR" : "en-GB")}</p>
        </header>

${isIncomplete ? `        <div class="notice" role="alert">
            <strong>${t("reportIncompleteTitle")}</strong><br>
            ${incompleteReason} ${t("reportIncompleteBody")}
        </div>

` : ""}${untestedCount > 0 ? `        <div class="notice" role="alert">
            <strong>${untestedText}.</strong><br>
            ${t("reportUntestedBody")}
        </div>

` : ""}        <div class="grid">${renderCard(t("reportVulns"), formatCount(totalVulns), vulnTone(totalVulns, untestedCount))}${categories.map(({ id, vulns, untested }) => renderCard(CARD_TITLES[id], formatCount(vulns), vulnTone(vulns, untested))).join("")}${renderCard(t("reportDuration"), timeStr)}
        </div>
        <div class="grid three">${renderCard(t("reportTested"), formatCount(testedCount))}${renderCard(t("reportSafe"), formatCount(safeCount))}${renderCard(t("untestedBadge"), formatCount(untestedCount), untestedCount > 0 ? "uncertain" : "")}
        </div>

        <div class="section">
            <h2>${t("reportLevels")}</h2>
            <div class="levels">${levelSummary}</div>
        </div>

        <div class="section">
            <h2>${t("reportFindings")}</h2>
            <div class="scroll"><table>
                <thead>
                    <tr>
                        <th>${t("reportColLevel")}</th>
                        <th>${t("reportColType")}</th>
                        <th>${t("detailAddress")}</th>
                        <th>${t("detailParam")}</th>
                        <th>${t("reportColEvidence")}</th>
                    </tr>
                </thead>
                <tbody>${findingRows}
                </tbody>
            </table></div>
        </div>

        <div class="section">
            <h2>${t("reportEndpoints")}</h2>
            <div class="scroll"><table>
                <thead>
                    <tr>
                        <th>${t("reportColMethod")}</th>
                        <th>URL</th>
                    </tr>
                </thead>
                <tbody>${endpointRows}
                </tbody>
            </table></div>
        </div>

        <footer>
            ${t("reportFooter")}<br>
            SiberSeyyah &copy; ${now.getFullYear()}
        </footer>
    </div>
</body>
</html>
`;
}

/** İndirilen dosyanın adını döner. */
export default function downloadReport(scan: ScanState, lang: Lang): string {
  const url = URL.createObjectURL(new Blob([buildHtmlReport(scan, lang)], { type: "text/html;charset=utf-8" }));
  const host = URL.canParse(scan.targetUrl) ? new URL(scan.targetUrl).hostname.replace(/[^a-z0-9]/gi, "_").toLowerCase() : "hedef";
  const file = `siberseyyah-rapor-${host}.html`;

  const link = document.createElement("a");
  link.href = url;
  link.download = file;
  link.click();
  URL.revokeObjectURL(url);
  return file;
}
