import { AvatarAppearance, EmoteId, GiftSize, SnowmanState } from './types';

export interface EmoteDef {
  id: EmoteId;
  label: string;
  category: 'greeting' | 'reaction' | 'dance' | 'seasonal';
  duration: number; // seconds (0 = looping dance until cancelled)
  icon: string;
  bubble?: string;
}

export const EMOTE_LIST: EmoteDef[] = [
  { id: 'wave', label: 'Wave Hello', category: 'greeting', duration: 2.2, icon: '👋', bubble: 'Hello!' },
  { id: 'goodbye', label: 'Wave Goodbye', category: 'greeting', duration: 2.2, icon: '🫡', bubble: 'See you soon!' },
  { id: 'handshake', label: 'Handshake', category: 'greeting', duration: 2.4, icon: '🤝', bubble: 'Nice to meet you!' },
  { id: 'hug', label: 'Warm Hug', category: 'greeting', duration: 2.4, icon: '🤗', bubble: 'Warm Christmas hug!' },
  { id: 'bow', label: 'Polite Bow', category: 'greeting', duration: 1.9, icon: '🙇', bubble: 'Good evening.' },
  { id: 'thank_you', label: 'Thank You', category: 'greeting', duration: 2.0, icon: '🙏', bubble: 'Thank you so much!' },
  { id: 'come_here', label: 'Come Here', category: 'greeting', duration: 2.0, icon: '🫵', bubble: 'Come join me!' },
  { id: 'point', label: 'Point', category: 'greeting', duration: 1.8, icon: '👉', bubble: 'Look over there!' },

  { id: 'happy_jump', label: 'Happy Jump', category: 'reaction', duration: 1.2, icon: '🦘', bubble: 'Yay!' },
  { id: 'clap', label: 'Clap', category: 'reaction', duration: 2.2, icon: '👏', bubble: 'Bravo!' },
  { id: 'heart', label: 'Heart', category: 'reaction', duration: 2.3, icon: '❤️', bubble: 'Sending warmth!' },
  { id: 'shy', label: 'Shy', category: 'reaction', duration: 2.0, icon: '😊', bubble: 'Oh, thank you…' },
  { id: 'laugh', label: 'Laugh', category: 'reaction', duration: 2.2, icon: '😄', bubble: 'Ha ha!' },
  { id: 'cheer', label: 'Cheer', category: 'reaction', duration: 2.2, icon: '🎉', bubble: 'Hooray!' },
  { id: 'sad', label: 'Aww', category: 'reaction', duration: 2.2, icon: '😔', bubble: 'Aww…' },

  { id: 'merry_christmas', label: 'Merry Christmas', category: 'seasonal', duration: 2.5, icon: '🎄', bubble: 'Merry Christmas!' },
  { id: 'happy_new_year', label: 'Happy New Year', category: 'seasonal', duration: 2.6, icon: '✨', bubble: 'Happy New Year!' },

  { id: 'dance_sway', label: 'Cozy Sway', category: 'dance', duration: 0, icon: '🎶' },
  { id: 'dance_bounce', label: 'Happy Bounce', category: 'dance', duration: 0, icon: '💃' },
  { id: 'dance_twirl', label: 'Snow Twirl', category: 'dance', duration: 0, icon: '🌀' },
];

export const DEFAULT_SNOWMAN: SnowmanState = {
  snowballs: 1,
  eyes: false,
  nose: 'none',
  mouth: false,
  arms: false,
  scarfColor: '',
  hatStyle: 'none',
  hatColor: '#1c1d22',
};

export const GIFT_SIZE_META: Record<
  GiftSize,
  { label: string; cost: number; desc: string; odds: string; boxScale: number; wrapColor: string }
> = {
  small: {
    label: 'Small Gift Box',
    cost: 3,
    desc: 'Charming pocket keepsakes (candles, bookmarks, wax seals).',
    odds: '55% Candle · 30% Bookmark · 15% Wax Seal',
    boxScale: 0.78,
    wrapColor: '#183b32',
  },
  medium: {
    label: 'Medium Gift Box',
    cost: 5,
    desc: 'Cozy seasonal gifts (tea tins, silver sleigh bells, knit scarves).',
    odds: '40% Tea Tin · 42% Sleigh Bell · 18% Alpine Scarf',
    boxScale: 1.0,
    wrapColor: '#263850',
  },
  large: {
    label: 'Large Gift Box',
    cost: 8,
    desc: 'Heirloom treasures (porcelain cocoa sets, snow globe pins, music boxes).',
    odds: '45% Cocoa Set · 35% Globe Pin · 20% Music Box',
    boxScale: 1.24,
    wrapColor: '#681d2a',
  },
};

export const PHOTO_BACKDROPS = [
  { id: 'tree' as const, label: 'Grand Christmas Tree', bg: 'linear-gradient(180deg, #101e36 0%, #244033 100%)', accent: '#f3d185' },
  { id: 'hearth' as const, label: 'The Hearth Fireplace', bg: 'linear-gradient(180deg, #3c1e1b 0%, #6d3124 100%)', accent: '#ffba52' },
  { id: 'snow_window' as const, label: 'Snowy Parlor Window', bg: 'linear-gradient(180deg, #192b49 0%, #48648a 100%)', accent: '#e6eff8' },
  { id: 'station' as const, label: 'Central Station Platform', bg: 'linear-gradient(180deg, #1f1c2e 0%, #58242e 100%)', accent: '#ffd27a' },
];

export const NPC_GIFT_RESPONSES: Record<string, string[]> = {
  default: [
    'Oh, what a lovely wrapped gift! Thank you so very much!',
    'You remembered me this Christmas — this warms my heart!',
    'How thoughtful! I will treasure this beneath my tree.',
  ],
  npc_clara_child: [
    'A present for me?! Wait till I show my sister! Merry Christmas!',
    'Yay! The ribbon is so shiny! Thank you, thank you!',
  ],
  npc_postman: [
    'Right on time! Even postmen love getting a surprise parcel!',
    'First-class kindness, my friend. Warmest holidays to you!',
  ],
  npc_stationmaster: [
    'Splendid! I shall place this right beside the station clock!',
    'All aboard the cheer express — thank you kindly!',
  ],
};

/**
 * Pure, strictly isolated single-field updater for AvatarAppearance.
 * Guarantees changing hairStyle NEVER mutates skinTone, faceStyle, eyeColor, or presentation.
 */
export function patchAvatarField<K extends keyof AvatarAppearance>(
  prev: AvatarAppearance,
  key: K,
  value: AvatarAppearance[K]
): AvatarAppearance {
  return { ...prev, [key]: value };
}

export function getNextSnowmanHint(s: SnowmanState): string {
  if (s.snowballs < 3) return `Stack snowball ${s.snowballs + 1} of 3`;
  if (!s.eyes) return 'Add coal eyes';
  if (s.nose === 'none') return 'Add a carrot or button nose';
  if (!s.mouth) return 'Add a friendly pebble smile';
  if (!s.arms) return 'Add cozy twig arms';
  if (!s.scarfColor) return 'Wrap a winter scarf';
  if (s.hatStyle === 'none') return 'Crown with a winter hat';
  return 'Your Evermore snowman is complete!';
}
