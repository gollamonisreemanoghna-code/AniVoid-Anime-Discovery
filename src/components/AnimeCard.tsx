import React from 'react';
import { Play, Star, Heart, Bookmark, Tv, VideoOff } from 'lucide-react';
import { Anime } from '../types';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';
import { hasValidTrailer } from '../utils/trailerUtils';

interface AnimeCardProps {
  anime: Anime;
}

export const AnimeCard: React.FC<AnimeCardProps> = ({ anime }) => {
  const { 
    setSelectedAnime, 
    setActiveTrailer, 
    toggleFavorite, 
    isFavorite, 
    toggleWatchLater, 
    isInWatchLater, 
    themeSettings 
  } = useStore();

  const accent = getAccentClasses(themeSettings.accent);
  const fav = isFavorite(anime.id);
  const watchLater = isInWatchLater(anime.id);

  return (
    <div className="group relative flex flex-col rounded-xl bg-white/5 border border-white/5 hover:border-violet-500/40 overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_0_25px_rgba(139,92,246,0.15)] select-none">
      
      {/* Poster Image Container */}
      <div 
        className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950 cursor-pointer"
        onClick={() => setSelectedAnime(anime)}
      >
        <img
          src={anime.poster}
          alt={anime.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

        {/* Rating Badge */}
        <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-amber-300 border border-amber-500/30 text-[10px] font-bold flex items-center gap-1 shadow-md">
          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
          {anime.rating.toFixed(1)}
        </div>

        {/* Format / Type Badge */}
        <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-zinc-300 border border-white/10 text-[9px] font-bold uppercase tracking-wider">
          {anime.type}
        </div>

        {/* Floating Quick Action Overlay on Hover */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100 bg-black/60 backdrop-blur-sm transition-opacity duration-300 p-4">
          
          {/* Play Trailer */}
          {hasValidTrailer(anime) ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveTrailer({ 
                  youtubeId: anime.trailerYoutubeId, 
                  embedUrl: anime.trailerEmbedUrl, 
                  url: anime.trailerUrl, 
                  title: `${anime.title} Trailer`, 
                  anime 
                });
              }}
              className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center gap-2 shadow-[0_0_15px_rgba(139,92,246,0.5)] hover:scale-105 transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-white" /> Trailer
            </button>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveTrailer({ 
                  title: `${anime.title} Trailer`, 
                  anime 
                });
              }}
              className="px-3 py-1.5 rounded-lg bg-black/80 hover:bg-zinc-800 text-rose-300 border border-rose-500/30 text-[10px] font-bold flex items-center gap-1.5 transition-all"
            >
              <VideoOff className="w-3 h-3 text-rose-400" /> No Trailer
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedAnime(anime);
            }}
            className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 backdrop-blur-md transition-all"
          >
            Details
          </button>
        </div>

        {/* Bottom Quick Toggle Icons */}
        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(anime.id);
            }}
            title="Favorite"
            className={`p-1.5 rounded-md backdrop-blur-md border transition-all ${
              fav ? 'bg-rose-500/30 text-rose-400 border-rose-500/50' : 'bg-black/60 text-zinc-400 hover:text-white border-white/10'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWatchLater(anime.id);
            }}
            title="Watch Later"
            className={`p-1.5 rounded-md backdrop-blur-md border transition-all ${
              watchLater ? 'bg-amber-500/30 text-amber-400 border-amber-500/50' : 'bg-black/60 text-zinc-400 hover:text-white border-white/10'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${watchLater ? 'fill-amber-400 text-amber-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Info Container */}
      <div className="p-3 sm:p-3.5 flex flex-col justify-between flex-1 bg-zinc-950/80">
        <div>
          <h3 
            onClick={() => setSelectedAnime(anime)}
            className="text-xs sm:text-sm font-bold text-white hover:text-violet-400 line-clamp-1 cursor-pointer transition-colors"
          >
            {anime.title}
          </h3>
          <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-400">
            <span>{anime.releaseYear}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Tv className="w-3 h-3 text-violet-400" /> {anime.episodes} Ep
            </span>
          </div>
        </div>

        {/* Genres */}
        <div className="flex flex-wrap gap-1 mt-2">
          {anime.genres.slice(0, 2).map((g) => (
            <span key={g} className="px-1.5 py-0.5 rounded text-[10px] bg-white/5 text-zinc-400 border border-white/5">
              {g}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
