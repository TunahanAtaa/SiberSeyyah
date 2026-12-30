import assert from "node:assert/strict";
import test from "node:test";
import { engineEn } from "../src/i18n/engine.en.ts";
import { engineTr } from "../src/i18n/engine.tr.ts";
import { translate, translateServerKey } from "../src/i18n/index.ts";
import { uiEn } from "../src/i18n/ui.en.ts";
import { uiTr } from "../src/i18n/ui.tr.ts";

const placeholders = (text: string) => [...text.matchAll(/\{[\w.]+\}/g)].map(([match]) => match).sort();

test("iki dilde aynı anahtarlar ve aynı yer tutucular var", () => {
  for (const [tr, en] of [[engineTr, engineEn], [uiTr, uiEn]] as [Record<string, string>, Record<string, string>][]) {
    assert.deepEqual(Object.keys(tr).sort(), Object.keys(en).sort());
    for (const key of Object.keys(tr)) assert.deepEqual(placeholders(tr[key]!), placeholders(en[key]!), key);
  }
});

test("sunucu verisi metne yerleşir, bilinmeyen anahtar uygulamayı düşürmez", () => {
  assert.equal(
    translate("tr", "crawling", { current_url: "http://t/a", pages_crawled: 2 }),
    "Yeni sayfa keşfedildi: http://t/a (2/15)",
  );
  assert.match(translate("en", "page_stats", { title: "T", form_inventory: [1, 2] }), /2/);
  assert.equal(typeof translateServerKey("tr", "yeni_anahtar", {}), "string");
});
