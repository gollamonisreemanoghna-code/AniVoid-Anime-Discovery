import { AccentTheme } from '../types';

export function getAccentClasses(accent: AccentTheme) {
  switch (accent) {
    case 'cyan':
      return {
        text: 'text-cyan-400',
        textGradient: 'from-cyan-400 via-sky-300 to-blue-500',
        bg: 'bg-cyan-500',
        bgHover: 'hover:bg-cyan-400',
        border: 'border-cyan-500/30',
        glow: 'shadow-[0_0_20px_rgba(6,182,212,0.35)]',
        badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
        activeTab: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50',
        ring: 'focus:ring-cyan-400',
      };
    case 'violet':
      return {
        text: 'text-violet-400',
        textGradient: 'from-violet-400 via-indigo-300 to-blue-500',
        bg: 'bg-violet-600',
        bgHover: 'hover:bg-violet-500',
        border: 'border-violet-500/30',
        glow: 'shadow-[0_0_25px_rgba(139,92,246,0.4)]',
        badge: 'bg-violet-600/20 text-violet-300 border-violet-500/40',
        activeTab: 'bg-violet-600/30 text-violet-200 border-violet-400/50',
        ring: 'focus:ring-violet-400',
      };
    case 'emerald':
      return {
        text: 'text-emerald-400',
        textGradient: 'from-emerald-400 via-teal-300 to-cyan-500',
        bg: 'bg-emerald-600',
        bgHover: 'hover:bg-emerald-500',
        border: 'border-emerald-500/30',
        glow: 'shadow-[0_0_25px_rgba(52,211,153,0.4)]',
        badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        activeTab: 'bg-emerald-500/30 text-emerald-200 border-emerald-400/50',
        ring: 'focus:ring-emerald-400',
      };
    case 'crimson':
      return {
        text: 'text-rose-400',
        textGradient: 'from-rose-500 via-pink-400 to-red-500',
        bg: 'bg-rose-600',
        bgHover: 'hover:bg-rose-500',
        border: 'border-rose-500/30',
        glow: 'shadow-[0_0_25px_rgba(244,63,94,0.4)]',
        badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        activeTab: 'bg-rose-500/30 text-rose-200 border-rose-400/50',
        ring: 'focus:ring-rose-400',
      };
    case 'purple':
    default:
      return {
        text: 'text-violet-400',
        textGradient: 'from-violet-500 via-indigo-400 to-blue-500',
        bg: 'bg-violet-600',
        bgHover: 'hover:bg-violet-500',
        border: 'border-violet-500/30',
        glow: 'shadow-[0_0_25px_rgba(139,92,246,0.4)]',
        badge: 'bg-violet-600/20 text-violet-300 border-violet-500/40',
        activeTab: 'bg-violet-600/30 text-violet-200 border-violet-400/50',
        ring: 'focus:ring-violet-400',
      };
  }
}
