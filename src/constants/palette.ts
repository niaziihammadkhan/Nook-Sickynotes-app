import { NoteStyle, PastelColorKey, TaskPriority } from '../types/nook';

export interface PastelSwatch {
  key: PastelColorKey;
  name: string;
  hex: string;
  lightBg: string;
  lightSurface: string;
  lightBorder: string;
  lightInk: string;
  paperTop: string;
  paperMid: string;
  paperBottom: string;
  paperFold: string;
  darkBg: string;
  darkSurface: string;
  darkBorder: string;
  darkInk: string;
  darkPaperTop: string;
  darkPaperMid: string;
  darkPaperBottom: string;
  darkPaperFold: string;
  accentTextOnFill: string;
}

export const NOOK_BRAND_COLORS = {
  butter: '#F6D88B',
  blush: '#F5B9C8',
  sage: '#B8D9C5',
  lavender: '#C9BDF0',
  sky: '#AFCFEA',
  peach: '#F3C6A8',
  midnight: '#202432',
  cream: '#F8F5EF',
} as const;

export const PASTEL_PALETTE: Record<PastelColorKey, PastelSwatch> = {
  butter: {
    key: 'butter',
    name: 'Butter Yellow',
    hex: '#F6D88B',
    lightBg: '#FDF1B8',
    lightSurface: '#F5DF86',
    lightBorder: '#DFC467',
    lightInk: '#3F300B',
    paperTop: '#F8E38B',
    paperMid: '#FBF0AC',
    paperBottom: '#FDF4BF',
    paperFold: '#FDEFA2',
    darkBg: '#37301C',
    darkSurface: '#453B20',
    darkBorder: '#63532B',
    darkInk: '#FBEBB2',
    darkPaperTop: '#473D22',
    darkPaperMid: '#3C341E',
    darkPaperBottom: '#352E1B',
    darkPaperFold: '#544828',
    accentTextOnFill: '#202432',
  },
  blush: {
    key: 'blush',
    name: 'Soft Pink',
    hex: '#F5B9C8',
    lightBg: '#FCE2E9',
    lightSurface: '#F5C7D4',
    lightBorder: '#E2A8B8',
    lightInk: '#4A1D2C',
    paperTop: '#F7CBD8',
    paperMid: '#FBE2E9',
    paperBottom: '#FDEBF0',
    paperFold: '#F9D6E0',
    darkBg: '#35232B',
    darkSurface: '#442C36',
    darkBorder: '#623F4E',
    darkInk: '#FBD6E0',
    darkPaperTop: '#452D37',
    darkPaperMid: '#3A262F',
    darkPaperBottom: '#332129',
    darkPaperFold: '#543743',
    accentTextOnFill: '#202432',
  },
  sage: {
    key: 'sage',
    name: 'Mint Green',
    hex: '#B8D9C5',
    lightBg: '#E4F3EA',
    lightSurface: '#C9E5D4',
    lightBorder: '#A3C9B2',
    lightInk: '#1A3B28',
    paperTop: '#CBE6D6',
    paperMid: '#E1F2E8',
    paperBottom: '#EAF6EF',
    paperFold: '#D6ECDF',
    darkBg: '#202F28',
    darkSurface: '#293D34',
    darkBorder: '#3C594B',
    darkInk: '#CCEAD8',
    darkPaperTop: '#2A3F35',
    darkPaperMid: '#23342C',
    darkPaperBottom: '#1E2D26',
    darkPaperFold: '#344E42',
    accentTextOnFill: '#202432',
  },
  lavender: {
    key: 'lavender',
    name: 'Lavender',
    hex: '#C9BDF0',
    lightBg: '#ECE6FA',
    lightSurface: '#D9CEF6',
    lightBorder: '#B9AAE5',
    lightInk: '#2B1E50',
    paperTop: '#DAD0F6',
    paperMid: '#EBE4FA',
    paperBottom: '#F2EDFC',
    paperFold: '#E2DAF8',
    darkBg: '#29253B',
    darkSurface: '#342F4D',
    darkBorder: '#4D4570',
    darkInk: '#DFD6FA',
    darkPaperTop: '#35304E',
    darkPaperMid: '#2C2841',
    darkPaperBottom: '#262238',
    darkPaperFold: '#413B60',
    accentTextOnFill: '#202432',
  },
  sky: {
    key: 'sky',
    name: 'Sky Blue',
    hex: '#AFCFEA',
    lightBg: '#E3EFF9',
    lightSurface: '#C6DDF2',
    lightBorder: '#9EC0DF',
    lightInk: '#19334D',
    paperTop: '#C7DFF4',
    paperMid: '#E0EEF9',
    paperBottom: '#EAF3FB',
    paperFold: '#D1E5F6',
    darkBg: '#1E2B38',
    darkSurface: '#273849',
    darkBorder: '#3A536C',
    darkInk: '#C9E2F8',
    darkPaperTop: '#293B4D',
    darkPaperMid: '#223140',
    darkPaperBottom: '#1D2A37',
    darkPaperFold: '#33495F',
    accentTextOnFill: '#202432',
  },
  peach: {
    key: 'peach',
    name: 'Peach',
    hex: '#F3C6A8',
    lightBg: '#FDE8DA',
    lightSurface: '#F7D2BA',
    lightBorder: '#E3B496',
    lightInk: '#4B2712',
    paperTop: '#F8D4BC',
    paperMid: '#FDE6D7',
    paperBottom: '#FEEDE2',
    paperFold: '#FADCC8',
    darkBg: '#342720',
    darkSurface: '#433128',
    darkBorder: '#61473A',
    darkInk: '#FADAC5',
    darkPaperTop: '#443229',
    darkPaperMid: '#392A22',
    darkPaperBottom: '#32251E',
    darkPaperFold: '#533D32',
    accentTextOnFill: '#202432',
  },
  cream: {
    key: 'cream',
    name: 'Cream',
    hex: '#F3ECE0',
    lightBg: '#FAF5EB',
    lightSurface: '#EFE6D5',
    lightBorder: '#D8CCB6',
    lightInk: '#352E24',
    paperTop: '#EFE6D6',
    paperMid: '#F8F2E6',
    paperBottom: '#FBF7EE',
    paperFold: '#F4ECDC',
    darkBg: '#2C2A26',
    darkSurface: '#38352F',
    darkBorder: '#524D44',
    darkInk: '#EFE9DD',
    darkPaperTop: '#3A3630',
    darkPaperMid: '#302D28',
    darkPaperBottom: '#292723',
    darkPaperFold: '#47433B',
    accentTextOnFill: '#202432',
  },
};

export const PASTEL_LIST: PastelSwatch[] = Object.values(PASTEL_PALETTE);

export const ACCENT_SWATCH_LIST: PastelSwatch[] = [
  PASTEL_PALETTE.butter,
  PASTEL_PALETTE.blush,
  PASTEL_PALETTE.sage,
  PASTEL_PALETTE.lavender,
  PASTEL_PALETTE.sky,
  PASTEL_PALETTE.peach,
];

export const NOTE_STYLE_META: Record<
  NoteStyle,
  { id: NoteStyle; label: string; shortLabel: string; description: string }
> = {
  pinned: {
    id: 'pinned',
    label: 'Classic Pinned Note',
    shortLabel: 'Pinned',
    description: 'Red pushpin & curled corner',
  },
  paper: {
    id: 'paper',
    label: 'Classic Paper Note',
    shortLabel: 'Paper',
    description: 'Clean deckled stationery edge',
  },
  taped: {
    id: 'taped',
    label: 'Taped Note',
    shortLabel: 'Taped',
    description: 'Translucent tape & curled edges',
  },
  paperclip: {
    id: 'paperclip',
    label: 'Paperclip Note',
    shortLabel: 'Paperclip',
    description: 'Silver wire clip & folded corner',
  },
};

export const NOTE_STYLE_LIST = Object.values(NOTE_STYLE_META);

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; dotColor: string; textClass: string }
> = {
  low: {
    label: 'Low',
    dotColor: '#94A3B8',
    textClass: 'text-[#64748B] dark:text-[#94A3B8]',
  },
  medium: {
    label: 'Medium',
    dotColor: '#4E86B8',
    textClass: 'text-[#316391] dark:text-[#8FC1EC]',
  },
  high: {
    label: 'High',
    dotColor: '#D97706',
    textClass: 'text-[#B45309] dark:text-[#F6B86C]',
  },
  urgent: {
    label: 'Urgent',
    dotColor: '#DC2626',
    textClass: 'text-[#B91C1C] dark:text-[#F88E8E]',
  },
};
