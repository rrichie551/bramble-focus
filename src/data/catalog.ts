export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary';

export interface Find {
  id: string;
  name: string;
  rarity: Rarity;
  blurb: string;
}

/** Things Bramble brings back stuck to his spines after a finished session. */
export const FINDS: Find[] = [
  { id: 'berry', name: 'Wild Berry', rarity: 'common', blurb: 'Still a little squished. Tastes like summer.' },
  { id: 'acorn', name: 'Acorn', rarity: 'common', blurb: 'A classic. Bramble is very proud of it.' },
  { id: 'oak-leaf', name: 'Oak Leaf', rarity: 'common', blurb: 'Crunchy, golden and perfectly shaped.' },
  { id: 'maple-leaf', name: 'Maple Leaf', rarity: 'common', blurb: 'Red as a little fire.' },
  { id: 'clover', name: 'Clover', rarity: 'common', blurb: 'Three leaves. Still lucky, honestly.' },
  { id: 'pebble', name: 'Smooth Pebble', rarity: 'common', blurb: 'Warm from the sun. Good for holding.' },
  { id: 'twig', name: 'Tiny Twig', rarity: 'common', blurb: 'Could be a wand. Could be a twig.' },
  { id: 'mushroom', name: 'Red Mushroom', rarity: 'uncommon', blurb: 'For looking at, not for eating.' },
  { id: 'feather', name: 'Blue Feather', rarity: 'uncommon', blurb: 'A bluebird said he could keep it.' },
  { id: 'snail-shell', name: 'Snail Shell', rarity: 'uncommon', blurb: 'Empty. The snail moved somewhere bigger.' },
  { id: 'pinecone', name: 'Pinecone', rarity: 'uncommon', blurb: 'Very pointy. Bramble relates.' },
  { id: 'daisy', name: 'Daisy', rarity: 'uncommon', blurb: 'He loves you, he loves you lots.' },
  { id: 'blackberry', name: 'Blackberry', rarity: 'uncommon', blurb: 'The juiciest one on the bush.' },
  { id: 'four-leaf', name: 'Four-Leaf Clover', rarity: 'rare', blurb: 'Lucky! It took a long focus to find it.' },
  { id: 'sea-glass', name: 'Sea Glass', rarity: 'rare', blurb: 'Smoothed by a thousand tiny waves.' },
  { id: 'robin-egg', name: 'Robin Egg Shell', rarity: 'rare', blurb: 'Someone hatched and flew away.' },
  { id: 'mitten', name: 'Tiny Mitten', rarity: 'rare', blurb: 'Hedgehog-sized. Who knitted this?' },
  { id: 'ladybug', name: 'Ladybug Friend', rarity: 'rare', blurb: 'Just visiting. Will leave when ready.' },
  { id: 'golden-acorn', name: 'Golden Acorn', rarity: 'legendary', blurb: 'The forest only gives these to the very focused.' },
  { id: 'star-shard', name: 'Star Shard', rarity: 'legendary', blurb: 'It fell from the sky during your session.' },
  { id: 'moon-pebble', name: 'Moon Pebble', rarity: 'legendary', blurb: 'Glows softly at night.' },
];

/** What Bramble comes back with if you give up early. */
export const BURR: Find = { id: 'burr', name: 'Sticky Burr', rarity: 'common', blurb: 'Ouch. Next time you two will finish together.' };

export const RARITY_LABEL: Record<Rarity, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  legendary: 'Legendary',
};

export type Coat = { body: string; spines: string; spinesDark: string; face: string; blush: string; specks?: string };

export interface Friend {
  id: string;
  name: string;
  coat: Coat;
  price: number; // acorns; 0 = free
  pro: boolean;
  bio: string;
}

export const FRIENDS: Friend[] = [
  { id: 'bramble', name: 'Bramble', price: 0, pro: false, bio: 'Loves crunchy leaves and long, quiet afternoons.',
    coat: { body: '#C99A6E', spines: '#7A4E2D', spinesDark: '#5C3920', face: '#F3D9BC', blush: '#F2A08C' } },
  { id: 'clover', name: 'Clover', price: 120, pro: false, bio: 'Cream-coloured and very polite. Hums while you work.',
    coat: { body: '#E9D3B4', spines: '#C8A57F', spinesDark: '#A8865F', face: '#FFF1DF', blush: '#F5A99A' } },
  { id: 'sooty', name: 'Sooty', price: 250, pro: false, bio: 'Sleepy, smoky grey. Naps harder than anyone.',
    coat: { body: '#8E8580', spines: '#4A4341', spinesDark: '#332E2C', face: '#E4DAD3', blush: '#E8988C' } },
  { id: 'peach', name: 'Peach', price: 0, pro: true, bio: 'Soft pink spines. Brings the best berries.',
    coat: { body: '#F1B9A0', spines: '#D9826C', spinesDark: '#B9644F', face: '#FFE3D6', blush: '#F07C72' } },
  { id: 'moss', name: 'Moss', price: 0, pro: true, bio: 'Grew up in a garden. Smells faintly of mint.',
    coat: { body: '#B7B98A', spines: '#6E7A48', spinesDark: '#545E35', face: '#EEEBCF', blush: '#E9A08A' } },
  { id: 'starry', name: 'Starry', price: 0, pro: true, bio: 'Only comes out after dark. Spines full of stars.',
    coat: { body: '#5D6A9E', spines: '#2E3A6B', spinesDark: '#1F284F', face: '#DCE0F5', blush: '#E79BB0', specks: '#FFE9A8' } },
  { id: 'ginger', name: 'Ginger', price: 0, pro: true, bio: 'Bright orange and full of opinions about snacks.',
    coat: { body: '#E3A25B', spines: '#B8692A', spinesDark: '#934F1B', face: '#FBE3C4', blush: '#EE8C70' } },
  { id: 'snowdrop', name: 'Snowdrop', price: 0, pro: true, bio: 'White as first snow. Very calm, very wise.',
    coat: { body: '#F2EEE8', spines: '#D9D3CB', spinesDark: '#BDB6AC', face: '#FFFFFF', blush: '#F6B2B8' } },
];

export interface Nook {
  id: string;
  name: string;
  price: number;
  pro: boolean;
  colors: [string, string];
}

/** The little bed Bramble naps in on your desk. */
export const NOOKS: Nook[] = [
  { id: 'teacup', name: 'Teacup', price: 0, pro: false, colors: ['#FFFFFF', '#9CC5C9'] },
  { id: 'basket', name: 'Knit Basket', price: 100, pro: false, colors: ['#E0B07A', '#B98450'] },
  { id: 'leaf-pile', name: 'Leaf Pile', price: 180, pro: false, colors: ['#E58E3D', '#C2562B'] },
  { id: 'books', name: 'Book Stack', price: 0, pro: true, colors: ['#7C9A6B', '#B5584B'] },
  { id: 'mushroom-cap', name: 'Mushroom Cap', price: 0, pro: true, colors: ['#D9534A', '#FFF5E8'] },
  { id: 'cloud', name: 'Cloud Pillow', price: 0, pro: true, colors: ['#F4F7FB', '#C9D6EA'] },
];

export interface Scene {
  id: string;
  name: string;
  price: number;
  pro: boolean;
  sky: [string, string];
  wall: string;
  desk: string;
  accent: string;
  dark?: boolean;
}

export const SCENES: Scene[] = [
  { id: 'study', name: 'Study Desk', price: 0, pro: false, sky: ['#BFE0F2', '#F8E8CF'], wall: '#F6EAD7', desk: '#B07A4F', accent: '#7A9A5B' },
  { id: 'rainy', name: 'Rainy Window', price: 150, pro: false, sky: ['#8FA3B8', '#C7D1DB'], wall: '#E5E1DA', desk: '#8C6A4F', accent: '#5F7D95' },
  { id: 'lamp', name: 'Night Lamp', price: 200, pro: false, sky: ['#1E2546', '#3B3F6B'], wall: '#2E2B45', desk: '#5A4334', accent: '#F5C76A', dark: true },
  { id: 'autumn', name: 'Autumn Garden', price: 0, pro: true, sky: ['#F7C99A', '#FBE6C8'], wall: '#F3DDBF', desk: '#9C5F38', accent: '#D7743A' },
  { id: 'snowy', name: 'Snowy Cabin', price: 0, pro: true, sky: ['#D6E4F0', '#F5F8FB'], wall: '#E9DCCB', desk: '#7B5638', accent: '#C0463E' },
  { id: 'library', name: 'Old Library', price: 0, pro: true, sky: ['#E9CFA0', '#F5E4C2'], wall: '#6B4A35', desk: '#4E3426', accent: '#C9A15A', dark: true },
  { id: 'meadow', name: 'Spring Meadow', price: 0, pro: true, sky: ['#BDE7F5', '#E9F8E4'], wall: '#EAF3DD', desk: '#A9825A', accent: '#E68FAE' },
];

export const FOCUS_PRESETS = [15, 25, 45, 60];
export const PRO_PRESETS = [90, 120];
export const FREE_MAX_MINUTES = 60;
export const PRO_MAX_MINUTES = 180;
export const BREAK_MINUTES = 5;

export const findById = (id: string): Find | undefined => (id === BURR.id ? BURR : FINDS.find((f) => f.id === id));
