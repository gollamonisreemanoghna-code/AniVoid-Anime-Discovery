import React, { useMemo } from 'react';
import { Sparkles, Star, ChevronRight, Info, Heart, Bookmark } from 'lucide-react';
import { useStore } from '../store/useStore';
import { generateSmartRecommendations } from '../utils/recommendationEngine';

export const SmartRecommendationsSection: React.FC = () => {
  const { 
    userProfile, 
    favorites, 
    watchLater, 
    recentlyViewed, 
    setSelectedAnime,
    toggleFavorite,
    isFavorite,
    toggleWatchLater,
    isInWatchLater
  } = useStore();

  const recommendations = useMemo(() => {
    return generateSmartRecommendations(userProfile, favorites, watchLater, recentlyViewed);
  }, [userProfile, favorites, watchLater, recentlyViewed]);

  if (recommendations.length === 0) return null;

  return (
    <section className="space-y-4 my-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-white font-sans flex items-center gap-2">
              Smart Recommendations
            </h3>
            <p className="text-xs text-zinc-400">Tailored using your genre preferences, saved list & watch history</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {recommendations.slice(0, 6).map(({ anime, reason }) => {
          const isFav = isFavorite(anime.id);
          const isWatch = isInWatchLater(anime.id);

          return (
            <div 
              key={anime.id}
              onClick={() => setSelectedAnime(anime)}
              className="group relative rounded-2xl bg-zinc-950/80 border border-white/10 hover:border-violet-500/40 p-3 flex gap-3 cursor-pointer transition-all hover:scale-[1.02] shadow-xl overflow-hidden backdrop-blur-xl"
            >
              {/* Image */}
              <div className="relative w-24 h-36 rounded-xl overflow-hidden shrink-0 bg-zinc-900">
                <img
                  src={anime.poster}
                  alt={anime.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[10px] font-bold text-amber-400 flex items-center gap-1">
                  <Star className="w-2.5 h-2.5 fill-amber-400" /> {anime.rating.toFixed(1)}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                <div className="space-y-1.5">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-300 border border-violet-500/20 text-[10px] font-bold line-clamp-1">
                    💡 {reason}
                  </span>
                  <h4 className="text-sm font-bold text-white group-hover:text-violet-300 transition-colors line-clamp-1">
                    {anime.title}
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {anime.genres.slice(0, 2).map(g => (
                      <span key={g} className="px-1.5 py-0.5 rounded bg-zinc-900 text-[10px] text-zinc-400 border border-white/5">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Quick Buttons */}
                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(anime.id);
                    }}
                    className={`p-1.5 rounded-lg border text-xs transition-all ${
                      isFav ? 'bg-rose-600 border-rose-500 text-white' : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                    }`}
                    title={isFav ? 'Remove Favorite' : 'Save Favorite'}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-white' : ''}`} />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWatchLater(anime.id);
                    }}
                    className={`p-1.5 rounded-lg border text-xs transition-all ${
                      isWatch ? 'bg-cyan-600 border-cyan-500 text-white' : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                    }`}
                    title={isWatch ? 'In Watchlist' : 'Add to Watchlist'}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isWatch ? 'fill-white' : ''}`} />
                  </button>

                  <span className="ml-auto text-[10px] font-bold text-violet-400 group-hover:translate-x-1 transition-transform flex items-center">
                    Details <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
