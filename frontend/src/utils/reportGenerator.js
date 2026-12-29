/**
 * utils/reportGenerator.js
 * -------------------------
 * SiberSeyyah tarama sonuçlarını bağımsız (standalone) bir HTML dosyası olarak
 * hazırlayıp indirten yardımcı fonksiyon.
 */

import escapeHtml from "./escapeHtml";
import isUntested from "./isUntested";

// Tamamlanmamış tarama durumlarının rapordaki açıklaması
const INCOMPLETE_REASONS = {
  stopped: "Tarama kullanıcı tarafından durduruldu.",
  failed: "Tarama bir hata nedeniyle yarıda kaldı.",
  disconnected: "Tarama sunucusuyla bağlantı koptu.",
};

export default function generateHtmlReport({
  targetUrl,
  sqliResults,
  xssResults,
  endpoints,
  elapsedTime,
  scanStatus,
  t,
  formatT,
}) {
  const sqliVulnerable = (sqliResults || []).filter(r => r.vulnerable);
  const xssVulnerable = (xssResults || []).filter(r => r.vulnerable);
  
  const totalSqli = sqliVulnerable.length;
  const totalXss = xssVulnerable.length;
  const totalVulns = totalSqli + totalXss;

  // Yalnızca "completed" kesin sonuçtur; diğer her durumda sayılar alt sınırdır.
  const isIncomplete = scanStatus !== "completed";
  const incompleteReason = INCOMPLETE_REASONS[scanStatus] || "Tarama sona ermeden rapor alındı.";
  const untestedCount = [...(sqliResults || []), ...(xssResults || [])].filter(isUntested).length;
  const untestedText = `${untestedCount} hedef test edilemedi, sonuç eksik olabilir`;
  const emptyText = isIncomplete ? "Tarama tamamlanmadı; bu bölüm için sonuç alınmadı" : "Bulgu yok";
  const emptyFindingsText = !isIncomplete && untestedCount > 0
    ? `Doğrulanmış bulgu yok; ${untestedText}`
    : emptyText;

  const getSeverityColor = (count) => count > 0 ? '#ef4444' : isIncomplete || untestedCount > 0 ? '#f59e0b' : '#10b981'; // Red / Amber / Green
  const formatCount = (count) => !isIncomplete ? count : count > 0 ? `En az ${count}` : "Belirsiz";
  
  // Format seconds to MM:SS
  const mins = Math.floor(elapsedTime / 60);
  const secs = elapsedTime % 60;
  const timeStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  const renderFindingRows = (findings, kind) => {
    if (!findings || findings.length === 0) return `<tr><td colspan="4" style="text-align: center; color: #64748b;">${emptyFindingsText}</td></tr>`;
    
    return findings.map((f, i) => {
      let targetPath = f.target.url;
      try { targetPath = new URL(targetPath).pathname; } catch {}
      return `
        <tr>
          <td><span class="badge ${kind.toLowerCase()}">${kind}</span></td>
          <td>${escapeHtml(targetPath)}</td>
          <td><code>${escapeHtml(f.target.param_name)}</code></td>
          <td class="evidence"><code>${escapeHtml(f.evidence || '-')}</code></td>
        </tr>
      `;
    }).join('');
  };

  const htmlContent = `
<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SiberSeyyah Raporu - ${escapeHtml(targetUrl)}</title>
    <style>
        :root {
            --bg-color: #0f172a;
            --panel-bg: #1e293b;
            --text-main: #f8fafc;
            --text-muted: #94a3b8;
            --accent: #f59e0b;
            --border: #334155;
            --critical: #ef4444;
            --safe: #10b981;
        }
        body {
            background-color: var(--bg-color);
            color: var(--text-main);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            margin: 0;
            padding: 40px 20px;
            line-height: 1.6;
        }
        .container {
            max-width: 900px;
            margin: 0 auto;
        }
        .header {
            text-align: center;
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 1px solid var(--border);
        }
        .header h1 {
            margin: 0 0 10px 0;
            font-size: 28px;
            color: var(--text-main);
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }
        .header h1 span {
            color: var(--accent);
        }
        .header p {
            margin: 0;
            color: var(--text-muted);
            font-size: 14px;
        }
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
        }
        .summary-card {
            background: var(--panel-bg);
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 20px;
            text-align: center;
        }
        .summary-card h3 {
            margin: 0 0 10px 0;
            font-size: 14px;
            color: var(--text-muted);
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .summary-card .value {
            font-size: 32px;
            font-weight: 700;
        }
        .section {
            background: var(--panel-bg);
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 24px;
            margin-bottom: 30px;
        }
        .section h2 {
            margin: 0 0 20px 0;
            font-size: 18px;
            color: var(--accent);
            border-bottom: 1px solid var(--border);
            padding-bottom: 10px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid var(--border);
        }
        th {
            color: var(--text-muted);
            font-weight: 600;
            text-transform: uppercase;
            font-size: 12px;
            letter-spacing: 0.05em;
        }
        tr:last-child td {
            border-bottom: none;
        }
        code {
            font-family: 'JetBrains Mono', 'Fira Code', monospace;
            background: rgba(0,0,0,0.3);
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 12px;
            color: #cbd5e1;
        }
        .badge {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
        }
        .badge.sqli { background: rgba(239, 68, 68, 0.15); color: var(--critical); }
        .badge.xss { background: rgba(245, 158, 11, 0.15); color: var(--accent); }
        .evidence {
            max-width: 300px;
            word-break: break-all;
        }
        .footer {
            text-align: center;
            margin-top: 40px;
            font-size: 12px;
            color: var(--text-muted);
        }
        @media print {
            body { background: white; color: black; padding: 0; }
            .summary-card, .section { background: white; border-color: #e2e8f0; }
            .header h1 span { color: #d97706; }
            code { background: #f1f5f9; color: #334155; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Siber<span>Seyyah</span> Tarama Raporu</h1>
            <p>Hedef: <strong>${escapeHtml(targetUrl)}</strong> | Tarih: ${new Date().toLocaleString('tr-TR')}</p>
        </div>

${isIncomplete ? `        <div class="section" role="alert" style="border-color: var(--accent);">
            <strong style="color: var(--accent);">Tarama tamamlanmadı, sonuçlar eksik olabilir.</strong><br>
            ${incompleteReason} Bu raporda bulgu olmaması hedefin güvenli olduğu anlamına gelmez.
        </div>

` : ""}${untestedCount > 0 ? `        <div class="section" role="alert" style="border-color: var(--accent);">
            <strong style="color: var(--accent);">${untestedText}.</strong><br>
            Bu hedefler güvenli sayılmaz.
        </div>

` : ""}        <div class="summary-grid">
            <div class="summary-card">
                <h3>Bulunan Zafiyet</h3>
                <div class="value" style="color: ${getSeverityColor(totalVulns)}">${formatCount(totalVulns)}</div>
            </div>
            <div class="summary-card">
                <h3>SQL Injection</h3>
                <div class="value" style="color: ${getSeverityColor(totalSqli)}">${formatCount(totalSqli)}</div>
            </div>
            <div class="summary-card">
                <h3>XSS (Cross-Site Scripting)</h3>
                <div class="value" style="color: ${getSeverityColor(totalXss)}">${formatCount(totalXss)}</div>
            </div>
            <div class="summary-card">
                <h3>Tarama Süresi</h3>
                <div class="value" style="color: var(--text-main)">${timeStr}</div>
            </div>
        </div>

        <div class="section">
            <h2>Zafiyet Detayları (Findings)</h2>
            <table>
                <thead>
                    <tr>
                        <th>Tür</th>
                        <th>Path</th>
                        <th>Parametre</th>
                        <th>Kanıt (Evidence)</th>
                    </tr>
                </thead>
                <tbody>
                    ${renderFindingRows(sqliVulnerable, 'SQLi')}
                    ${renderFindingRows(xssVulnerable, 'XSS')}
                </tbody>
            </table>
        </div>

        <div class="section">
            <h2>Keşfedilen Uç Noktalar (Endpoints)</h2>
            <table>
                <thead>
                    <tr>
                        <th>Metod</th>
                        <th>URL</th>
                    </tr>
                </thead>
                <tbody>
                    ${endpoints && endpoints.length > 0 
                        ? endpoints.map(ep => `
                            <tr>
                                <td style="width: 80px;"><span style="font-weight: 600; color: var(--text-muted)">${escapeHtml(ep.method)}</span></td>
                                <td><code>${escapeHtml(ep.url)}</code></td>
                            </tr>
                        `).join('') 
                        : `<tr><td colspan="2" style="text-align: center; color: var(--text-muted);">${emptyText}</td></tr>`}
                </tbody>
            </table>
        </div>

        <div class="footer">
            Bu rapor SiberSeyyah otomatik DAST modülü tarafından üretilmiştir.<br>
            SiberSeyyah Enterprise &copy; ${new Date().getFullYear()}
        </div>
    </div>
</body>
</html>
  `;

  // Dosyayı indirt
  const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement("a");
  a.href = url;
  
  // URL'den hostname çıkar
  let host = "hedef";
  try {
      host = new URL(targetUrl).hostname.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  } catch {}
  
  a.download = `siberseyyah-rapor-${host}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
