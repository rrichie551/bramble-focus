export type SessionKind = 'focus' | 'break';

export interface ActiveSession {
  id: string;
  kind: SessionKind;
  minutes: number;
  startedAt: number; // epoch ms
  endsAt: number; // epoch ms
  label?: string;
  /** set while the app is in the background in strict mode */
  backgroundedAt?: number;
}

const MINUTE = 60_000;

export function startSession(kind: SessionKind, minutes: number, now: number, label?: string): ActiveSession {
  if (!Number.isFinite(minutes) || minutes <= 0) throw new Error('minutes must be positive');
  return {
    id: `${now.toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`,
    kind,
    minutes,
    startedAt: now,
    endsAt: now + minutes * MINUTE,
    label: label?.trim() || undefined,
  };
}

/** Milliseconds left; never negative. Based on wall clock so it survives backgrounding. */
export function remainingMs(s: ActiveSession, now: number): number {
  return Math.max(0, s.endsAt - now);
}

export function isFinished(s: ActiveSession, now: number): boolean {
  return now >= s.endsAt;
}

/** 0..1 progress */
export function progress(s: ActiveSession, now: number): number {
  const total = s.endsAt - s.startedAt;
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, (now - s.startedAt) / total));
}

/** Whole minutes actually spent focusing so far (for partial credit display). */
export function elapsedMinutes(s: ActiveSession, now: number): number {
  return Math.floor((Math.min(now, s.endsAt) - s.startedAt) / MINUTE);
}

export function formatClock(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** Strict mode: leaving the app for longer than this fails the session. */
export const STRICT_GRACE_MS = 15_000;

export function strictModeBroken(backgroundedAt: number | undefined, returnedAt: number): boolean {
  return backgroundedAt !== undefined && returnedAt - backgroundedAt > STRICT_GRACE_MS;
}

export function formatMinutes(total: number): string {
  const m = Math.round(total);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h}h ${r}m` : `${h}h`;
}
