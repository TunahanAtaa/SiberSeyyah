/** Çeviri: anahtarlar tr dosyalarından türetilir, eksik İngilizce derlenmez. */

import { engineEn } from "./engine.en.ts";
import { engineTr } from "./engine.tr.ts";
import { uiEn } from "./ui.en.ts";
import { uiTr } from "./ui.tr.ts";

export type Lang = "tr" | "en";
export type MessageKey = keyof typeof engineTr | keyof typeof uiTr;

const MESSAGES: Record<Lang, Record<MessageKey, string>> = {
  tr: { ...engineTr, ...uiTr },
  en: { ...engineEn, ...uiEn },
};

/** {ad} ve {liste.length} gibi yer tutucuları doldurur; değeri olmayan aynen kalır. */
function interpolate(text: string, data: Record<string, unknown>): string {
  return text.replace(/\{([\w.]+)\}/g, (placeholder, path: string) => {
    const value = path
      .split(".")
      .reduce<unknown>((node, key) => (node == null ? undefined : (node as Record<string, unknown>)[key]), data);
    return value == null ? placeholder : String(value);
  });
}

export function translate(lang: Lang, key: MessageKey, data?: Record<string, unknown>): string {
  const text = MESSAGES[lang][key];
  return data ? interpolate(text, data) : text;
}

/** Sunucudan gelen anahtar bilinmeyebilir; o durumda anahtarın kendisi yazılır. */
export function translateServerKey(lang: Lang, key: string, data: Record<string, unknown>): string {
  const text = (MESSAGES[lang] as Record<string, string>)[key];
  return text === undefined ? key : interpolate(text, data);
}

export type Translate = (key: MessageKey, data?: Record<string, unknown>) => string;
