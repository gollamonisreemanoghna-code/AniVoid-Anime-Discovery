import React, { useState } from 'react';
import { 
  Heart, 
  Bookmark, 
  Clock, 
  Plus, 
  Trash2, 
  Download, 
  Upload, 
  Sparkles, 
  ListPlus, 
  Tv, 
  CheckCircle2,
  FolderPlus
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { AnimeCard } from './AnimeCard';
import { animeApi } from '../services/animeApi';
import { getAccentClasses } from '../utils/themeUtils';

export const FavoritesView: React.FC = () => {
  const { 
    favorites, 
    watchLater, 
    recentlyViewed, 
    customWatchlists, 
    createWatchlist, 
    deleteWatchlist, 
    themeSettings 
  } = useStore();

  const [activeSubTab, setActiveSubTab] = useState<'favorites' | 'watchLater' | 'history' | 'watchlists'>('favorites');
  const [newListName, setNewListName] = useState('');
  const [newListDesc, setNewListDesc] = useState('');
  const [isCreatingList, setIsCreatingList] = useState(false);

  const accent = getAccentClasses(themeSettings.accent);

  const allAnime = animeApi.getAllLoadedAnime();
  const favAnime = allAnime.filter((a) => favorites.includes(a.id));
  const watchLaterAnime = allAnime.filter((a) => watchLater.includes(a.id));
  const historyAnime = allAnime.filter((a) => recentlyViewed.includes(a.id));

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (newListName.trim()) {
      createWatchlist(newListName, newListDesc, favorites.slice(0, 4));
      setNewListName('');
      setNewListDesc('');
      setIsCreatingList(false);
    }
  };

  const handleExportData = () => {
    const data = {
      favorites,
      watchLater,
      recentlyViewed,
      customWatchlists,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `anivoid-collections-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${accent.badge} inline-block mb-2`}>
            Personal Library
          </span>
          <h2 className="text-3xl font-black text-white font-sans">
            Your Anime Vault
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Persisted securely in Local Storage. No login or sign-up needed.
          </p>
        </div>

        {/* Data Management Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportData}
            className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-medium border border-white/10 flex items-center gap-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" /> Export JSON
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        <button
          onClick={() => setActiveSubTab('favorites')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
            activeSubTab === 'favorites'
              ? `${accent.activeTab} border`
              : 'bg-zinc-900/60 text-zinc-400 hover:text-white border-white/5'
          }`}
        >
          <Heart className="w-4 h-4 text-rose-500 fill-rose-500" /> Favorites ({favAnime.length})
        </button>

        <button
          onClick={() => setActiveSubTab('watchLater')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
            activeSubTab === 'watchLater'
              ? `${accent.activeTab} border`
              : 'bg-zinc-900/60 text-zinc-400 hover:text-white border-white/5'
          }`}
        >
          <Bookmark className="w-4 h-4 text-amber-400 fill-amber-400" /> Watch Later ({watchLaterAnime.length})
        </button>

        <button
          onClick={() => setActiveSubTab('history')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
            activeSubTab === 'history'
              ? `${accent.activeTab} border`
              : 'bg-zinc-900/60 text-zinc-400 hover:text-white border-white/5'
          }`}
        >
          <Clock className="w-4 h-4 text-cyan-400" /> Recently Viewed ({historyAnime.length})
        </button>

        <button
          onClick={() => setActiveSubTab('watchlists')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
            activeSubTab === 'watchlists'
              ? `${accent.activeTab} border`
              : 'bg-zinc-900/60 text-zinc-400 hover:text-white border-white/5'
          }`}
        >
          <FolderPlus className="w-4 h-4 text-purple-400" /> Custom Lists ({customWatchlists.length})
        </button>
      </div>

      {/* View Content */}
      {activeSubTab === 'favorites' && (
        <div>
          {favAnime.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-zinc-900/40 border border-white/5 space-y-3">
              <Heart className="w-12 h-12 text-zinc-600 mx-auto animate-pulse" />
              <h3 className="text-lg font-bold text-white">Your liked anime will appear here</h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                Click the heart ❤️ icon on any anime card or banner to save it to your liked anime list.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {favAnime.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'watchLater' && (
        <div>
          {watchLaterAnime.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-zinc-900/40 border border-white/5 space-y-3">
              <Bookmark className="w-12 h-12 text-zinc-600 mx-auto animate-pulse" />
              <h3 className="text-lg font-bold text-white">Your saved anime will appear here</h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                Bookmark 🔖 anime titles you plan to watch later to build your personal streaming library.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {watchLaterAnime.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'history' && (
        <div>
          {historyAnime.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-zinc-900/40 border border-white/5 space-y-3">
              <Clock className="w-12 h-12 text-zinc-600 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Watch History</h3>
              <p className="text-xs text-zinc-400">Explore anime titles to build your viewing history.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {historyAnime.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'watchlists' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Your Custom Watchlists</h3>
            <button
              onClick={() => setIsCreatingList(!isCreatingList)}
              className={`px-4 py-2 rounded-xl ${accent.bg} ${accent.bgHover} text-white text-xs font-bold flex items-center gap-2`}
            >
              <Plus className="w-4 h-4" /> Create New Watchlist
            </button>
          </div>

          {/* New Watchlist Form */}
          {isCreatingList && (
            <form onSubmit={handleCreateList} className="p-5 rounded-2xl bg-zinc-900 border border-purple-500/30 space-y-4">
              <h4 className="text-xs font-bold uppercase text-purple-300">Create Watchlist</h4>
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="Watchlist Title (e.g., Cyberpunk & Sci-Fi Thrillers)"
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 text-white text-xs border border-white/10"
                required
              />
              <textarea
                value={newListDesc}
                onChange={(e) => setNewListDesc(e.target.value)}
                placeholder="Description or vibe notes..."
                className="w-full px-4 py-2 rounded-xl bg-zinc-950 text-white text-xs border border-white/10 h-20"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingList(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-400 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 rounded-xl ${accent.bg} text-white text-xs font-bold`}
                >
                  Save Watchlist
                </button>
              </div>
            </form>
          )}

          {/* Watchlists Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customWatchlists.map((w) => {
              const listAnime = allAnime.filter((a) => w.animeIds.includes(a.id));
              return (
                <div key={w.id} className="p-5 rounded-2xl bg-zinc-900/80 border border-white/10 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="text-base font-bold text-white">{w.name}</h4>
                      <p className="text-xs text-zinc-400 mt-0.5">{w.description}</p>
                      <span className="text-[10px] text-zinc-500 font-mono mt-1 block">
                        Created {new Date(w.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <button
                      onClick={() => deleteWatchlist(w.id)}
                      className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-rose-400 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* List Anime Posters */}
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {listAnime.map((a) => (
                      <div key={a.id} className="w-20 aspect-[2/3] rounded-lg overflow-hidden border border-white/10 flex-shrink-0 bg-black">
                        <img src={a.poster} alt={a.title} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
