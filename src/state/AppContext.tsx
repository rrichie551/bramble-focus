import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AppState as RNAppState, Platform } from 'react-native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as StoreReview from 'expo-store-review';
import { Action, AppState, computeCompletion, computeGiveUp, enforceEntitlements, initialState, Outcome, reducer } from './model';
import { loadState, saveState } from '../services/storage';
import { checkPro, initPurchases, onProChange } from '../services/purchases';
import { cancelScheduled, ensurePermission, scheduleSessionEnd } from '../services/notify';
import { setHapticsEnabled, successFeedback, warnFeedback } from '../services/feedback';
import { isFinished, strictModeBroken } from '../logic/timer';
import { BREAK_MINUTES } from '../data/catalog';

export type PaywallReason = 'onboarding' | 'shop' | 'find' | 'timer' | 'third' | 'settings' | 'journal' | 'strict';

interface Ctx {
  state: AppState;
  ready: boolean;
  isPro: boolean;
  now: number;
  dispatch: (a: Action) => void;
  startFocus: (minutes: number, label?: string) => void;
  startBreak: () => void;
  giveUp: () => void;
  outcome: Outcome | null;
  closeOutcome: () => void;
  paywall: PaywallReason | null;
  openPaywall: (r: PaywallReason) => void;
  closePaywall: () => void;
  setPro: (v: boolean) => void;
}

const AppCtx = createContext<Ctx | null>(null);

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp outside provider');
  return c;
}

export function AppProvider({ children, initial, initialPro = false }: { children: React.ReactNode; initial?: Partial<AppState>; initialPro?: boolean }) {
  const [state, rawDispatch] = useReducer(reducer, initial ? { ...initialState, ...initial } : initialState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const [ready, setReady] = useState(!!initial);
  const [isPro, setIsPro] = useState(initialPro);
  const proRef = useRef(isPro);
  proRef.current = isPro;
  const [now, setNow] = useState(Date.now());
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [paywall, setPaywall] = useState<PaywallReason | null>(null);
  const notifId = useRef<string | null>(null);

  const dispatch = useCallback((a: Action) => rawDispatch(a), []);

  // load saved data + purchases
  useEffect(() => {
    if (initial) return;
    let alive = true;
    initPurchases();
    (async () => {
      const saved = await loadState();
      if (alive && saved) rawDispatch({ type: 'hydrate', state: saved });
      const pro = await checkPro();
      if (alive) {
        setIsPro(pro);
        setReady(true);
      }
    })();
    const off = onProChange((p) => setIsPro(p));
    return () => {
      alive = false;
      off();
    };
  }, [initial]);

  // persist
  useEffect(() => {
    if (ready && !initial) saveState(state);
  }, [state, ready, initial]);

  // drop Pro-only equipment if Pro lapses
  useEffect(() => {
    if (!ready) return;
    const next = enforceEntitlements(state, isPro);
    if (next !== state) rawDispatch({ type: 'hydrate', state: next });
  }, [isPro, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (ready && isPro && state.pendingRare) rawDispatch({ type: 'grantPending' });
  }, [ready, isPro, state.pendingRare]);

  useEffect(() => setHapticsEnabled(state.settings.haptics), [state.settings.haptics]);

  const finish = useCallback((at: number) => {
    const s = stateRef.current;
    if (!s.active) return;
    const wasBreak = s.active.kind === 'break';
    // roll once and hydrate that exact result so the reward sheet matches what was saved
    const { next, outcome: o } = computeCompletion(s, at, proRef.current);
    rawDispatch({ type: 'hydrate', state: next });
    notifId.current = null;
    if (!wasBreak && o) {
      successFeedback();
      setOutcome(o);
    }
  }, []);

  // ticking clock while a session runs
  useEffect(() => {
    if (!state.active) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      const a = stateRef.current.active;
      if (a && isFinished(a, t)) finish(t);
    }, 500);
    return () => clearInterval(id);
  }, [state.active, finish]);

  // keep the screen on during focus (optional)
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const on = !!state.active && state.settings.keepAwake;
    if (on) activateKeepAwakeAsync('focus').catch(() => undefined);
    else deactivateKeepAwake('focus').catch(() => undefined);
  }, [state.active, state.settings.keepAwake]);

  // background / foreground: strict mode + catch-up completion
  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (st) => {
      const s = stateRef.current;
      const t = Date.now();
      if (!s.active) return;
      if (st === 'background') {
        rawDispatch({ type: 'background', now: t });
      } else if (st === 'active') {
        if (isFinished(s.active, t)) {
          finish(t);
          return;
        }
        if (s.active.kind === 'focus' && s.settings.strictMode && proRef.current && strictModeBroken(s.active.backgroundedAt, t)) {
          const { next, outcome: o } = computeGiveUp(s, t);
          rawDispatch({ type: 'hydrate', state: next });
          cancelScheduled(notifId.current);
          warnFeedback();
          if (o) setOutcome(o);
          return;
        }
        rawDispatch({ type: 'foreground' });
        setNow(t);
      }
    });
    return () => sub.remove();
  }, [finish]);

  const startFocus = useCallback((minutes: number, label?: string) => {
    const t = Date.now();
    rawDispatch({ type: 'start', kind: 'focus', minutes, now: t, label });
    setNow(t);
    const s = stateRef.current;
    if (s.settings.notifications) {
      ensurePermission().then((ok) => {
        if (ok) scheduleSessionEnd(t + minutes * 60_000, `${s.petName} found something!`, 'Your focus session is done. Come see what he brought back.').then((id) => (notifId.current = id));
      });
    }
  }, []);

  const startBreak = useCallback(() => {
    const t = Date.now();
    rawDispatch({ type: 'start', kind: 'break', minutes: BREAK_MINUTES, now: t });
    setNow(t);
    if (stateRef.current.settings.notifications) {
      scheduleSessionEnd(t + BREAK_MINUTES * 60_000, 'Break is over', `${stateRef.current.petName} is ready when you are.`).then((id) => (notifId.current = id));
    }
  }, []);

  const giveUp = useCallback(() => {
    const s = stateRef.current;
    if (!s.active) return;
    cancelScheduled(notifId.current);
    notifId.current = null;
    if (s.active.kind === 'break') {
      rawDispatch({ type: 'cancelBreak' });
      return;
    }
    const { next, outcome: o } = computeGiveUp(s, Date.now());
    rawDispatch({ type: 'hydrate', state: next });
    warnFeedback();
    if (o) setOutcome(o);
  }, []);

  const closeOutcome = useCallback(() => {
    const o = outcome;
    setOutcome(null);
    const s = stateRef.current;
    if (!o || o.kind !== 'completed') return;
    if (!proRef.current && s.completedCount >= 3 && !s.paywallSeenAfterThird && s.pendingRare) {
      rawDispatch({ type: 'markPaywallAfterThird' });
      setTimeout(() => setPaywall('third'), 350);
    } else if (s.settings.autoBreak && proRef.current && !s.active) {
      startBreak();
    } else if (s.completedCount >= 5 && !s.reviewAsked && Platform.OS !== 'web') {
      rawDispatch({ type: 'markReviewAsked' });
      StoreReview.isAvailableAsync().then((ok) => { if (ok) return StoreReview.requestReview(); }).catch(() => undefined);
    }
  }, [outcome, startBreak]);

  const value = useMemo<Ctx>(() => ({
    state, ready, isPro, now, dispatch, startFocus, startBreak, giveUp, outcome, closeOutcome,
    paywall, openPaywall: setPaywall, closePaywall: () => setPaywall(null), setPro: setIsPro,
  }), [state, ready, isPro, now, dispatch, startFocus, startBreak, giveUp, outcome, closeOutcome, paywall]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

