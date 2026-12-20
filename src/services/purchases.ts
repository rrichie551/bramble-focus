import Constants from 'expo-constants';
import { Platform } from 'react-native';
import Purchases, { CustomerInfo, PurchasesPackage, LOG_LEVEL } from 'react-native-purchases';

export interface Plan {
  id: 'annual' | 'lifetime' | 'monthly';
  title: string;
  price: string;
  detail: string;
  badge?: string;
  trialDays?: number;
  pkg?: PurchasesPackage;
}

type RcExtra = { iosApiKey?: string; androidApiKey?: string; entitlement?: string };
const extra = (Constants.expoConfig?.extra?.revenueCat ?? {}) as RcExtra;
const ENTITLEMENT = extra.entitlement || 'pro';

function apiKey(): string {
  const env = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_RC_IOS_KEY : process.env.EXPO_PUBLIC_RC_ANDROID_KEY;
  const fromConfig = Platform.OS === 'ios' ? extra.iosApiKey : extra.androidApiKey;
  return (env || fromConfig || '').trim();
}

/** Demo mode: web previews and dev builds without keys. Purchases are simulated locally. */
export const isDemoMode = () => Platform.OS === 'web' || !apiKey();

/** Shown until real store prices load (and in demo mode). Must match the products in App Store Connect / Play Console. */
export const FALLBACK_PLANS: Plan[] = [
  { id: 'annual', title: 'Yearly', price: '$19.99', detail: '$1.67/month, billed yearly', badge: 'Best value', trialDays: 3 },
  { id: 'lifetime', title: 'Lifetime', price: '$29.99', detail: 'Pay once, keep forever', badge: 'Most loved' },
  { id: 'monthly', title: 'Monthly', price: '$3.99', detail: 'Billed monthly' },
];

let configured = false;
let demoPro = false;
const listeners = new Set<(pro: boolean) => void>();
const emit = (pro: boolean) => listeners.forEach((l) => l(pro));

const hasPro = (info: CustomerInfo) => Boolean(info.entitlements.active[ENTITLEMENT]);

export function initPurchases() {
  if (configured || isDemoMode()) return;
  configured = true;
  try {
    if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.WARN).catch(() => undefined);
    Purchases.configure({ apiKey: apiKey() });
    Purchases.addCustomerInfoUpdateListener((info) => emit(hasPro(info)));
  } catch (e) {
    configured = false;
  }
}

export function onProChange(fn: (pro: boolean) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export async function checkPro(): Promise<boolean> {
  if (isDemoMode()) return demoPro;
  try {
    return hasPro(await Purchases.getCustomerInfo());
  } catch {
    return false;
  }
}

export async function loadPlans(): Promise<Plan[]> {
  if (isDemoMode()) return FALLBACK_PLANS;
  try {
    const offerings = await Purchases.getOfferings();
    const current = offerings.current;
    if (!current) return FALLBACK_PLANS;
    const plans: Plan[] = [];
    const add = (id: Plan['id'], pkg: PurchasesPackage | null | undefined) => {
      if (!pkg) return;
      const base = FALLBACK_PLANS.find((p) => p.id === id)!;
      const intro = pkg.product.introPrice;
      const trialDays = intro && intro.price === 0 ? periodDays(intro.periodUnit, intro.periodNumberOfUnits) : undefined;
      const detail =
        id === 'annual' && pkg.product.pricePerMonthString ? `${pkg.product.pricePerMonthString}/month, billed yearly` : base.detail;
      plans.push({ ...base, price: pkg.product.priceString, detail, trialDays, pkg });
    };
    add('annual', current.annual);
    add('lifetime', current.lifetime);
    add('monthly', current.monthly);
    return plans.length ? plans : FALLBACK_PLANS;
  } catch {
    return FALLBACK_PLANS;
  }
}

function periodDays(unit: string, n: number) {
  const u = String(unit).toUpperCase();
  return u.startsWith('DAY') ? n : u.startsWith('WEEK') ? n * 7 : u.startsWith('MONTH') ? n * 30 : n * 365;
}

export type PurchaseResult = { ok: true } | { ok: false; cancelled: boolean; message?: string };

export async function purchase(plan: Plan): Promise<PurchaseResult> {
  if (isDemoMode()) {
    demoPro = true;
    emit(true);
    return { ok: true };
  }
  if (!plan.pkg) return { ok: false, cancelled: false, message: 'This plan is not available right now. Please try again later.' };
  try {
    const { customerInfo } = await Purchases.purchasePackage(plan.pkg);
    const pro = hasPro(customerInfo);
    emit(pro);
    return pro ? { ok: true } : { ok: false, cancelled: false, message: 'The purchase did not unlock Pro. Try Restore.' };
  } catch (e: any) {
    return { ok: false, cancelled: Boolean(e?.userCancelled), message: e?.message };
  }
}

export async function restore(): Promise<boolean> {
  if (isDemoMode()) return demoPro;
  try {
    const pro = hasPro(await Purchases.restorePurchases());
    emit(pro);
    return pro;
  } catch {
    return false;
  }
}

/** Test helper */
export function __resetDemo() {
  demoPro = false;
}
