import { FINDS, Find, Rarity } from '../data/catalog';

export type Rng = () => number;

/** Rarity odds (percent) for a finished session of `minutes`. Longer focus = better odds. */
export function rarityWeights(minutes: number): Record<Rarity, number> {
  if (minutes < 10) return { common: 100, uncommon: 0, rare: 0, legendary: 0 };
  if (minutes < 25) return { common: 75, uncommon: 22, rare: 3, legendary: 0 };
  if (minutes < 45) return { common: 60, uncommon: 28, rare: 10, legendary: 2 };
  if (minutes < 90) return { common: 45, uncommon: 33, rare: 17, legendary: 5 };
  return { common: 30, uncommon: 35, rare: 25, legendary: 10 };
}

export function rollRarity(minutes: number, rng: Rng): Rarity {
  const w = rarityWeights(minutes);
  const order: Rarity[] = ['legendary', 'rare', 'uncommon', 'common'];
  let roll = rng() * 100;
  for (const r of order) {
    if (roll < w[r]) return r;
    roll -= w[r];
  }
  return 'common';
}

export interface RollResult {
  find: Find;
  /** A rare/legendary find a free user spotted but can't keep (shown as a Pro teaser). */
  missed?: Find;
}

function pick<T>(items: T[], rng: Rng): T {
  return items[Math.min(items.length - 1, Math.floor(rng() * items.length))];
}

/**
 * Roll what Bramble brings back. Free users keep common/uncommon finds; if they roll rare or
 * legendary they get an uncommon find instead and see the rare one as a locked teaser.
 * Unowned finds are preferred so the collection fills up.
 */
export function rollFind(minutes: number, isPro: boolean, owned: Record<string, number>, rng: Rng = Math.random): RollResult {
  const rarity = rollRarity(minutes, rng);
  const pool = (r: Rarity) => {
    const all = FINDS.filter((f) => f.rarity === r);
    const fresh = all.filter((f) => !owned[f.id]);
    return fresh.length && rng() < 0.7 ? fresh : all;
  };
  if (!isPro && (rarity === 'rare' || rarity === 'legendary')) {
    return { find: pick(pool('uncommon'), rng), missed: pick(pool(rarity), rng) };
  }
  return { find: pick(pool(rarity), rng) };
}

/** Acorns earned: 1 per focused minute, +20% with a 3+ day streak, +50% with a 7+ day streak. */
export function acornsFor(minutes: number, streakDays: number): number {
  const base = Math.max(0, Math.floor(minutes));
  const mult = streakDays >= 7 ? 1.5 : streakDays >= 3 ? 1.2 : 1;
  return Math.round(base * mult);
}
