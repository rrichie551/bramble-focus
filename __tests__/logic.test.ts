import { startSession, remainingMs, isFinished, progress, formatClock, formatMinutes, strictModeBroken, elapsedMinutes } from '../src/logic/timer';
import { rarityWeights, rollRarity, rollFind, acornsFor } from '../src/logic/rewards';
import { streak, lastSevenDays, minutesOnDay, totals, visibleHistory, dayKey, SessionRecord } from '../src/logic/stats';
import { FINDS } from '../src/data/catalog';

const T0 = new Date(2026, 11, 20, 10, 0, 0).getTime();
const MIN = 60_000;
const seq = (...v: number[]) => { let i = 0; return () => v[i++ % v.length]; };

describe('timer', () => {
  it('counts down on the wall clock so it survives the app being closed', () => {
    const s = startSession('focus', 25, T0, '  Essay  ');
    expect(s.label).toBe('Essay');
    expect(remainingMs(s, T0)).toBe(25 * MIN);
    expect(remainingMs(s, T0 + 10 * MIN)).toBe(15 * MIN);
    expect(remainingMs(s, T0 + 99 * MIN)).toBe(0);
    expect(isFinished(s, T0 + 25 * MIN - 1)).toBe(false);
    expect(isFinished(s, T0 + 25 * MIN)).toBe(true);
    expect(progress(s, T0 + 12.5 * MIN)).toBeCloseTo(0.5);
    expect(progress(s, T0 - MIN)).toBe(0);
    expect(elapsedMinutes(s, T0 + 7.9 * MIN)).toBe(7);
  });
  it('rejects bad durations', () => {
    expect(() => startSession('focus', 0, T0)).toThrow();
    expect(() => startSession('focus', NaN, T0)).toThrow();
  });
  it('formats clocks and durations', () => {
    expect(formatClock(25 * MIN)).toBe('25:00');
    expect(formatClock(61_000)).toBe('01:01');
    expect(formatClock(500)).toBe('00:01');
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(90 * MIN)).toBe('1:30:00');
    expect(formatMinutes(45)).toBe('45 min');
    expect(formatMinutes(60)).toBe('1h');
    expect(formatMinutes(95)).toBe('1h 35m');
  });
  it('strict mode allows a short glance away but not a long one', () => {
    expect(strictModeBroken(undefined, T0)).toBe(false);
    expect(strictModeBroken(T0, T0 + 10_000)).toBe(false);
    expect(strictModeBroken(T0, T0 + 16_000)).toBe(true);
  });
});

describe('rewards', () => {
  it('odds always add up to 100 and get better with longer sessions', () => {
    for (const m of [5, 15, 25, 45, 90, 180]) {
      const w = rarityWeights(m);
      expect(w.common + w.uncommon + w.rare + w.legendary).toBe(100);
    }
    expect(rarityWeights(90).legendary).toBeGreaterThan(rarityWeights(25).legendary);
    expect(rarityWeights(5).rare).toBe(0);
  });
  it('rolls rarities from the odds', () => {
    expect(rollRarity(25, () => 0)).toBe('legendary');
    expect(rollRarity(25, () => 0.03)).toBe('rare');
    expect(rollRarity(25, () => 0.99)).toBe('common');
    expect(rollRarity(5, () => 0)).toBe('common');
  });
  it('free users keep uncommon finds and see the rare one as a teaser', () => {
    const r = rollFind(60, false, {}, seq(0.01, 0.1, 0.5, 0.1, 0.5));
    expect(r.find.rarity).toBe('uncommon');
    expect(r.missed && ['rare', 'legendary']).toContain(r.missed!.rarity);
  });
  it('Pro users keep rare finds', () => {
    const r = rollFind(60, true, {}, seq(0.01, 0.1, 0.5));
    expect(['rare', 'legendary']).toContain(r.find.rarity);
    expect(r.missed).toBeUndefined();
  });
  it('prefers finds you do not have yet', () => {
    const owned = Object.fromEntries(FINDS.filter((f) => f.rarity === 'common').slice(1).map((f) => [f.id, 1]));
    const firstCommon = FINDS.find((f) => f.rarity === 'common')!;
    const r = rollFind(5, false, owned, seq(0.99, 0.1, 0.0));
    expect(r.find.id).toBe(firstCommon.id);
  });
  it('random rolls only ever return real finds (1,000 rolls)', () => {
    const ids = new Set(FINDS.map((f) => f.id));
    for (let i = 0; i < 1000; i++) {
      const r = rollFind([5, 25, 60, 120][i % 4], i % 2 === 0, {});
      expect(ids.has(r.find.id)).toBe(true);
    }
  });
  it('acorns: 1 per minute with streak bonuses', () => {
    expect(acornsFor(25, 0)).toBe(25);
    expect(acornsFor(25, 3)).toBe(30);
    expect(acornsFor(60, 7)).toBe(90);
    expect(acornsFor(-3, 0)).toBe(0);
  });
});

describe('stats', () => {
  const rec = (daysAgo: number, minutes: number, completed = true): SessionRecord => ({
    id: `${daysAgo}-${minutes}-${completed}`, minutes, completed, findId: 'acorn', endedAt: new Date(2026, 11, 20 - daysAgo, 9).getTime(),
  });
  it('counts a streak of consecutive days', () => {
    const h = [rec(0, 25), rec(1, 25), rec(2, 15), rec(4, 60)];
    expect(streak(h, T0)).toBe(3);
  });
  it("keeps yesterday's streak alive until today ends", () => {
    expect(streak([rec(1, 25), rec(2, 25)], T0)).toBe(2);
    expect(streak([rec(2, 25)], T0)).toBe(0);
  });
  it('ignores sessions that were stopped early', () => {
    expect(streak([rec(0, 10, false)], T0)).toBe(0);
    expect(minutesOnDay([rec(0, 25), rec(0, 10, false)], T0)).toBe(25);
  });
  it('builds a 7-day chart ending today', () => {
    const w = lastSevenDays([rec(0, 25), rec(6, 45), rec(7, 99)], T0);
    expect(w).toHaveLength(7);
    expect(w[6].key).toBe(dayKey(T0));
    expect(w[6].minutes).toBe(25);
    expect(w[0].minutes).toBe(45);
  });
  it('totals and free-plan history window', () => {
    const h = [rec(0, 25), rec(3, 60), rec(10, 30), rec(1, 5, false)];
    expect(totals(h)).toEqual({ sessions: 3, minutes: 115, gaveUp: 1, longest: 60 });
    expect(visibleHistory(h, false, T0)).toHaveLength(3);
    expect(visibleHistory(h, true, T0)).toHaveLength(4);
    expect(visibleHistory(h, true, T0)[0].id).toBe(rec(0, 25).id);
  });
});
