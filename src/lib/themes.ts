import { ThemeConfig } from '../types';

export const THEMES: ThemeConfig[] = [
  {
    name: 'Indigo Tech',
    bgClass: 'bg-slate-950 text-slate-50 border-slate-800',
    textClass: 'text-slate-50',
    accentClass: 'text-indigo-400 border-indigo-400 bg-indigo-500/10',
    accentColor: '6366F1', // Indigo-500
    bgColor: '0F172A', // Slate-900
    textColor: 'F8FAFC', // Slate-50
    secondaryColor: '94A3B8', // Slate-400
    fontSans: 'Geist Sans',
    fontHeading: 'Geist Sans',
    cardBgClass: 'bg-slate-900/60 border-slate-800/80 backdrop-blur-md',
  },
  {
    name: 'Minimal Light',
    bgClass: 'bg-white text-zinc-950 border-zinc-200',
    textClass: 'text-zinc-950',
    accentClass: 'text-zinc-900 border-zinc-900 bg-zinc-100',
    accentColor: '09090B', // Zinc-950
    bgColor: 'FFFFFF', // White
    textColor: '09090B', // Zinc-950
    secondaryColor: '71717A', // Zinc-500
    fontSans: 'Geist Sans',
    fontHeading: 'Geist Sans',
    cardBgClass: 'bg-zinc-50 border-zinc-200 backdrop-blur-md',
  },
  {
    name: 'Corporate Emerald',
    bgClass: 'bg-slate-50 text-slate-900 border-slate-200',
    textClass: 'text-slate-900',
    accentClass: 'text-emerald-600 border-emerald-600 bg-emerald-50',
    accentColor: '059669', // Emerald-600
    bgColor: 'F8FAFC', // Slate-50
    textColor: '0F172A', // Slate-900
    secondaryColor: '475569', // Slate-600
    fontSans: 'Geist Sans',
    fontHeading: 'Geist Sans',
    cardBgClass: 'bg-white border-slate-200/80 shadow-sm',
  },
  {
    name: 'Warm Terracotta',
    bgClass: 'bg-stone-50 text-stone-900 border-stone-200',
    textClass: 'text-stone-900',
    accentClass: 'text-orange-600 border-orange-600 bg-orange-50',
    accentColor: 'EA580C', // Orange-600
    bgColor: 'FAF9F6', // Off-white stone
    textColor: '1C1917', // Stone-900
    secondaryColor: '78716C', // Stone-500
    fontSans: 'Geist Sans',
    fontHeading: 'Geist Sans',
    cardBgClass: 'bg-stone-100/50 border-stone-200 shadow-sm',
  },
  {
    name: 'Glassmorphic Purple',
    bgClass: 'bg-violet-950/80 text-purple-50 border-violet-800/50 backdrop-blur-lg',
    textClass: 'text-purple-50',
    accentClass: 'text-fuchsia-400 border-fuchsia-400 bg-fuchsia-500/10',
    accentColor: 'D946EF', // Fuchsia-500
    bgColor: '0B051B', // Deep violet-black
    textColor: 'FDF4FF', // Fuchsia-50
    secondaryColor: 'C084FC', // Purple-400
    fontSans: 'Geist Sans',
    fontHeading: 'Geist Sans',
    cardBgClass: 'bg-violet-950/40 border-violet-800/40 shadow-lg',
  }
];

export const getTheme = (name: string): ThemeConfig => {
  return THEMES.find(t => t.name === name) || THEMES[0];
};
