import React from 'react';
import { X, Mic, Zap, User, Sparkles, Heart, Film, Award, BookOpen, MessageSquare } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';

export const CharacterModal: React.FC = () => {
  const { selectedCharacter, setSelectedCharacter, themeSettings, setIsAiOpen } = useStore();
  const accent = getAccentClasses(themeSettings.accent);

  if (!selectedCharacter) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/80 backdrop-blur-xl animate-fadeIn">
      <div 
        className="relative w-full max-w-4xl rounded-3xl bg-zinc-950 border border-white/15 shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setSelectedCharacter(null)}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/80 text-zinc-300 hover:text-white border border-white/10 hover:bg-zinc-800 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Banner Section */}
        <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-zinc-900">
          <img
            src={selectedCharacter.banner || selectedCharacter.image}
            alt={selectedCharacter.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />
          
          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row items-start sm:items-end gap-6">
            <div className="w-24 h-32 sm:w-32 sm:h-40 rounded-2xl overflow-hidden border-2 border-purple-500/50 shadow-2xl flex-shrink-0 bg-black">
              <img
                src={selectedCharacter.image}
                alt={selectedCharacter.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${accent.badge} border`}>
                  {selectedCharacter.role}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-zinc-200 border border-white/15 flex items-center gap-1">
                  <Film className="w-3.5 h-3.5 text-cyan-400" /> {selectedCharacter.animeTitle}
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-white font-sans">
                {selectedCharacter.name}
              </h2>
              {selectedCharacter.japaneseName && (
                <p className="text-sm text-zinc-400 font-mono mt-0.5">{selectedCharacter.japaneseName}</p>
              )}
            </div>
          </div>
        </div>

        {/* Details Content */}
        <div className="p-6 sm:p-8 space-y-8 max-h-[60vh] overflow-y-auto">
          
          {/* Biography */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-2 flex items-center gap-2">
              <User className="w-4 h-4 text-purple-400" /> Biography & Role
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed bg-zinc-900/60 p-4 rounded-2xl border border-white/5">
              {selectedCharacter.description}
            </p>
          </div>

          {/* Personality Traits & Key Abilities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personality */}
            <div className="bg-zinc-900/60 p-5 rounded-2xl border border-white/5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> Personality Traits
              </h3>
              <div className="flex flex-wrap gap-2">
                {selectedCharacter.personality.map((trait) => (
                  <span key={trait} className="px-3 py-1 rounded-xl text-xs font-medium bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                    {trait}
                  </span>
                ))}
              </div>
            </div>

            {/* Abilities */}
            <div className="bg-zinc-900/60 p-5 rounded-2xl border border-white/5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4" /> Special Abilities & Powers
              </h3>
              <div className="flex flex-wrap gap-2">
                {selectedCharacter.abilities.map((ability) => (
                  <span key={ability} className="px-3 py-1 rounded-xl text-xs font-medium bg-purple-500/10 text-purple-300 border border-purple-500/20">
                    {ability}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Voice Actor & Relationships */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Voice Actor */}
            {selectedCharacter.voiceActor && (
              <div className="bg-zinc-900/60 p-5 rounded-2xl border border-white/5 flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  <Mic className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Voice Actor (Seiyuu)</h4>
                  <p className="text-base font-bold text-white mt-0.5">{selectedCharacter.voiceActor.name}</p>
                  <p className="text-xs text-purple-300 font-mono">{selectedCharacter.voiceActor.language} VA</p>
                </div>
              </div>
            )}

            {/* Ask AI about this character */}
            <div className="bg-gradient-to-r from-purple-900/30 to-indigo-900/30 p-5 rounded-2xl border border-purple-500/30 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" /> AI Character Breakdown
                </h4>
                <p className="text-xs text-zinc-400 mt-1">Ask Gemini AI about lore, combat feats, or comparisons.</p>
              </div>
              <button
                onClick={() => {
                  setSelectedCharacter(null);
                  setIsAiOpen(true);
                }}
                className={`px-4 py-2.5 rounded-xl ${accent.bg} ${accent.bgHover} text-white text-xs font-semibold whitespace-nowrap`}
              >
                Ask AI
              </button>
            </div>
          </div>

          {/* Trivia */}
          {selectedCharacter.trivia && selectedCharacter.trivia.length > 0 && (
            <div className="bg-zinc-900/60 p-5 rounded-2xl border border-white/5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Trivia & Lore
              </h3>
              <ul className="space-y-2 text-xs text-zinc-300 list-disc list-inside">
                {selectedCharacter.trivia.map((t, idx) => (
                  <li key={idx} className="leading-relaxed">{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
