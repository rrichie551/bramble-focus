import { reducer, initialState, computeCompletion, computeGiveUp, sanitize, canUse, enforceEntitlements, AppState } from '../src/state/model';
import { FINDS } from '../src/data/catalog';

const T0 = new Date(2026, 11, 20, 10).getTime();
const MIN = 60_000;
const started = (s: AppState = initialState, minutes = 25) => reducer(s, { type: 'start', kind: 'focus', minutes, now: T0 });

describe('state model', () => {
  it('finishes onboarding with a clean name and a sensible goal', () => {
    const s = reducer(initialState, { type: 'finishOnboarding', petName: '   ', dailyGoal: 7 });
    expect(s.onboarded).toBe(true);
    expect(s.petName).toBe('Bramble');
    expect(s.dailyGoal).toBe(15);
    expect(reducer(initialState, { type: 'finishOnboarding', petName: 'Quilliam the Great Hedgehog', dailyGoal: 90 }).petName).toHaveLength(20);
  });

  it('cannot start two sessions at once', () => {
    const a = started();
    const b = reducer(a, { type: 'start', kind: 'focus', minutes: 60, now: T0 + 1000 });
    expect(b.active).toBe(a.active);
  });

  it('completing a session gives a find, acorns and a history entry', () => {
    const { next, outcome } = computeCompletion(started(), T0 + 25 * MIN, false, () => 0.99);
    expect(next.active).toBeUndefined();
    expect(outcome?.kind).toBe('completed');
    expect(outcome?.acorns).toBe(25);
    expect(next.acorns).toBe(25);
    expect(next.history).toHaveLength(1);
    expect(next.history[0].completed).toBe(true);
    expect(next.basket[outcome!.findId]).toBe(1);
    expect(next.completedCount).toBe(1);
  });

  it('records the end time of the session, not when the app was reopened', () => {
    const { next } = computeCompletion(started(), T0 + 300 * MIN, false, () => 0.5);
    expect(next.history[0].endedAt).toBe(T0 + 25 * MIN);
  });

  it('free users who roll a rare find get it held for Pro, and Pro grants it', () => {
    const rng = (() => { const v = [0.01, 0.1, 0.5, 0.1, 0.5]; let i = 0; return () => v[i++ % v.length]; })();
    const { next, outcome } = computeCompletion(started(initialState, 60), T0 + 60 * MIN, false, rng);
    expect(outcome?.missedId).toBeDefined();
    expect(next.pendingRare).toBe(outcome?.missedId);
    expect(next.basket[outcome!.missedId!]).toBeUndefined();
    const granted = reducer(next, { type: 'grantPending' });
    expect(granted.basket[outcome!.missedId!]).toBe(1);
    expect(granted.pendingRare).toBeUndefined();
  });

  it('giving up gives a burr, no acorns, and keeps partial minutes', () => {
    const { next, outcome } = computeGiveUp(started(), T0 + 10.5 * MIN);
    expect(outcome).toEqual({ kind: 'gaveUp', minutes: 10, findId: 'burr', acorns: 0 });
    expect(next.acorns).toBe(0);
    expect(next.basket.burr).toBe(1);
    expect(next.history[0].completed).toBe(false);
  });

  it('breaks give no reward', () => {
    const s = reducer(initialState, { type: 'start', kind: 'break', minutes: 5, now: T0 });
    const { next, outcome } = computeCompletion(s, T0 + 5 * MIN, false);
    expect(outcome).toBeUndefined();
    expect(next.history).toHaveLength(0);
    expect(reducer(s, { type: 'cancelBreak' }).active).toBeUndefined();
  });

  it('shop: buy with acorns, cannot overspend or buy Pro items', () => {
    const rich = { ...initialState, acorns: 130 };
    const s1 = reducer(rich, { type: 'buy', kind: 'friends', id: 'clover' });
    expect(s1.acorns).toBe(10);
    expect(s1.owned.friends).toContain('clover');
    expect(s1.equipped.friend).toBe('clover');
    expect(reducer(s1, { type: 'buy', kind: 'friends', id: 'clover' })).toBe(s1);
    expect(reducer(s1, { type: 'buy', kind: 'friends', id: 'sooty' })).toBe(s1);
    expect(reducer({ ...rich, acorns: 9999 }, { type: 'buy', kind: 'friends', id: 'starry' }).owned.friends).not.toContain('starry');
  });

  it('Pro items need Pro, and lapse back to free items', () => {
    expect(canUse(initialState, 'scenes', 'library', false)).toBe(false);
    expect(canUse(initialState, 'scenes', 'library', true)).toBe(true);
    expect(canUse(initialState, 'scenes', 'nope', true)).toBe(false);
    const pro = { ...initialState, equipped: { friend: 'starry', nook: 'cloud', scene: 'library' }, settings: { ...initialState.settings, strictMode: true } };
    expect(enforceEntitlements(pro, true)).toBe(pro);
    const lapsed = enforceEntitlements(pro, false);
    expect(lapsed.equipped).toEqual(initialState.equipped);
    expect(lapsed.settings.strictMode).toBe(false);
  });

  it('sanitizes broken or tampered saved data', () => {
    expect(sanitize(null)).toEqual(initialState);
    const s = sanitize({ acorns: -50 as any, equipped: { friend: 'ghost', nook: 'teacup', scene: 'study' }, history: 'x' as any, owned: { friends: null as any, nooks: ['teacup'], scenes: ['study'] } });
    expect(s.acorns).toBe(0);
    expect(s.equipped.friend).toBe('bramble');
    expect(s.history).toEqual([]);
    expect(s.owned.friends).toEqual(['bramble']);
  });

  it('every find id is unique', () => {
    expect(new Set(FINDS.map((f) => f.id)).size).toBe(FINDS.length);
  });
});
