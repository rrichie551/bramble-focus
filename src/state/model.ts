import { BURR, FRIENDS, NOOKS, SCENES } from '../data/catalog';
import { acornsFor, rollFind, Rng, RollResult } from '../logic/rewards';
import { SessionRecord, streak } from '../logic/stats';
import { ActiveSession, startSession, SessionKind } from '../logic/timer';

export const SCHEMA_VERSION = 1;

export interface Settings {
  haptics: boolean;
  notifications: boolean;
  strictMode: boolean; // Pro
  autoBreak: boolean; // Pro
  keepAwake: boolean;
}

export interface AppState {
  version: number;
  onboarded: boolean;
  petName: string;
  dailyGoal: number; // minutes
  acorns: number;
  owned: { friends: string[]; nooks: string[]; scenes: string[] };
  equipped: { friend: string; nook: string; scene: string };
  basket: Record<string, number>; // find id -> count
  history: SessionRecord[];
  active?: ActiveSession;
  lastMinutes: number;
  settings: Settings;
  completedCount: number;
  paywallSeenAfterThird: boolean;
  reviewAsked: boolean;
  /** A rare find a free user's hedgehog spotted; given to them if they go Pro. */
  pendingRare?: string;
}

export const initialState: AppState = {
  version: SCHEMA_VERSION,
  onboarded: false,
  petName: 'Bramble',
  dailyGoal: 60,
  acorns: 0,
  owned: { friends: ['bramble'], nooks: ['teacup'], scenes: ['study'] },
  equipped: { friend: 'bramble', nook: 'teacup', scene: 'study' },
  basket: {},
  history: [],
  lastMinutes: 25,
  settings: { haptics: true, notifications: true, strictMode: false, autoBreak: false, keepAwake: true },
  completedCount: 0,
  paywallSeenAfterThird: false,
  reviewAsked: false,
};

export type ShopKind = 'friends' | 'nooks' | 'scenes';

export type Action =
  | { type: 'hydrate'; state: Partial<AppState> }
  | { type: 'finishOnboarding'; petName: string; dailyGoal: number }
  | { type: 'start'; kind: SessionKind; minutes: number; now: number; label?: string }
  | { type: 'complete'; now: number; isPro: boolean; rng?: Rng }
  | { type: 'giveUp'; now: number }
  | { type: 'cancelBreak' }
  | { type: 'background'; now: number }
  | { type: 'foreground' }
  | { type: 'buy'; kind: ShopKind; id: string }
  | { type: 'equip'; kind: ShopKind; id: string }
  | { type: 'setSetting'; key: keyof Settings; value: boolean }
  | { type: 'setDailyGoal'; minutes: number }
  | { type: 'rename'; petName: string }
  | { type: 'markPaywallAfterThird' }
  | { type: 'markReviewAsked' }
  | { type: 'grantPending' }
  | { type: 'reset' };

export interface Outcome {
  kind: 'completed' | 'gaveUp';
  minutes: number;
  findId: string;
  acorns: number;
  missedId?: string;
}

const catalogFor = (kind: ShopKind) => (kind === 'friends' ? FRIENDS : kind === 'nooks' ? NOOKS : SCENES);
const equipKey = (kind: ShopKind) => (kind === 'friends' ? 'friend' : kind === 'nooks' ? 'nook' : 'scene') as 'friend' | 'nook' | 'scene';

export function canUse(state: AppState, kind: ShopKind, id: string, isPro: boolean): boolean {
  const item = catalogFor(kind).find((i) => i.id === id);
  if (!item) return false;
  if (item.pro) return isPro;
  return item.price === 0 || state.owned[kind].includes(id);
}

/** Clamp untrusted persisted data into a valid state. */
export function sanitize(raw: Partial<AppState> | null | undefined): AppState {
  if (!raw || typeof raw !== 'object') return initialState;
  const s: AppState = {
    ...initialState,
    ...raw,
    owned: { ...initialState.owned, ...(raw.owned ?? {}) },
    equipped: { ...initialState.equipped, ...(raw.equipped ?? {}) },
    settings: { ...initialState.settings, ...(raw.settings ?? {}) },
    basket: { ...(raw.basket ?? {}) },
    history: Array.isArray(raw.history) ? raw.history.slice(-5000) : [],
    version: SCHEMA_VERSION,
  };
  s.acorns = Math.max(0, Math.floor(Number(s.acorns) || 0));
  for (const k of ['friends', 'nooks', 'scenes'] as ShopKind[]) {
    if (!Array.isArray(s.owned[k])) s.owned[k] = [...initialState.owned[k]];
    const key = equipKey(k);
    if (!catalogFor(k).some((i) => i.id === s.equipped[key])) s.equipped[key] = initialState.equipped[key];
  }
  if (s.active && !(s.active.endsAt > s.active.startedAt)) s.active = undefined;
  return s;
}

/** Pure session completion so it can be tested and shown in the reward sheet. */
export function computeCompletion(state: AppState, now: number, isPro: boolean, rng: Rng = Math.random): { next: AppState; outcome?: Outcome } {
  const a = state.active;
  if (!a) return { next: state };
  if (a.kind === 'break') return { next: { ...state, active: undefined } };
  const roll: RollResult = rollFind(a.minutes, isPro, state.basket, rng);
  const record: SessionRecord = { id: a.id, minutes: a.minutes, completed: true, endedAt: Math.min(now, a.endsAt), findId: roll.find.id, label: a.label };
  const history = [...state.history, record];
  const days = streak(history, now);
  const earned = acornsFor(a.minutes, days);
  return {
    next: {
      ...state,
      active: undefined,
      history,
      acorns: state.acorns + earned,
      basket: { ...state.basket, [roll.find.id]: (state.basket[roll.find.id] ?? 0) + 1 },
      completedCount: state.completedCount + 1,
      pendingRare: state.pendingRare ?? roll.missed?.id,
    },
    outcome: { kind: 'completed', minutes: a.minutes, findId: roll.find.id, acorns: earned, missedId: roll.missed?.id },
  };
}

export function computeGiveUp(state: AppState, now: number): { next: AppState; outcome?: Outcome } {
  const a = state.active;
  if (!a) return { next: state };
  if (a.kind === 'break') return { next: { ...state, active: undefined } };
  const spent = Math.max(0, Math.floor((now - a.startedAt) / 60_000));
  const record: SessionRecord = { id: a.id, minutes: spent, completed: false, endedAt: now, findId: BURR.id, label: a.label };
  return {
    next: {
      ...state,
      active: undefined,
      history: [...state.history, record],
      basket: { ...state.basket, [BURR.id]: (state.basket[BURR.id] ?? 0) + 1 },
    },
    outcome: { kind: 'gaveUp', minutes: spent, findId: BURR.id, acorns: 0 },
  };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'hydrate':
      return sanitize({ ...state, ...action.state });
    case 'finishOnboarding':
      return { ...state, onboarded: true, petName: action.petName.trim().slice(0, 20) || 'Bramble', dailyGoal: clampGoal(action.dailyGoal) };
    case 'start':
      if (state.active) return state;
      return {
        ...state,
        active: startSession(action.kind, action.minutes, action.now, action.label),
        lastMinutes: action.kind === 'focus' ? action.minutes : state.lastMinutes,
      };
    case 'complete':
      return computeCompletion(state, action.now, action.isPro, action.rng).next;
    case 'giveUp':
      return computeGiveUp(state, action.now).next;
    case 'cancelBreak':
      return state.active?.kind === 'break' ? { ...state, active: undefined } : state;
    case 'background':
      return state.active ? { ...state, active: { ...state.active, backgroundedAt: action.now } } : state;
    case 'foreground':
      return state.active ? { ...state, active: { ...state.active, backgroundedAt: undefined } } : state;
    case 'buy': {
      const item = catalogFor(action.kind).find((i) => i.id === action.id);
      if (!item || item.pro || state.owned[action.kind].includes(item.id) || state.acorns < item.price) return state;
      return {
        ...state,
        acorns: state.acorns - item.price,
        owned: { ...state.owned, [action.kind]: [...state.owned[action.kind], item.id] },
        equipped: { ...state.equipped, [equipKey(action.kind)]: item.id },
      };
    }
    case 'equip':
      return { ...state, equipped: { ...state.equipped, [equipKey(action.kind)]: action.id } };
    case 'setSetting':
      return { ...state, settings: { ...state.settings, [action.key]: action.value } };
    case 'setDailyGoal':
      return { ...state, dailyGoal: clampGoal(action.minutes) };
    case 'rename':
      return { ...state, petName: action.petName.trim().slice(0, 20) || state.petName };
    case 'markPaywallAfterThird':
      return { ...state, paywallSeenAfterThird: true };
    case 'markReviewAsked':
      return { ...state, reviewAsked: true };
    case 'grantPending':
      if (!state.pendingRare) return state;
      return { ...state, basket: { ...state.basket, [state.pendingRare]: (state.basket[state.pendingRare] ?? 0) + 1 }, pendingRare: undefined };
    case 'reset':
      return { ...initialState };
    default:
      return state;
  }
}

function clampGoal(m: number) {
  return Math.min(600, Math.max(15, Math.round(m / 5) * 5 || 60));
}

/** Equip only if the user may use it (Pro items need Pro). */
export function equipIfAllowed(state: AppState, kind: ShopKind, id: string, isPro: boolean): AppState {
  return canUse(state, kind, id, isPro) ? reducer(state, { type: 'equip', kind, id }) : state;
}

/** When Pro lapses, fall back to free items so nothing locked stays equipped. */
export function enforceEntitlements(state: AppState, isPro: boolean): AppState {
  if (isPro) return state;
  let s = state;
  (['friends', 'nooks', 'scenes'] as ShopKind[]).forEach((k) => {
    const key = equipKey(k);
    if (!canUse(s, k, s.equipped[key], false)) s = { ...s, equipped: { ...s.equipped, [key]: initialState.equipped[key] } };
  });
  if (s.settings.strictMode || s.settings.autoBreak) s = { ...s, settings: { ...s.settings, strictMode: false, autoBreak: false } };
  return s;
}
