import React from 'react';
import { Sparkles, ShieldCheck, Heart, Github, Bot } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';

export const Footer: React.FC = () => {
  const { setActiveTab, themeSettings, setIsAiOpen } = useStore();
  const accent = getAccentClasses(themeSettings.accent);

  return (
    <footer className="mt-20 border-t border-white/10 bg-zinc-950/90 text-zinc-400 text-xs py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('home')}>
              <div className={`p-2 rounded-xl bg-black border ${accent.border}`}>
                <Sparkles className={`w-5 h-5 ${accent.text}`} />
              </div>
              <span className="text-xl font-black text-white tracking-wider uppercase font-sans">
                Ani<span className={accent.text}>Void</span>
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              Infinite Anime Universe – A next-generation anime discovery platform featuring cinematic visuals, character vaults, and Gemini AI assistance.
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3 font-sans">Explore</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setActiveTab('home')} className="hover:text-white transition-colors">Home Experience</button></li>
              <li><button onClick={() => setActiveTab('trending')} className="hover:text-white transition-colors">Trending Anime</button></li>
              <li><button onClick={() => setActiveTab('popular')} className="hover:text-white transition-colors">Most Popular</button></li>
              <li><button onClick={() => setActiveTab('genres')} className="hover:text-white transition-colors">Genre Catalog</button></li>
              <li><button onClick={() => setActiveTab('characters')} className="hover:text-white transition-colors">Character Vault</button></li>
            </ul>
          </div>

          {/* Features & AI */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3 font-sans">Features</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setIsAiOpen(true)} className="hover:text-cyan-300 transition-colors flex items-center gap-1.5"><Bot className="w-3.5 h-3.5 text-cyan-400" /> Gemini AI Assistant</button></li>
              <li><button onClick={() => setActiveTab('movies')} className="hover:text-white transition-colors">Anime Feature Movies</button></li>
              <li><button onClick={() => setActiveTab('top_rated')} className="hover:text-white transition-colors">Top Rated Masterpieces</button></li>
              <li><button onClick={() => setActiveTab('favorites')} className="hover:text-white transition-colors">Local Watchlists & Saved</button></li>
            </ul>
          </div>

          {/* Copyright & Disclaimer */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5 font-sans">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Legal & Media
            </h4>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              AniVoid does not host or store copyrighted video content. All trailers, promotional videos, and images are embedded from official or legally authorized sources (YouTube, official studios, MyAnimeList / Jikan API).
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-zinc-500 font-mono">
          <p>© {new Date().getFullYear()} AniVoid Universe. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-zinc-400">
              Made with <Heart className="w-3 h-3 text-rose-500 fill-rose-500 inline" /> for anime fans
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
