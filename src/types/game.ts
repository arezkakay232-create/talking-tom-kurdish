export type GameScreen = 'title' | 'playing' | 'paused';

export type RoomType = 'diwan' | 'bathroom' | 'bedroom';

export type TomAction =
  | 'idle'
  | 'listen'
  | 'repeat'
  | 'talk'
  | 'laugh'
  | 'dance'
  | 'sleep'
  | 'eat'
  | 'tea'
  | 'play'
  | 'shower'
  | 'headReact'
  | 'bellyReact'
  | 'footReact'
  | 'tailReact';

export type CameraPreset = 'room' | 'face' | 'outfit';

export type KurdishOutfitId =
  | 'emerald_kurdi'
  | 'charcoal_crimson'
  | 'royal_blue'
  | 'gold_festive'
  | 'night_robe';

export type FoodId = 'kebab' | 'dolma' | 'fish' | 'baklava' | 'watermelon';

export type HitZone = 'head' | 'ears' | 'belly' | 'leftFoot' | 'rightFoot' | 'tail';

export type MenuPanel = 'none' | 'feed' | 'wardrobe' | 'chat';

export interface TomStats {
  hunger: number;
  hygiene: number;
  happiness: number;
  energy: number;
}

export interface OutfitOption {
  id: KurdishOutfitId;
  nameKu: string;
  fabricHex: number;
  sashHex: number;
  trimHex: number;
  previewCss: string;
}

export interface FoodOption {
  id: FoodId;
  nameKu: string;
  hungerBoost: number;
  happinessBoost: number;
  reactionKu: string;
  accentHex: string;
}

export const KURDISH_OUTFITS: OutfitOption[] = [
  {
    id: 'emerald_kurdi',
    nameKu: 'جلی کوردی سەوز',
    fabricHex: 0x205b46,
    sashHex: 0xb91c1c,
    trimHex: 0xeab308,
    previewCss: 'linear-gradient(135deg, #205b46 55%, #b91c1c 100%)',
  },
  {
    id: 'charcoal_crimson',
    nameKu: 'جلی کوردی ڕەساسی',
    fabricHex: 0x3b4048,
    sashHex: 0x991b1b,
    trimHex: 0xd4a373,
    previewCss: 'linear-gradient(135deg, #3b4048 55%, #991b1b 100%)',
  },
  {
    id: 'royal_blue',
    nameKu: 'جلی کوردی شین',
    fabricHex: 0x1e3a6e,
    sashHex: 0xd97706,
    trimHex: 0xfde047,
    previewCss: 'linear-gradient(135deg, #1e3a6e 55%, #d97706 100%)',
  },
  {
    id: 'gold_festive',
    nameKu: 'جلی جەژنانە',
    fabricHex: 0x7c5832,
    sashHex: 0x15803d,
    trimHex: 0xfacc15,
    previewCss: 'linear-gradient(135deg, #7c5832 55%, #15803d 100%)',
  },
  {
    id: 'night_robe',
    nameKu: 'جلی خەو',
    fabricHex: 0x475569,
    sashHex: 0x38bdf8,
    trimHex: 0xe2e8f0,
    previewCss: 'linear-gradient(135deg, #475569 55%, #38bdf8 100%)',
  },
];

export const KURDISH_FOODS: FoodOption[] = [
  {
    id: 'kebab',
    nameKu: 'کەباب',
    hungerBoost: 28,
    happinessBoost: 14,
    reactionKu: 'ئم! کەبابێکی زۆر بەتام بوو، دەستت خۆش!',
    accentHex: '#b91c1c',
  },
  {
    id: 'dolma',
    nameKu: 'دۆڵمە',
    hungerBoost: 32,
    happinessBoost: 18,
    reactionKu: 'واو! دۆڵمەی کوردی هیچ هاوتای نییە!',
    accentHex: '#15803d',
  },
  {
    id: 'fish',
    nameKu: 'ماسی برژاو',
    hungerBoost: 30,
    happinessBoost: 22,
    reactionKu: 'میاو! خۆشترین خواردنی پشیلە ماسی برژاوە!',
    accentHex: '#d97706',
  },
  {
    id: 'baklava',
    nameKu: 'پاقلاوە',
    hungerBoost: 18,
    happinessBoost: 20,
    reactionKu: 'ئۆۆۆف چەند شیرین و بەتامە!',
    accentHex: '#ca8a04',
  },
  {
    id: 'watermelon',
    nameKu: 'شوتی',
    hungerBoost: 20,
    happinessBoost: 12,
    reactionKu: 'شوتی سارد بۆ دڵخۆشی و فێنکبوونەوە!',
    accentHex: '#dc2626',
  },
];

export const SORANI_QUICK_PROMPTS = [
  'سڵاو تۆم! چۆنیت؟',
  'جلی کوردیت زۆر لێ دێت!',
  'نوکتەیەکی خۆشم بۆ بڵێ!',
  'حەزت لە چای کوردییە؟',
  'ئاڵای کوردستانت پێ خۆشە؟',
];

export const TOUCH_REACTIONS_KU: Record<HitZone, string[]> = {
  head: [
    'میاو! ئەم سەرشێلاندنە زۆر خۆشە!',
    'ئای چەند ئارامبەخشە، بەردەوام بە!',
    'ئاها! کڵاو و قژم تێکچوو هاها!',
  ],
  ears: [
    'گوێم دەخورێت! هاهاها!',
    'گوێچکەکانم زۆر هەستیارن!',
  ],
  belly: [
    'هاهاها! غەلەغەلەم مەکە، زۆر پێدەکەنم!',
    'سکم پڕە لە کەباب و دۆڵمە، بەرمدە!',
    'هێی! پشتێنەکەم دەکرێتەوە هاها!',
  ],
  leftFoot: [
    'ئاخ پێم! پێڵاوەکەمت لابرد!',
    'ئۆی ئۆی! بە پێی چەپ هەڵدەپەڕم!',
  ],
  rightFoot: [
    'ئاخ! ئەو پێیەم دەخورێت!',
    'هاها! بۆ هەڵپەڕکێ ئامادەم!',
  ],
  tail: [
    'هێی! دەست لە کلکم مەدە!',
    'میااااو! کلکم ڕاکێشا!',
  ],
};
