const numberFormat = new Intl.NumberFormat('en-US');

export function fmt(n: number): string {
  return numberFormat.format(Math.floor(n));
}

/** 3000 → "3s", 2500 → "2.5s", 2992.5 → "2.99s" */
export function fmtSeconds(ms: number): string {
  return `${Math.round(ms / 10) / 100}s`;
}

/** Time left on an action: "2.4s" under 10s, "12s" under a minute, then "1m 05s". */
export function fmtCountdown(ms: number): string {
  const tenths = Math.ceil(Math.max(0, ms) / 100) / 10;
  if (tenths < 10) return `${tenths.toFixed(1)}s`;
  const seconds = Math.ceil(tenths);
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`;
}

/** 7_980_000 → "2h 13m", 95_000 → "1m 35s" */
export function fmtDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

/**
 * A chance as a percentage (v0.25.0: the game shows chances as percentages, never "1 in N"): 0.25 → "25%",
 * 1/75 → "1.3%", 1/2500 → "0.04%".
 */
export function chance(c: number): string {
  const p = c * 100;
  const digits = p >= 10 ? 0 : p >= 1 ? 1 : p >= 0.1 ? 2 : 3;
  return `${Number(p.toFixed(digits))}%`;
}

export function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
