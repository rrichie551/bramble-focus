import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AppProvider } from '../src/state/AppContext';
import { Root } from '../src/Root';
import { initialState } from '../src/state/model';
import { headlineFor, disclosure, ctaFor } from '../src/screens/Paywall';
import { FALLBACK_PLANS } from '../src/services/purchases';

const MIN = 60_000;
let clock = new Date(2026, 11, 20, 10).getTime();

beforeEach(() => {
  jest.useFakeTimers();
  clock = new Date(2026, 11, 20, 10).getTime();
  jest.spyOn(Date, 'now').mockImplementation(() => clock);
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const advance = async (ms: number) => { await act(async () => { clock += ms; jest.advanceTimersByTime(1000); }); };
const app = async (initial = {}, pro = false) => render(<AppProvider initial={{ ...initialState, onboarded: true, ...initial }} initialPro={pro}><Root /></AppProvider>);

describe('app flows', () => {
  it('onboarding names the hedgehog and opens the soft paywall, which can be closed', async () => {
    await render(<AppProvider initial={initialState}><Root /></AppProvider>);
    expect(screen.getByText('Meet Bramble')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('onboarding-next'));
    await fireEvent.press(screen.getByTestId('onboarding-next'));
    await fireEvent.press(screen.getByTestId('onboarding-next'));
    await fireEvent.changeText(screen.getByTestId('onboarding-name'), 'Pip');
    await fireEvent.press(screen.getByTestId('goal-90'));
    await fireEvent.press(screen.getByTestId('onboarding-next'));
    expect(screen.getByText('Pip is ready for your 90 minutes a day')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('paywall-close'));
    expect(screen.getByTestId('focus-screen')).toBeTruthy();
    expect(screen.getByText('Pip is wide awake and ready')).toBeTruthy();
  });

  it('a full focus session ends with a find and acorns', async () => {
    await app();
    await fireEvent.press(screen.getByTestId('preset-15'));
    await fireEvent.press(screen.getByTestId('start'));
    expect(screen.getByTestId('clock').props.children).toBe('15:00');
    await advance(5 * MIN);
    expect(screen.getByTestId('clock').props.children).toBe('10:00');
    await advance(10 * MIN);
    expect(screen.getByTestId('reward-sheet')).toBeTruthy();
    expect(screen.getByText(/\+15 acorns/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('reward-done'));
    expect(screen.getByTestId('acorns')).toHaveTextContent('15');
  });

  it('giving up asks first, then brings back a burr', async () => {
    await app();
    await fireEvent.press(screen.getByTestId('start'));
    await fireEvent.press(screen.getByTestId('give-up'));
    await fireEvent.press(screen.getByTestId('keep-going'));
    expect(screen.getByTestId('clock')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('give-up'));
    await fireEvent.press(screen.getByTestId('confirm-give-up'));
    await act(async () => { jest.advanceTimersByTime(500); });
    expect(screen.getByText(/came back with a burr/)).toBeTruthy();
  });

  it('the custom timer is Pro: free users see the paywall, Pro users get a stepper', async () => {
    const free = await app();
    await fireEvent.press(screen.getByTestId('preset-custom'));
    expect(screen.getByTestId('paywall')).toBeTruthy();
    await free.unmount();
    await app({}, true);
    expect(screen.getByTestId('preset-90')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('preset-custom'));
    await fireEvent.press(screen.getByText('+5'));
    expect(screen.getByText('30 min')).toBeTruthy();
  });

  it('after the third session, shows the paywall only when a rare find is really waiting', async () => {
    await app({ completedCount: 2, pendingRare: 'sea-glass' });
    await fireEvent.press(screen.getByTestId('start'));
    await advance(25 * MIN);
    await fireEvent.press(screen.getByTestId('reward-done'));
    await act(async () => { jest.advanceTimersByTime(500); });
    expect(screen.getByTestId('paywall')).toBeTruthy();
  });

  it('shop buys a friend with acorns and Pro items open the paywall', async () => {
    await app({ acorns: 200 });
    await fireEvent.press(screen.getByTestId('tab-shop'));
    await fireEvent.press(screen.getByTestId('shop-item-clover'));
    await fireEvent.press(screen.getByTestId('confirm-buy'));
    expect(screen.getByText('In use')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('shop-item-starry'));
    expect(screen.getByTestId('paywall')).toBeTruthy();
  });

  it('demo purchase unlocks Pro from settings', async () => {
    await app();
    await fireEvent.press(screen.getByTestId('open-settings'));
    await fireEvent.press(screen.getByTestId('settings-pro'));
    await fireEvent.press(screen.getByTestId('plan-lifetime'));
    await fireEvent.press(screen.getByTestId('paywall-buy'));
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByTestId('paywall-message')).toHaveTextContent(/Welcome to Bramble Pro/);
  });

  it('journal and basket render with history', async () => {
    const h = [{ id: 'a', minutes: 25, completed: true, endedAt: clock - MIN, findId: 'acorn', label: 'Essay' }];
    await app({ history: h, basket: { acorn: 1 } });
    await fireEvent.press(screen.getByTestId('tab-journal'));
    expect(screen.getByText('Essay')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('tab-basket'));
    expect(screen.getByText(/1 of 21 treasures found/)).toBeTruthy();
  });
});

describe('paywall copy follows store rules', () => {
  it('shows price, period, auto-renew and how to cancel', async () => {
    const annual = FALLBACK_PLANS[0];
    const d = disclosure(annual);
    expect(d).toMatch(/\$19\.99 per year/);
    expect(d).toMatch(/Renews automatically/);
    expect(d).toMatch(/Cancel anytime/);
    expect(disclosure(FALLBACK_PLANS[1])).toMatch(/No subscription/);
    expect(ctaFor(annual)).toBe('Start my 3-day free trial');
    expect(ctaFor(FALLBACK_PLANS[1])).toBe('Get Pro forever');
  });
  it('only promises a rare find when one is really waiting', async () => {
    expect(headlineFor('third', 'Bramble', 60, 'sea-glass').sub).toMatch(/Sea Glass/);
    expect(headlineFor('third', 'Bramble', 60).title).not.toMatch(/found something/);
  });
});

describe('gentle paywall timing', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Date, 'now').mockImplementation(() => clock);
  });
  it('does not interrupt after the third session when nothing rare is waiting', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.99); // a common find, nothing rare spotted
    await app({ completedCount: 2 });
    await fireEvent.press(screen.getByTestId('start'));
    await advance(25 * MIN);
    await fireEvent.press(screen.getByTestId('reward-done'));
    await act(async () => { jest.advanceTimersByTime(500); });
    expect(screen.queryByTestId('paywall')).toBeNull();
    expect(screen.getByTestId('focus-screen')).toBeTruthy();
  });
  it('an intention can be added in one tap and shows while focusing', async () => {
    await app();
    await fireEvent.press(screen.getByTestId('add-label'));
    await fireEvent.changeText(screen.getByTestId('label-input'), 'Essay');
    await fireEvent.press(screen.getByTestId('start'));
    expect(screen.getByText('Napping while you work on Essay')).toBeTruthy();
  });
});
