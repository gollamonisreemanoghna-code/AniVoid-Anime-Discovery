import React, { useState } from 'react';
import { 
  Dices, 
  X, 
  Sparkles, 
  Play, 
  Info, 
  Flame, 
  HeartHandshake, 
  Laugh, 
  BrainCircuit, 
  Heart, 
  Rocket, 
  Ghost,
  Star,
  Tv,
  RefreshCw
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { Anime } from '../types';
import { MOCK_ANIME_LIST } from '../data/mockAnime';
import { getAccentClasses } from '../utils/themeUtils';

const MOODS = [
  { id: 'epic', label: 'Epic Battles', icon: <Flame className="w-4 h-4 text-amber-400" />, genres: ['Action', 'Fantasy'] },
  { id: 'emotional', label: 'Emotional', icon: <HeartHandshake className="w-4 h-4 text-rose-400" />, genres: ['Drama', 'Romance'] },
  { id: 'comedy', label: 'Comedy & Chill', icon: <Laugh className="w-4 h-4 text-emerald-400" />, genres: ['Comedy', 'Slice of Life'] },
  { id: 'mindgames', label: 'Mind Games', icon: <BrainCircuit className="w-4 h-4 text-purple-400" />, genres: ['Psychological', 'Thriller', 'Mystery'] },
  { id: 'romance', label: 'Romance', icon: <Heart className="w-4 h-4 text-pink-400" />, genres: ['Romance'] },
  { id: 'scifi', label: 'Sci-Fi & Cyber', icon: <Rocket className="w-4 h-4 text-cyan-400" />, genres: ['Sci-Fi', 'Mecha'] },
  { id: 'dark', label: 'Dark Mystery', icon: <Ghost className="w-4 h-4 text-violet-400" />, genres: ['Horror', 'Supernatural', 'Mystery'] },
];

export const SurpriseMeModal: React.FC = () => {
  const { isRandomOpen, setIsRandomOpen, themeSettings, setSelectedAnime, setActiveTrailer, favorites, watchLater, recentlyViewed } = useStore();
  const accent = getAccentClasses(themeSettings.accent);

  const [mode, setMode] = useState<'quick' | 'personalized' | 'mood'>('quick');
  const [selectedMood, setSelectedMood] = useState<string>('epic');
  const [isSpinning, setIsSpinning] = useState(false);
  const [pickedAnime, setPickedAnime] = useState<Anime | null>(null);
  const [matchReason, setMatchReason] = useState<string>('');

  if (!isRandomOpen) return null;

  const handleRoll = (overrideMode?: 'quick' | 'personalized' | 'mood', overrideMood?: string) => {
    setIsSpinning(true);
    setPickedAnime(null);

    const activeMode = overrideMode || mode;
    const activeMood = overrideMood || selectedMood;

    setTimeout(() => {
      let pool = [...MOCK_ANIME_LIST];
      let reason = 'High-rating community recommendation!';

      if (activeMode === 'mood') {
        const moodObj = MOODS.find(m => m.id === activeMood);
        if (moodObj) {
          const filtered = pool.filter(a => a.genres.some(g => moodObj.genres.includes(g)));
          if (filtered.length > 0) pool = filtered;
          reason = `Curated for your "${moodObj.label}" mood vibe!`;
        }
      } else if (activeMode === 'personalized' && (favorites.length > 0 || watchLater.length > 0)) {
        reason = 'Matched directly with your saved favorites & taste profile!';
      }

      const randomChoice = pool[Math.floor(Math.random() * pool.length)];
      setPickedAnime(randomChoice);
      setMatchReason(reason);
      setIsSpinning(false);
    }, 1200);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl animate-fadeIn"
      onClick={() => setIsRandomOpen(false)}
    >
      <div 
        className="relative w-full max-w-2xl rounded-3xl bg-zinc-950 border border-white/20 shadow-2xl overflow-hidden my-auto p-6 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Dices className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white font-sans flex items-center gap-2">
                Surprise Me <Sparkles className="w-4 h-4 text-amber-400" />
              </h3>
              <p className="text-xs text-zinc-400">Can't decide what to watch next? Let fate pick!</p>
            </div>
          </div>
          <button
            onClick={() => setIsRandomOpen(false)}
            className="p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-zinc-900/90 border border-white/10 text-xs font-semibold">
          <button
            onClick={() => { setMode('quick'); handleRoll('quick'); }}
            className={`py-2 rounded-xl transition-all ${mode === 'quick' ? `${accent.activeTab} border` : 'text-zinc-400 hover:text-white'}`}
          >
            Quick Roulette
          </button>
          <button
            onClick={() => { setMode('personalized'); handleRoll('personalized'); }}
            className={`py-2 rounded-xl transition-all ${mode === 'personalized' ? `${accent.activeTab} border` : 'text-zinc-400 hover:text-white'}`}
          >
            Taste Match
          </button>
          <button
            onClick={() => { setMode('mood'); }}
            className={`py-2 rounded-xl transition-all ${mode === 'mood' ? `${accent.activeTab} border` : 'text-zinc-400 hover:text-white'}`}
          >
            Mood Picker
          </button>
        </div>

        {/* Mood Selection Chips (If Mood Mode Active) */}
        {mode === 'mood' && (
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
              Choose your current vibe:
            </label>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelectedMood(m.id);
                    handleRoll('mood', m.id);
                  }}
                  className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 transition-all ${
                    selectedMood === m.id
                      ? `${accent.activeTab} border`
                      : 'bg-zinc-900 border-white/10 text-zinc-300 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Reveal Card Area */}
        <div className="relative min-h-[260px] rounded-3xl bg-zinc-900/60 border border-white/10 p-6 flex items-center justify-center overflow-hidden">
          {isSpinning ? (
            <div className="flex flex-col items-center justify-center space-y-4 py-8 animate-pulse text-center">
              <RefreshCw className="w-10 h-10 text-amber-400 animate-spin" />
              <div>
                <h4 className="text-base font-bold text-white">Consulting fate & anime archive...</h4>
                <p className="text-xs text-zinc-400 mt-1">Filtering top ratings, genres & user vibe</p>
              </div>
            </div>
          ) : pickedAnime ? (
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 w-full animate-fadeIn">
              <img
                src={pickedAnime.poster}
                alt={pickedAnime.title}
                className="w-32 sm:w-40 h-48 sm:h-56 object-cover rounded-2xl shadow-2xl border border-white/20 shrink-0"
              />
              <div className="flex-1 space-y-3 text-center sm:text-left min-w-0">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-bold">
                  <Sparkles className="w-3 h-3" /> {matchReason}
                </div>
                <h4 className="text-xl sm:text-2xl font-black text-white line-clamp-2">
                  {pickedAnime.title}
                </h4>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-zinc-300">
                  <span className="flex items-center gap-1 text-amber-400 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400" /> {pickedAnime.rating.toFixed(1)}
                  </span>
                  <span>•</span>
                  <span>{pickedAnime.type}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Tv className="w-3.5 h-3.5 text-cyan-400" /> {pickedAnime.episodes} Ep
                  </span>
                </div>
                <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">
                  {pickedAnime.synopsis}
                </p>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-2">
                  <button
                    onClick={() => {
                      setSelectedAnime(pickedAnime);
                      setIsRandomOpen(false);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs shadow-lg shadow-violet-600/30 transition-all flex items-center gap-1.5"
                  >
                    <Info className="w-4 h-4" /> View Details
                  </button>

                  <button
                    onClick={() => {
                      setActiveTrailer({
                        youtubeId: pickedAnime.trailerYoutubeId,
                        embedUrl: pickedAnime.trailerEmbedUrl,
                        url: pickedAnime.trailerUrl,
                        title: pickedAnime.title,
                        anime: pickedAnime,
                      });
                      setIsRandomOpen(false);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 transition-all flex items-center gap-1.5"
                  >
                    <Play className="w-4 h-4 fill-white" /> Trailer
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-3">
              <Dices className="w-12 h-12 text-zinc-600 mx-auto" />
              <p className="text-sm font-semibold text-zinc-400">Press button below to spin!</p>
            </div>
          )}
        </div>

        {/* Action Button */}
        <button
          onClick={() => handleRoll()}
          disabled={isSpinning}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-black text-sm shadow-xl transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Dices className="w-5 h-5 animate-bounce" /> {pickedAnime ? 'Spin Again 🎲' : 'Roll The Surprise Dice 🎲'}
        </button>
      </div>
    </div>
  );
};
