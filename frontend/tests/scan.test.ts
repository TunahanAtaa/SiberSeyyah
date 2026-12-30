/** Tarama çekirdeği. Çalıştırma: npm test (Node, TypeScript'i kendisi okur). */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildFindingItems, countResults } from "../src/scan/findings.ts";
import { classifyLog, splitTag } from "../src/scan/logs.ts";
import type { ServerMessage, TestResult } from "../src/scan/protocol.ts";
import redactSecrets from "../src/scan/redactSecrets.ts";
import { buildHtmlReport } from "../src/scan/report.ts";
import { IDLE_STATE, scanReducer, type ScanState } from "../src/scan/state.ts";
import { buildSurfaceRows, buildSurfaceTree } from "../src/scan/surface.ts";
import { isLocalTarget, isValidTargetUrl } from "../src/scan/targetUrl.ts";

const recording = JSON.parse(readFileSync(new URL("../src/pages/landing/recording.json", import.meta.url), "utf8")) as {
  target: string;
  duration: number;
  messages: [number, ServerMessage][];
};

function start(targetUrl = recording.target): ScanState {
  return scanReducer(IDLE_STATE, { type: "start", now: 0, targetUrl, useTor: false, withAuth: true });
}

function receive(state: ScanState, ...messages: ServerMessage[]): ScanState {
  return messages.reduce((prev, message) => scanReducer(prev, { type: "message", now: 1000, message }), state);
}

function play(): ScanState {
  const state = recording.messages.reduce(
    (prev, [now, message]) => scanReducer(prev, { type: "message", now, message }),
    start(),
  );
  return scanReducer(state, { type: "end", now: recording.duration, status: "completed" });
}

const result = (patch: Partial<TestResult> = {}): TestResult => ({
  target: { url: "http://t/a?q=1", param_name: "q", param_source: "query" },
  vulnerable: true,
  detection_method: "union_based",
  severity: "critical",
  evidence: "kanıt",
  ...patch,
});

test("gerçek tarama kaydı eksiksiz işlenir", () => {
  const scan = play();
  const counts = countResults(scan.results);
  assert.equal(counts.vulnerable, 9);
  assert.equal(counts.untested, 0);
  assert.equal(scan.pageCount, 4);
  assert.equal(scan.pages.length, 4);
  assert.deepEqual(scan.phases.map(({ phase }) => phase), ["crawl", "sqli", "xss"]);
  assert.equal(Object.keys(scan.foundAt).length, 9);
  assert.equal(scan.status, "completed");
  assert.equal(scan.duration, recording.duration);
});

test("canlı bulgu toplu sonuçta tekrar eklenmez, toplu sonuçta yoksa kaybolmaz", () => {
  const other = result({ target: { url: "http://t/b", param_name: "x" } });
  const scan = receive(
    start(),
    { type: "finding", category: "sqli", data: result() },
    { type: "finding", category: "sqli", data: result() },
    { type: "finding", category: "sqli", data: other },
    { type: "sqli_results", data: [result(), result({ vulnerable: false, detection_method: null })] },
  );
  assert.deepEqual(countResults(scan.results), { total: 3, tested: 3, vulnerable: 2, safe: 1, untested: 0 });
});

test("hata alan hedef güvenli sayılmaz", () => {
  const failed = result({ vulnerable: false, error: "zaman aşımı" });
  const scan = receive(start(), { type: "xss_results", data: [failed, { ...failed, error: null, stored_check: { error: "x" } }] });
  assert.deepEqual(countResults(scan.results), { total: 2, tested: 0, vulnerable: 0, safe: 0, untested: 2 });
  const ids = buildFindingItems(scan.results).map(({ id }) => id);
  assert.equal(new Set(ids).size, 2);
});

test("bilinmeyen seviye düşük değil sınıflandırılmamış sayılır; sıra öneme göredir", () => {
  const scan = receive(
    start(),
    { type: "finding", category: "xss", data: result({ severity: "tuhaf", detection_method: "yeni" }) },
    { type: "finding", category: "sqli", data: result() },
  );
  assert.deepEqual(buildFindingItems(scan.results).map(({ level }) => level), ["critical", "unclassified"]);
});

test("biten taramanın durumu sonradan değişmez", () => {
  const stopped = scanReducer(start(), { type: "end", now: 5000, status: "stopped" });
  assert.equal(scanReducer(stopped, { type: "end", now: 9000, status: "disconnected" }).status, "stopped");
});

test("şifre maskelenir", () => {
  const sent = { url: "http://t", auth: { username: "u", password: "gizli1" }, note: ["gizli1"], csrf_token: "x" };
  const text = JSON.stringify(redactSecrets(sent, "gizli1"));
  assert.ok(!text.includes("gizli1") && !text.includes('"x"') && text.includes('"u"'));
});

test("günlük satırları", () => {
  const line = (raw: string) => classifyLog({ t: 0, clock: "", raw });
  assert.equal(line("[SUNUCU] [SQLi] q deneniyor (hata tabanlı test)...").tone, "muted");
  assert.equal(line("[SUNUCU] [XSS] DOĞRULANDI").tone, "confirmed");
  assert.equal(line("[HATA] olmadı").tone, "error");
  assert.deepEqual(splitTag("[SUNUCU] [SQLi] deneme"), { tag: "SQLi", body: "deneme" });
  assert.deepEqual(splitTag("düz metin"), { tag: "", body: "düz metin" });
});

test("hedef adresi", () => {
  for (const url of ["http://localhost:3000", " https://a.b/c "]) assert.ok(isValidTargetUrl(url));
  for (const url of ["", "localhost:3000", "ftp://a", "http://"]) assert.ok(!isValidTargetUrl(url));
  assert.ok(isLocalTarget("http://127.0.0.1:1/") && !isLocalTarget("https://localhost.example.com"));
});

test("yüzey ağacı ara yolları birleştirir ve bulguyu uç noktasına bağlar", () => {
  const items = buildFindingItems({ sqli: [result({ target: { url: "http://h/api/private/report?sort=1", param_name: "sort" } })], xss: [] });
  const rows = buildSurfaceRows(
    ["http://h/#/login"],
    [
      { method: "GET", url: "http://h/api/private/report?sort=id" },
      { method: "POST", url: "http://h/api/private/report" },
    ],
    items,
  );
  const [root] = buildSurfaceTree(rows);
  assert.deepEqual(root?.children.map(({ label }) => label), ["#/login", "api/private/report"]);
  assert.deepEqual(root?.children[1]?.methods, ["GET", "POST"]);
  assert.equal(root?.children[1]?.items.length, 1);
});

test("rapor hedeften gelen değerleri kaçışlar ve yarım taramayı belirtir", () => {
  const evil = '<img src=x onerror="alert(1)">';
  const target = { url: `http://t/${evil}`, param_name: evil };
  let scan = receive(
    start(`http://t/${evil}`),
    { type: "finding", category: "xss", data: result({ target, evidence: evil }) },
    { type: "endpoints", data: [{ method: evil, url: evil }] },
  );
  scan = scanReducer(scan, { type: "end", now: 5000, status: "stopped" });
  const html = buildHtmlReport(scan, "tr");
  assert.ok(!html.includes("<img"));
  assert.ok(html.includes("Tarama tamamlanmadı"));
  assert.ok(!buildHtmlReport(play(), "en").includes("did not finish"));
});
