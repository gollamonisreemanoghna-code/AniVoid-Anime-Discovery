import React, { useState } from 'react';
import { X, Shuffle, Sparkles, Star, Play, Info, RotateCcw, VideoOff } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Anime } from '../types';
import { MOCK_ANIME_LIST } from '../data/mockAnime';
import { getAccentClasses } from '../utils/themeUtils';
import { hasValidTrailer } from '../utils/trailerUtils';
import confetti from 'canvas-confetti';

export const RandomAnimeModal: React.FC = () => {
  const { isRandomOpen, setIsRandomOpen, setSelectedAnime, setActiveTrailer, themeSettings, unlockAchievement } = useStore();
  const accent = getAccentClasses(themeSettings.accent);

  const [isSpinning, setIsSpinning] = useState(false);
  const [selected, setSelected] = useState<Anime>(MOCK_ANIME_LIST[0]);

  if (!isRandomOpen) return null;

  const handleRoll = () => {
    setIsSpinning(true);
    let count = 0;
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * MOCK_ANIME_LIST.length);
      setSelected(MOCK_ANIME_LIST[randomIndex]);
      count++;
      if (count > 14) {
        clearInterval(interval);
        setIsSpinning(false);

        // Confetti burst on landing
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
        });

        unlockAchievement('roulette_master');
      }
    }, 90);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-2xl animate-fadeIn">
      <div 
        className="relative w-full max-w-2xl rounded-3xl bg-zinc-950 border border-amber-500/30 shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setIsRandomOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-full bg-zinc-800 text-zinc-300 hover:text-white transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider">
            <Shuffle className="w-3.5 h-3.5 animate-spin-slow" /> Anime Roulette — Fate's Pick
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-sans">
            🎲 I Can't Decide!
          </h2>
          <p className="text-xs text-zinc-400">Can't decide what to watch next? Spin the wheel and let AniVoid pick a masterpiece.</p>
        </div>

        {/* Anime Card Reveal */}
        <div className={`relative rounded-2xl bg-zinc-900 border border-white/10 p-5 flex flex-col sm:flex-row items-center gap-6 text-left transition-all duration-300 ${isSpinning ? 'scale-95 opacity-70 blur-xs' : 'scale-100 opacity-100 shadow-[0_0_25px_rgba(245,158,11,0.2)]'}`}>
          <div className="w-36 aspect-[2/3] rounded-xl overflow-hidden border border-white/15 shadow-xl flex-shrink-0 bg-black">
            <img src={selected.poster} alt={selected.title} className="w-full h-full object-cover" />
          </div>

          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {selected.rating.toFixed(1)}
              </span>
              <span className="text-xs text-zinc-400 font-medium">{selected.releaseYear} • {selected.episodes} Ep</span>
            </div>

            <h3 className="text-xl font-bold text-white line-clamp-1">{selected.title}</h3>
            <p className="text-xs text-zinc-300 line-clamp-3 leading-relaxed">{selected.synopsis}</p>

            <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200">
              💡 <strong>Why Fate Chose This:</strong> Rated {selected.rating}/10 for its jaw-dropping {selected.genres.slice(0, 2).join(' & ')} animation!
            </div>

            <div className="flex flex-wrap gap-1">
              {selected.genres.map((g) => (
                <span key={g} className="px-2 py-0.5 rounded text-[10px] bg-zinc-800 text-zinc-400">
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={handleRoll}
            disabled={isSpinning}
            className={`px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.5)] transition-all`}
          >
            <RotateCcw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
            {isSpinning ? 'Spinning Wheels...' : 'Spin Roulette Again'}
          </button>

          <button
            onClick={() => {
              setIsRandomOpen(false);
              setSelectedAnime(selected);
            }}
            className="px-6 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 border border-white/10 transition-all"
          >
            <Info className="w-4 h-4 text-cyan-400" /> View Full Details
          </button>

          {hasValidTrailer(selected) ? (
            <button
              onClick={() => {
                setIsRandomOpen(false);
                setActiveTrailer({ 
                  youtubeId: selected.trailerYoutubeId, 
                  embedUrl: selected.trailerEmbedUrl, 
                  url: selected.trailerUrl, 
                  title: `${selected.title} Trailer`, 
                  anime: selected 
                });
              }}
              className="px-6 py-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 font-bold text-xs sm:text-sm flex items-center gap-2 border border-rose-500/30 transition-all"
            >
              <Play className="w-4 h-4 fill-rose-300" /> Watch Trailer
            </button>
          ) : (
            <button
              onClick={() => {
                setIsRandomOpen(false);
                setActiveTrailer({ 
                  title: `${selected.title} Trailer`, 
                  anime: selected 
                });
              }}
              className="px-6 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-rose-300 font-bold text-xs sm:text-sm flex items-center gap-2 border border-rose-500/30 transition-all"
            >
              <VideoOff className="w-4 h-4 text-rose-400" /> Trailer Unavailable
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
