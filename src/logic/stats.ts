export interface SessionRecord {
  id: string;
  minutes: number;
  completed: boolean;
  endedAt: number; // epoch ms
  findId: string;
  label?: string;
}

/** Local calendar day key, e.g. 2026-12-20 */
export function dayKey(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function addDays(ts: number, days: number): number {
  const d = new Date(ts);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

export function minutesOnDay(history: SessionRecord[], ts: number): number {
  const key = dayKey(ts);
  return history.filter((h) => h.completed && dayKey(h.endedAt) === key).reduce((a, h) => a + h.minutes, 0);
}

/** Consecutive days (ending today, or yesterday if nothing yet today) with at least one completed session. */
export function streak(history: SessionRecord[], now: number): number {
  const days = new Set(history.filter((h) => h.completed).map((h) => dayKey(h.endedAt)));
  let cursor = days.has(dayKey(now)) ? now : addDays(now, -1);
  let count = 0;
  while (days.has(dayKey(cursor))) {
    count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export interface DayBar {
  key: string;
  label: string;
  minutes: number;
}

/** Last 7 days, oldest first. */
export function lastSevenDays(history: SessionRecord[], now: number): DayBar[] {
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const out: DayBar[] = [];
  for (let i = 6; i >= 0; i--) {
    const ts = addDays(now, -i);
    out.push({ key: dayKey(ts), label: names[new Date(ts).getDay()], minutes: minutesOnDay(history, ts) });
  }
  return out;
}

export function totals(history: SessionRecord[]) {
  const done = history.filter((h) => h.completed);
  return {
    sessions: done.length,
    minutes: done.reduce((a, h) => a + h.minutes, 0),
    gaveUp: history.length - done.length,
    longest: done.reduce((a, h) => Math.max(a, h.minutes), 0),
  };
}

export function visibleHistory(history: SessionRecord[], isPro: boolean, now: number): SessionRecord[] {
  const sorted = [...history].sort((a, b) => b.endedAt - a.endedAt);
  if (isPro) return sorted;
  const cutoff = addDays(now, -7);
  return sorted.filter((h) => h.endedAt >= cutoff);
}
