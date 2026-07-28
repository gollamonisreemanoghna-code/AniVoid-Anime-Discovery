import React from 'react';
import { User, Mic, Sparkles, Shield, Zap } from 'lucide-react';
import { Character } from '../types';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';

interface CharacterCardProps {
  character: Character;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({ character }) => {
  const { setSelectedCharacter, themeSettings } = useStore();
  const accent = getAccentClasses(themeSettings.accent);

  return (
    <div 
      onClick={() => setSelectedCharacter(character)}
      className="group relative rounded-2xl bg-zinc-900/60 border border-white/10 hover:border-white/30 overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-purple-900/20 select-none"
    >
      {/* Background Image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-950">
        <img
          src={character.image}
          alt={character.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

        {/* Role Badge */}
        <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md text-cyan-300 border border-cyan-500/30 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
          <Shield className="w-3 h-3 text-cyan-400" />
          {character.role}
        </div>

        {/* Anime Badge */}
        <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md text-zinc-300 border border-white/10 text-[10px] font-medium max-w-[120px] truncate">
          {character.animeTitle}
        </div>
      </div>

      {/* Info Body */}
      <div className="p-4 bg-zinc-900/90 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors font-sans">
            {character.name}
          </h3>
          {character.japaneseName && (
            <p className="text-xs text-zinc-400 font-medium">{character.japaneseName}</p>
          )}

          {/* Voice Actor */}
          {character.voiceActor && (
            <div className="flex items-center gap-1.5 text-[11px] text-purple-300 mt-2 font-mono">
              <Mic className="w-3 h-3 text-purple-400" />
              <span>{character.voiceActor.name} ({character.voiceActor.language})</span>
            </div>
          )}
        </div>

        {/* Top Ability Chips */}
        <div className="flex flex-wrap gap-1 mt-3">
          {character.abilities.slice(0, 2).map((ability) => (
            <span
              key={ability}
              className="px-2 py-0.5 rounded text-[10px] bg-purple-500/10 text-purple-300 border border-purple-500/20 flex items-center gap-1"
            >
              <Zap className="w-2.5 h-2.5 text-purple-400" />
              {ability}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
