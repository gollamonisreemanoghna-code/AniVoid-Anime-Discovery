import React from 'react';
import { X, Palette, Sparkles, Volume2, Globe, RotateCcw, ShieldCheck } from 'lucide-react';
import { useStore } from '../store/useStore';
import { AccentTheme } from '../types';
import { getAccentClasses } from '../utils/themeUtils';

export const SettingsModal: React.FC = () => {
  const { 
    isSettingsOpen, 
    setIsSettingsOpen, 
    themeSettings, 
    updateThemeSettings, 
    resetAllPreferences 
  } = useStore();

  const accent = getAccentClasses(themeSettings.accent);

  if (!isSettingsOpen) return null;

  const accentOptions: { id: AccentTheme; name: string; colorBg: string }[] = [
    { id: 'purple', name: 'Electric Purple', colorBg: 'bg-purple-600' },
    { id: 'cyan', name: 'Neon Cyan', colorBg: 'bg-cyan-500' },
    { id: 'violet', name: 'Violet Glow', colorBg: 'bg-violet-600' },
    { id: 'emerald', name: 'Cyber Emerald', colorBg: 'bg-emerald-500' },
    { id: 'crimson', name: 'Crimson Blade', colorBg: 'bg-rose-600' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-2xl animate-fadeIn">
      <div 
        className="relative w-full max-w-xl rounded-3xl bg-zinc-950 border border-white/15 shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl bg-zinc-900 border ${accent.border}`}>
              <Palette className={`w-5 h-5 ${accent.text}`} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-sans">AniVoid Preferences</h3>
              <p className="text-xs text-zinc-400">Customize theme accents, audio preferences & performance</p>
            </div>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="p-2 rounded-full bg-zinc-800 text-zinc-300 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Accent Color Selection */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" /> Accent Color Theme
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {accentOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => updateThemeSettings({ accent: opt.id })}
                className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-bold transition-all ${
                  themeSettings.accent === opt.id
                    ? `${accent.badge} border-white/30`
                    : 'bg-zinc-900 text-zinc-300 hover:text-white border-white/5'
                }`}
              >
                <span className={`w-3.5 h-3.5 rounded-full ${opt.colorBg}`} />
                {opt.name}
              </button>
            ))}
          </div>
        </div>

        {/* Audio & Sub/Dub Preference */}
        <div className="space-y-3 pt-2">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-purple-400" /> Audio Preference
          </label>
          <div className="grid grid-cols-2 gap-3">
            {(['Subbed', 'Dubbed'] as const).map((pref) => (
              <button
                key={pref}
                onClick={() => updateThemeSettings({ audioPreference: pref })}
                className={`py-3 rounded-xl border text-xs font-bold transition-all ${
                  themeSettings.audioPreference === pref
                    ? `${accent.badge} border-white/30`
                    : 'bg-zinc-900 text-zinc-300 hover:text-white border-white/5'
                }`}
              >
                {pref} (Japanese / English)
              </button>
            ))}
          </div>
        </div>

        {/* Language Selection */}
        <div className="space-y-3 pt-2">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-400" /> Interface Language
          </label>
          <div className="flex flex-wrap gap-2">
            {(['EN', 'JA', 'ES', 'FR', 'DE'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => updateThemeSettings({ language: lang })}
                className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all ${
                  themeSettings.language === lang
                    ? `${accent.badge} border-white/30`
                    : 'bg-zinc-900 text-zinc-300 hover:text-white border-white/5'
                }`}
              >
                {lang === 'EN' ? 'English' : lang === 'JA' ? '日本語' : lang === 'ES' ? 'Español' : lang === 'FR' ? 'Français' : 'Deutsch'}
              </button>
            ))}
          </div>
        </div>

        {/* Performance & Animation Toggles */}
        <div className="space-y-3 pt-2">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
            Interface Performance
          </label>
          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-white/5">
            <span className="text-xs font-medium text-white">Enable Framer Motion Transitions</span>
            <input
              type="checkbox"
              checked={themeSettings.enableAnimations}
              onChange={(e) => updateThemeSettings({ enableAnimations: e.target.checked })}
              className="w-4 h-4 rounded accent-purple-600"
            />
          </div>
        </div>

        {/* Reset Actions */}
        <div className="border-t border-white/10 pt-4 flex items-center justify-between">
          <span className="text-[11px] text-zinc-500 font-mono">No authentication required</span>
          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset all local preferences and collections?')) {
                resetAllPreferences();
                setIsSettingsOpen(false);
              }
            }}
            className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-medium flex items-center gap-1.5 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
