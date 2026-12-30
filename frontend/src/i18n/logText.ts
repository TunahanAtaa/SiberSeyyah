import type { LogEntry } from "../scan/logs.ts";
import { translate, translateServerKey, type Lang } from "./index.ts";

export function getLogText(lang: Lang, log: LogEntry): string {
  if (!log.key) return log.raw ?? "";
  const text = translateServerKey(lang, log.key, log);
  return log.isError ? `${translate(lang, "logErrorPrefix")} ${text}` : text;
}
