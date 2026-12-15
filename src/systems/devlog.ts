// The last 50 things the rule systems did, for the developer overlay.
export interface LogEntry { at: number; kind: string; text: string }
const log: LogEntry[] = [];
export function logEvent(kind: string, text: string, at = Date.now()): void {
  log.push({ at, kind, text });
  if (log.length > 50) log.shift();
}
export const recentEvents = (): readonly LogEntry[] => log;
export const clearEvents = (): void => { log.length = 0; };
