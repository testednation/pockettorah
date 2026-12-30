import type { ColorSchemeId } from '../types';

export interface ColorSchemeDef {
  id: ColorSchemeId;
  name: string;
  hebrew: string;
  mode: 'light' | 'dark';
  description: string;
  metaColor: string;
  swatches: {
    bg: string;
    surface: string;
    accent: string;
    text: string;
    muted: string;
  };
}

export const COLOR_SCHEMES: ColorSchemeDef[] = [
  {
    id: 'parchment',
    name: 'Parchment',
    hebrew: 'קלף',
    mode: 'light',
    description: 'Warm study ivory & walnut bronze',
    metaColor: '#7A5622',
    swatches: {
      bg: '#FAF8F3',
      surface: '#FFFFFF',
      accent: '#7A5622',
      text: '#1C1915',
      muted: '#645D52',
    },
  },
  {
    id: 'jerusalem',
    name: 'Tekhelet Stone',
    hebrew: 'אבן ותכלת',
    mode: 'light',
    description: 'Sunlit limestone & sapphire blue',
    metaColor: '#1D4E89',
    swatches: {
      bg: '#F5F7FA',
      surface: '#FFFFFF',
      accent: '#1D4E89',
      text: '#122032',
      muted: '#506278',
    },
  },
  {
    id: 'olive',
    name: 'Olive Grove',
    hebrew: 'עץ זית',
    mode: 'light',
    description: 'Soft sage linen & Judean olive',
    metaColor: '#256045',
    swatches: {
      bg: '#F4F7F4',
      surface: '#FFFFFF',
      accent: '#256045',
      text: '#14231B',
      muted: '#4D6658',
    },
  },
  {
    id: 'night',
    name: 'Night Scroll',
    hebrew: 'לילה',
    mode: 'dark',
    description: 'Deep warm obsidian & antique gold',
    metaColor: '#14120E',
    swatches: {
      bg: '#14120E',
      surface: '#1D1A14',
      accent: '#D4AD63',
      text: '#EFE9DC',
      muted: '#A99F8C',
    },
  },
  {
    id: 'midnight',
    name: 'Midnight Tekhelet',
    hebrew: 'תכלת לילה',
    mode: 'dark',
    description: 'Deep indigo sky & luminous blue',
    metaColor: '#0D1422',
    swatches: {
      bg: '#0D1422',
      surface: '#151F33',
      accent: '#7EB8F2',
      text: '#EBF1F9',
      muted: '#93A7C4',
    },
  },
  {
    id: 'cedar',
    name: 'Cedar Dusk',
    hebrew: 'ארז לילה',
    mode: 'dark',
    description: 'Quiet pine charcoal & soft sage',
    metaColor: '#0F1713',
    swatches: {
      bg: '#0F1713',
      surface: '#17231D',
      accent: '#82C99A',
      text: '#EAF2ED',
      muted: '#94AEA0',
    },
  },
];

export const COLOR_SCHEME_MAP: Record<ColorSchemeId, ColorSchemeDef> =
  Object.fromEntries(COLOR_SCHEMES.map((s) => [s.id, s])) as Record<
    ColorSchemeId,
    ColorSchemeDef
  >;

export function isValidColorScheme(val: string | null): val is ColorSchemeId {
  return Boolean(val && Object.prototype.hasOwnProperty.call(COLOR_SCHEME_MAP, val));
}

export function getColorScheme(id: ColorSchemeId): ColorSchemeDef {
  return COLOR_SCHEME_MAP[id] || COLOR_SCHEMES[0];
}
