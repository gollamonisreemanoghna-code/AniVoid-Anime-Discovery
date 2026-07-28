import React, { useState, useEffect } from 'react';
import { History, Star, Eye, Trash2, Clock, Sparkles } from 'lucide-react';
import { useStore } from '../store/useStore';
import { animeApi } from '../services/animeApi';
import { Anime } from '../types';
import { getAccentClasses } from '../utils/themeUtils';

export const RecentlyViewedSection: React.FC = () => {
  const { recentlyViewed, clearRecentlyViewed, setSelectedAnime, themeSettings, addToast } = useStore();
  const accent = getAccentClasses(themeSettings.accent);

  const [recentAnime, setRecentAnime] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadRecent() {
      if (recentlyViewed.length === 0) {
        setRecentAnime([]);
        return;
      }

      setLoading(true);
      try {
        const items = await Promise.all(
          recentlyViewed.slice(0, 20).map((id) => animeApi.getAnimeDetails(id))
        );
        const validItems = items.filter((item): item is Anime => item !== null);
        setRecentAnime(validItems);
      } catch (err) {
        console.warn('Error fetching recently viewed anime:', err);
      } finally {
        setLoading(false);
      }
    }

    loadRecent();
  }, [recentlyViewed]);

  if (recentlyViewed.length === 0 && !loading) {
    return null;
  }

  const handleClear = () => {
    clearRecentlyViewed();
    addToast({
      title: 'History Cleared',
      description: 'Your recent viewing history has been wiped.',
      type: 'info',
    });
  };

  return (
    <section className="space-y-4 my-10 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-violet-600/10 text-violet-400 border border-violet-500/20">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white font-sans">
              Recently Viewed
            </h2>
            <p className="text-xs text-zinc-400">
              Quickly jump back into titles you explored recently ({recentlyViewed.length})
            </p>
          </div>
        </div>

        {recentlyViewed.length > 0 && (
          <button
            onClick={handleClear}
            className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear History
          </button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="w-36 h-52 shrink-0 rounded-2xl bg-zinc-900/60 border border-white/5 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none snap-x snap-mandatory">
          {recentAnime.map((anime) => (
            <div
              key={anime.id}
              onClick={() => setSelectedAnime(anime)}
              className="group relative w-36 sm:w-40 shrink-0 snap-start rounded-2xl bg-zinc-900/80 border border-white/10 hover:border-violet-500/40 p-2 transition-all duration-300 cursor-pointer hover:shadow-lg hover:shadow-violet-600/10"
            >
              <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-2">
                <img
                  src={anime.poster}
                  alt={anime.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[10px] font-bold text-amber-300 flex items-center gap-1 border border-white/10">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  {anime.rating.toFixed(1)}
                </div>

                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="p-2.5 rounded-full bg-violet-600 text-white shadow-lg">
                    <Eye className="w-4 h-4" />
                  </span>
                </div>
              </div>

              <h4 className="text-xs font-bold text-white group-hover:text-violet-300 transition-colors line-clamp-1 font-sans">
                {anime.title}
              </h4>
              <p className="text-[10px] text-zinc-400 flex items-center justify-between mt-0.5">
                <span>{anime.type}</span>
                <span className="text-zinc-500">{anime.releaseYear}</span>
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
