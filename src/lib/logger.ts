import { config } from "../config.js";

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 } as const;
type Level = keyof typeof LEVELS;

const minLevel = LEVELS[config.logLevel];

function formatMeta(meta: unknown[]): string {
  if (meta.length === 0) return "";
  return (
    " " +
    meta
      .map((m) => {
        if (m instanceof Error) return m.stack ?? m.message;
        if (typeof m === "string") return m;
        try {
          return JSON.stringify(m);
        } catch {
          return String(m); // circular objects, BigInt, etc.
        }
      })
      .join(" ")
  );
}

function log(level: Level, message: string, meta: unknown[]): void {
  if (LEVELS[level] < minLevel) return;

  const line = `${new Date().toISOString()} ${level.toUpperCase().padEnd(5)} ${message}${formatMeta(meta)}`;

  if (level === "warn" || level === "error") console.error(line);
  else console.log(line);
}

export const logger = {
  debug: (message: string, ...meta: unknown[]) => log("debug", message, meta),
  info: (message: string, ...meta: unknown[]) => log("info", message, meta),
  warn: (message: string, ...meta: unknown[]) => log("warn", message, meta),
  error: (message: string, ...meta: unknown[]) => log("error", message, meta),
};
