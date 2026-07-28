import React, { useState, useEffect } from 'react';
import { 
  Bookmark, 
  Star, 
  Trash2, 
  Eye, 
  Compass, 
  Clock, 
  CheckCircle2, 
  Plus, 
  Minus, 
  Tv, 
  PauseCircle, 
  XCircle, 
  PlayCircle,
  Layers,
  Sparkles
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { animeApi } from '../services/animeApi';
import { Anime, TrackingStatus } from '../types';
import { getAccentClasses } from '../utils/themeUtils';

const STATUS_CONFIG: Record<TrackingStatus, { label: string; color: string; icon: React.ReactNode }> = {
  'Watching': { label: 'Watching', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', icon: <PlayCircle className="w-3.5 h-3.5 text-emerald-400" /> },
  'Plan To Watch': { label: 'Plan To Watch', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30', icon: <Bookmark className="w-3.5 h-3.5 text-cyan-400" /> },
  'Completed': { label: 'Completed', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30', icon: <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" /> },
  'On Hold': { label: 'On Hold', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30', icon: <PauseCircle className="w-3.5 h-3.5 text-amber-400" /> },
  'Dropped': { label: 'Dropped', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30', icon: <XCircle className="w-3.5 h-3.5 text-rose-400" /> },
};

export const WatchlistView: React.FC = () => {
  const { 
    watchLater, 
    toggleWatchLater, 
    setSelectedAnime, 
    setActiveTab, 
    themeSettings,
    animeTracking,
    updateAnimeTracking,
    removeAnimeTracking
  } = useStore();

  const accent = getAccentClasses(themeSettings.accent);

  const [watchlistAnime, setWatchlistAnime] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('All');

  useEffect(() => {
    async function loadWatchlist() {
      setLoading(true);
      try {
        if (watchLater.length === 0) {
          setWatchlistAnime([]);
          setLoading(false);
          return;
        }

        const items = await Promise.all(
          watchLater.map((id) => animeApi.getAnimeDetails(id))
        );
        const validItems = items.filter((item): item is Anime => item !== null);
        setWatchlistAnime(validItems);
      } catch (err) {
        console.warn('Error loading tracker items:', err);
      } finally {
        setLoading(false);
      }
    }

    loadWatchlist();
  }, [watchLater]);

  const filteredAnime = watchlistAnime.filter((anime) => {
    if (statusFilter === 'All') return true;
    const tracking = animeTracking[anime.id];
    const currentStatus = tracking?.status || 'Watching';
    return currentStatus === statusFilter;
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/10">
        <div className="space-y-2">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${accent.badge} inline-flex items-center gap-1.5`}>
            <Bookmark className="w-3.5 h-3.5" /> Advanced Anime Tracker
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-white font-sans tracking-tight">
            My Anime Tracker
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400">
            {watchLater.length === 0
              ? 'No titles tracked yet.'
              : `Tracking episode progress for ${watchLater.length} anime title${watchLater.length === 1 ? '' : 's'}.`}
          </p>
        </div>

        {/* Status Filter Chips */}
        {watchLater.length > 0 && (
          <div className="flex items-center gap-1.5 bg-zinc-900/80 p-1.5 rounded-2xl border border-white/10 overflow-x-auto">
            {['All', 'Watching', 'Plan To Watch', 'Completed', 'On Hold', 'Dropped'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  statusFilter === st
                    ? `${accent.bg} text-white shadow-lg`
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-48 rounded-3xl bg-zinc-900/60 border border-white/5 animate-pulse" />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && watchLater.length === 0 && (
        <div className="rounded-3xl bg-zinc-950/60 border border-white/10 p-10 sm:p-16 text-center space-y-5 backdrop-blur-xl max-w-xl mx-auto my-12 shadow-2xl">
          <div className="w-20 h-20 rounded-3xl bg-violet-600/10 text-violet-400 border border-violet-500/30 flex items-center justify-center mx-auto shadow-inner">
            <Bookmark className="w-10 h-10 animate-bounce" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl sm:text-2xl font-bold text-white font-sans">
              Your tracker is empty
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-md mx-auto">
              Start adding anime to your queue to track episode progress, watch status, and completed series.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('trending')}
            className={`px-6 py-3.5 rounded-2xl ${accent.bg} ${accent.bgHover} text-white font-bold text-xs sm:text-sm shadow-xl ${accent.glow} transition-all hover:scale-105 inline-flex items-center gap-2`}
          >
            <Compass className="w-4 h-4" /> Explore Anime Catalog
          </button>
        </div>
      )}

      {/* Tracker Cards Grid */}
      {!loading && filteredAnime.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAnime.map((anime) => {
            const entry = animeTracking[anime.id] || {
              animeId: anime.id,
              status: 'Watching' as TrackingStatus,
              progress: 1,
              totalEpisodes: anime.episodes || 12,
              updatedAt: new Date().toISOString(),
            };

            const total = anime.episodes || entry.totalEpisodes || 12;
            const progress = entry.progress;
            const percent = Math.min(100, Math.round((progress / total) * 100));
            const statusConfig = STATUS_CONFIG[entry.status] || STATUS_CONFIG['Watching'];

            return (
              <div
                key={anime.id}
                className="group relative rounded-3xl bg-zinc-950/80 border border-white/10 hover:border-violet-500/40 p-5 transition-all duration-300 shadow-xl backdrop-blur-xl space-y-4"
              >
                <div className="flex gap-4">
                  {/* Poster */}
                  <img
                    src={anime.poster}
                    alt={anime.title}
                    onClick={() => setSelectedAnime(anime)}
                    className="w-24 h-36 object-cover rounded-2xl bg-zinc-900 border border-white/10 shrink-0 cursor-pointer group-hover:scale-105 transition-transform"
                  />

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      {/* Status Selector Dropdown Badge */}
                      <div className="relative inline-block mb-1.5">
                        <select
                          value={entry.status}
                          onChange={(e) => {
                            updateAnimeTracking(anime.id, e.target.value as TrackingStatus, entry.progress, total);
                          }}
                          className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${statusConfig.color} bg-black/60 focus:outline-none cursor-pointer appearance-none pr-6`}
                        >
                          <option value="Watching">🟢 Watching</option>
                          <option value="Plan To Watch">📌 Plan To Watch</option>
                          <option value="Completed">✅ Completed</option>
                          <option value="On Hold">⏸️ On Hold</option>
                          <option value="Dropped">🔴 Dropped</option>
                        </select>
                      </div>

                      <h3
                        onClick={() => setSelectedAnime(anime)}
                        className="text-base font-bold text-white group-hover:text-violet-300 transition-colors line-clamp-1 cursor-pointer"
                      >
                        {anime.title}
                      </h3>

                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Studio: <span className="text-zinc-200 font-medium">{anime.studio || 'N/A'}</span>
                      </p>
                    </div>

                    {/* Episode Counter Controls */}
                    <div className="space-y-1.5 pt-2">
                      <div className="flex items-center justify-between text-xs font-bold text-zinc-300">
                        <span>Progress:</span>
                        <span className="text-violet-400">{progress} / {total} Ep ({percent}%)</span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden border border-white/5">
                        <div
                          className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      {/* +/- Quick Buttons */}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => {
                            const next = Math.max(0, progress - 1);
                            updateAnimeTracking(anime.id, entry.status, next, total);
                          }}
                          className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 text-xs font-bold"
                          title="Decrease Episode"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => {
                            const next = Math.min(total, progress + 1);
                            const newStatus = next === total ? 'Completed' : entry.status;
                            updateAnimeTracking(anime.id, newStatus, next, total);
                          }}
                          className="flex-1 py-1.5 px-3 rounded-lg bg-violet-600/30 hover:bg-violet-600/50 text-violet-200 border border-violet-500/30 text-xs font-bold flex items-center justify-center gap-1 transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" /> +1 Ep
                        </button>

                        <button
                          onClick={() => {
                            toggleWatchLater(anime.id);
                            removeAnimeTracking(anime.id);
                          }}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 text-xs font-bold"
                          title="Remove from Tracker"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
