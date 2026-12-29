/**
 * utils/reportGenerator.js
 * -------------------------
 * Tarama sonuçlarını tek dosyalık (standalone) bir HTML raporu olarak indirir.
 * Rapor kendi stilini taşır; uygulamanın CSS'ine veya ağa bağımlı değildir.
 *
 * GÜVENLİK: hedeften gelen her değer (URL, parametre, kanıt, hata, metod)
 * escapeHtml'den geçmeden şablona konmaz.
 */

import escapeHtml from "./escapeHtml";
import { buildFindingItems, getTargetPath, LEVELS } from "./findings";

// Tamamlanmamış tarama durumlarının rapordaki açıklaması
const INCOMPLETE_REASON_KEYS = {
  stopped: "reportReasonStopped",
  failed: "reportReasonFailed",
  disconnected: "reportReasonDisconnected",
};

const CATEGORY_LABELS = { sqli: "SQLi", xss: "XSS" };
const CARD_TITLES = { sqli: "SQL Injection", xss: "XSS (Cross-Site Scripting)" };
const ALWAYS_SHOWN = ["critical", "high", "medium"];

// Rozet dili components/ui/Badge.jsx ile aynıdır: ad + önem çubukları.
const LEVEL_BADGES = {
  critical: { labelKey: "sevCritical", bars: 4 },
  high: { labelKey: "sevHigh", bars: 3 },
  medium: { labelKey: "sevMedium", bars: 2 },
  low: { labelKey: "sevLow", bars: 1 },
  info: { labelKey: "sevInfo", bars: 0 },
  unclassified: { labelKey: "sevUnclassified", bars: 0 },
  untested: { labelKey: "untestedBadge", bars: 0 },
};

// Renkler src/index.css değişkenlerinin kopyasıdır; orası değişirse burası da değişmeli.
const STYLES = `
        :root {
            color-scheme: dark;
            --bg: #090d16; --surface: #111726; --inset: #161f34;
            --text: #e5eef9; --secondary: #a3b3cb; --muted: #8494ad;
            --border: #2a364c; --control: #64748b;
            --accent: #f59e0b; --success: #34d399;
            --critical-fill: #dc2626; --critical: #ff6b6b; --high: #ff8a7a;
            --medium: #e8b4a8; --low: #8fb4d9; --info: #a3b3cb;
        }
        @media print {
            :root {
                color-scheme: light;
                --bg: #ffffff; --surface: #ffffff; --inset: #f1f5f9;
                --text: #0f172a; --secondary: #475569; --muted: #5b6b82;
                --border: #e2e8f0; --control: #7c8ba1;
                --accent: #b45309; --success: #047857;
                --critical: #b91c1c; --high: #be3a2b;
                --medium: #8a4b3c; --low: #2f6399; --info: #475569;
            }
            body { padding: 0 !important; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            tr, .card, .notice { break-inside: avoid; }
        }
        * { box-sizing: border-box; }
        body {
            margin: 0; padding: 40px 20px;
            background: var(--bg); color: var(--text);
            font: 14px/20px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        .container { max-width: 1040px; margin: 0 auto; }
        header { margin-bottom: 24px; padding-bottom: 20px; border-bottom: 1px solid var(--border); }
        h1 { margin: 0 0 8px; font-size: 28px; line-height: 36px; }
        h1 span { color: var(--accent); }
        header p { margin: 0; color: var(--secondary); overflow-wrap: anywhere; }
        h2 { margin: 0; padding: 12px 16px; border-bottom: 1px solid var(--border); color: var(--secondary); font-size: 14px; }
        .notice, .card, .section { border: 1px solid var(--border); border-radius: 12px; background: var(--surface); }
        .notice { margin-bottom: 16px; padding: 16px; border-color: var(--accent); }
        .notice strong { color: var(--accent); }
        .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 12px; }
        .grid.three { grid-template-columns: repeat(3, 1fr); }
        .card { padding: 16px; }
        .card h3 { margin: 0 0 4px; color: var(--muted); font-size: 12px; line-height: 16px; font-weight: 600; }
        .value { font: 700 28px/36px "JetBrains Mono", ui-monospace, Consolas, monospace; }
        .value.found { color: var(--critical); }
        .value.clean { color: var(--success); }
        .value.uncertain { color: var(--accent); }
        .value.text { font-size: 20px; }
        .section { margin: 24px 0; overflow: hidden; }
        .levels { display: flex; flex-wrap: wrap; gap: 12px 24px; padding: 16px; }
        .levels > span { display: inline-flex; align-items: center; gap: 8px; }
        .levels b { font-family: "JetBrains Mono", ui-monospace, Consolas, monospace; }
        .scroll { overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 10px 16px; border-bottom: 1px solid var(--border); text-align: left; vertical-align: top; }
        th { color: var(--muted); font-size: 12px; font-weight: 600; white-space: nowrap; }
        tr:last-child td { border-bottom: 0; }
        td.empty { color: var(--secondary); }
        code { font: 12px/18px "JetBrains Mono", ui-monospace, Consolas, monospace; overflow-wrap: anywhere; white-space: pre-wrap; }
        .path { min-width: 160px; }
        .evidence { min-width: 240px; }
        .badge {
            display: inline-flex; align-items: center; gap: 4px; padding: 0 8px;
            border: 1px solid; border-radius: 4px;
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

function renderBadge(level, t) {
  const { labelKey, bars } = LEVEL_BADGES[level];
  const icon = bars > 0
    ? `<span class="bars" aria-hidden="true">${[1, 2, 3, 4].map((n) => `<i${n > bars ? ' class="off"' : ""} style="height:${2 + n * 2}px"></i>`).join("")}</span>`
    : level === "untested" ? '<span aria-hidden="true">?</span>' : "";
  return `<span class="badge ${level}">${icon}${t(labelKey)}</span>`;
}

function renderCard(title, value, tone = "") {
  return `
            <div class="card">
                <h3>${title}</h3>
                <div class="value ${tone}${typeof value === "string" ? " text" : ""}">${value}</div>
            </div>`;
}

function buildHtmlReport({ targetUrl, sqliResults, xssResults, endpoints, elapsedTime, scanStatus, lang, t, formatT }) {
  const items = buildFindingItems(sqliResults, xssResults);
  const countBy = (match) => items.filter(match).length;
  const untestedCount = countBy((item) => item.level === "untested");
  const totalVulns = items.length - untestedCount;
  const totalTargets = sqliResults.length + xssResults.length;
  const testedCount = totalTargets - untestedCount;
  const safeCount = testedCount - totalVulns;

  // Yalnızca "completed" kesin sonuçtur; diğer her durumda sayılar alt sınırdır.
  const isIncomplete = scanStatus !== "completed";
  const incompleteReason = t(INCOMPLETE_REASON_KEYS[scanStatus] || "reportReasonEarly");
  const untestedText = formatT("reportUntested", { n: untestedCount });
  const emptyText = t(isIncomplete ? "reportEmptyIncomplete" : "reportEmpty");

  const categories = ["sqli", "xss"].map((id) => {
    const untested = countBy((item) => item.category === id && item.level === "untested");
    return { id, untested, vulns: countBy((item) => item.category === id) - untested };
  });
  const getEmptyFindingsText = (untested) => {
    if (isIncomplete) return emptyText;
    if (totalTargets === 0) return t("noTargetsFound");
    if (untested === 0) return emptyText;
    return formatT("reportEmptyUntested", { untested: formatT("reportUntested", { n: untested }) });
  };

  const formatCount = (count) => {
    if (!isIncomplete) return count;
    return count > 0 ? formatT("reportAtLeast", { n: count }) : t("reportUncertain");
  };
  // Yeşil yalnızca gerçekten test edilip temiz çıkan sonuç içindir
  const vulnTone = (count, untested) => {
    if (count > 0) return "found";
    return isIncomplete || untested > 0 || totalTargets === 0 ? "uncertain" : "clean";
  };

  const mins = Math.floor(elapsedTime / 60);
  const secs = elapsedTime % 60;
  const timeStr = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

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

  const renderItem = ({ level, category, result }) => {
    const { target } = result;
    const detail = level === "untested" ? result.error || result.stored_check?.error : result.evidence;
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
            SiberSeyyah Enterprise &copy; ${now.getFullYear()}
        </footer>
    </div>
</body>
</html>
`;
}

export default function downloadHtmlReport(data) {
  const blob = new Blob([buildHtmlReport(data)], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  let host = "hedef";
  try {
    host = new URL(data.targetUrl).hostname.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  } catch {
    // Geçersiz URL: genel dosya adı kullanılır
  }

  const a = document.createElement("a");
  a.href = url;
  a.download = `siberseyyah-rapor-${host}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
