import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  SlidersHorizontal, 
  RotateCcw, 
  X, 
  ChevronDown, 
  ChevronUp, 
  Calendar, 
  Film, 
  History,
  Sparkles,
  Loader2,
  Tv,
  Star
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';
import { animeApi } from '../services/animeApi';
import { Anime } from '../types';

export const GENRES_LIST = [
  'All', 'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 
  'Romance', 'Horror', 'Sci-Fi', 'Sports', 'Psychological', 
  'Supernatural', 'Slice of Life', 'Mystery', 'Mecha'
];

export const STATUS_OPTIONS = [
  'All', 'Currently Airing', 'Finished Airing', 'Upcoming'
];

export const TYPE_OPTIONS = [
  'All', 'TV', 'Movie', 'OVA', 'Special'
];

export const RATING_BUCKETS = [
  'All', '9+', '8+', '7+'
];

export const EPISODE_LENGTH_OPTIONS = [
  'All', 'Short (1-12)', 'Medium (13-50)', 'Long (50+)'
];

export const SORT_OPTIONS = [
  { label: 'Popularity', value: 'popularity' },
  { label: 'Rating (Score)', value: 'score' },
  { label: 'Recently Updated', value: 'recently_updated' },
  { label: 'Number of Episodes', value: 'episodes' },
  { label: 'Release Year', value: 'year' },
  { label: 'Alphabetical', value: 'title' },
];

const RECENT_SEARCHES_KEY = 'anivoid_recent_searches_v2';

export const SearchAndFilters: React.FC = () => {
  const { filters, setFilters, resetFilters, themeSettings, setSelectedAnime } = useStore();
  const accent = getAccentClasses(themeSettings.accent);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [searchInput, setSearchInput] = useState(filters.searchQuery);

  // Autocomplete & Recent Searches state
  const [suggestions, setSuggestions] = useState<Anime[]>([]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
      return saved ? JSON.parse(saved) : ['PLUTO', 'Demon Slayer', 'Attack on Titan', 'Jujutsu Kaisen'];
    } catch {
      return ['PLUTO', 'Demon Slayer', 'Attack on Titan'];
    }
  });

  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Save recent search helper
  const addRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecentSearches(prev => {
      const updated = [trimmed, ...prev.filter(t => t.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      } catch (e) {
        // storage fallback
      }
      return updated;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  };

  // Debounce search query & suggestions
  useEffect(() => {
    const handler = setTimeout(async () => {
      if (searchInput !== filters.searchQuery) {
        setFilters({ searchQuery: searchInput });
        if (searchInput.trim().length > 1) {
          addRecentSearch(searchInput);
        }
      }

      // Fetch autocomplete suggestions
      if (searchInput.trim().length >= 2) {
        setIsSuggesting(true);
        try {
          const sug = await animeApi.getSearchSuggestions(searchInput);
          setSuggestions(sug);
          setShowDropdown(true);
        } catch {
          setSuggestions([]);
        } finally {
          setIsSuggesting(false);
        }
      } else {
        setSuggestions([]);
        setShowDropdown(false);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [searchInput]);

  // Sync state if filters reset externally
  useEffect(() => {
    setSearchInput(filters.searchQuery);
  }, [filters.searchQuery]);

  // Count active filters (excluding defaults)
  const activeFiltersCount = [
    filters.searchQuery !== '',
    filters.selectedGenre !== 'All',
    filters.selectedType !== 'All',
    filters.selectedStatus !== 'All',
    filters.minRatingBucket !== 'All' && filters.minRatingBucket !== undefined,
    filters.episodeLength !== 'All' && filters.episodeLength !== undefined,
    filters.minYear !== 1990 || filters.maxYear !== 2026,
    filters.selectedStudio !== 'All' && filters.selectedStudio !== undefined,
  ].filter(Boolean).length;

  return (
    <div className="rounded-3xl bg-zinc-950/80 border border-white/10 p-5 sm:p-7 space-y-5 shadow-2xl backdrop-blur-xl mb-8 relative overflow-visible">
      {/* Background glow */}
      <div className="absolute -top-20 -right-20 w-72 h-72 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar: Search + Toggle Advanced + Clear All */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        {/* Search Input Container */}
        <div className="relative flex-1 w-full" ref={searchContainerRef}>
          <Search className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400 z-10" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onFocus={() => {
              if (searchInput.trim().length >= 2 && suggestions.length > 0) {
                setShowDropdown(true);
              }
            }}
            placeholder="Search all anime (PLUTO, AOT, Demon Slayer, Jujutsu Kaisen...)"
            className="w-full pl-11 pr-10 py-3 rounded-2xl bg-zinc-900/90 text-white text-xs sm:text-sm border border-white/10 focus:outline-none focus:border-violet-500/50 shadow-inner transition-all placeholder:text-zinc-500"
          />
          {isSuggesting && (
            <Loader2 className="absolute right-9 top-3.5 w-4 h-4 text-violet-400 animate-spin z-10" />
          )}
          {searchInput && (
            <button
              onClick={() => {
                setSearchInput('');
                setFilters({ searchQuery: '' });
                setShowDropdown(false);
              }}
              className="absolute right-3 top-3.5 p-0.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-white z-10"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Autocomplete Suggestions Dropdown */}
          {showDropdown && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 z-50 rounded-2xl bg-zinc-950 border border-white/15 p-2 shadow-2xl backdrop-blur-2xl animate-fadeIn overflow-hidden max-h-80 overflow-y-auto">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center justify-between border-b border-white/5">
                <span>Search Suggestions</span>
                <Sparkles className="w-3 h-3 text-cyan-400" />
              </div>
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedAnime(item);
                    setSearchInput(item.title);
                    setFilters({ searchQuery: item.title });
                    setShowDropdown(false);
                    addRecentSearch(item.title);
                  }}
                  className="w-full p-2.5 rounded-xl hover:bg-zinc-900 transition-colors flex items-center gap-3 text-left group"
                >
                  <img src={item.poster} alt={item.title} className="w-8 h-11 object-cover rounded-md bg-black shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-white group-hover:text-violet-300 transition-colors line-clamp-1">
                      {item.title}
                    </h4>
                    <p className="text-[10px] text-zinc-400 flex items-center gap-2 mt-0.5">
                      <span className="text-amber-400 flex items-center gap-0.5 font-bold">
                        <Star className="w-2.5 h-2.5 fill-amber-400" /> {item.rating.toFixed(1)}
                      </span>
                      <span>•</span>
                      <span>{item.type}</span>
                      <span>•</span>
                      <span>{item.releaseYear}</span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Filter Controls Action Group */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Toggle Advanced */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`flex-1 sm:flex-initial px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
              showAdvanced || activeFiltersCount > 0
                ? `${accent.bg} text-white border-violet-500/50 shadow-[0_0_20px_rgba(139,92,246,0.3)]`
                : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border-white/10'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-white text-black font-extrabold text-[10px] flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
            {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {/* Clear All Button */}
          {activeFiltersCount > 0 && (
            <button
              onClick={() => {
                setSearchInput('');
                resetFilters();
              }}
              className="px-4 py-3 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-bold flex items-center justify-center gap-1.5 border border-rose-500/30 transition-all shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear All
            </button>
          )}
        </div>
      </div>

      {/* Recent Searches Row */}
      {recentSearches.length > 0 && !searchInput && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1">
            <History className="w-3 h-3" /> Recent Searches:
          </span>
          {recentSearches.map((term) => (
            <button
              key={term}
              onClick={() => {
                setSearchInput(term);
                setFilters({ searchQuery: term });
              }}
              className="px-2.5 py-1 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 text-[11px] transition-all"
            >
              {term}
            </button>
          ))}
          <button
            onClick={clearRecentSearches}
            className="text-[10px] text-zinc-500 hover:text-rose-400 underline ml-1"
          >
            Clear
          </button>
        </div>
      )}

      {/* Main Filter Dropdowns Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {/* 1. Genre Select */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
            Genre
          </label>
          <select
            value={filters.selectedGenre}
            onChange={(e) => setFilters({ selectedGenre: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 text-white text-xs border border-white/10 focus:outline-none focus:border-violet-500/50 cursor-pointer"
          >
            {GENRES_LIST.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        {/* 2. Status Select */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
            Status
          </label>
          <select
            value={filters.selectedStatus}
            onChange={(e) => setFilters({ selectedStatus: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 text-white text-xs border border-white/10 focus:outline-none focus:border-violet-500/50 cursor-pointer"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* 3. Type / Format */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
            Type
          </label>
          <select
            value={filters.selectedType}
            onChange={(e) => setFilters({ selectedType: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 text-white text-xs border border-white/10 focus:outline-none focus:border-violet-500/50 cursor-pointer"
          >
            {TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* 4. Rating Bucket */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
            Rating
          </label>
          <select
            value={filters.minRatingBucket || 'All'}
            onChange={(e) => setFilters({ minRatingBucket: e.target.value as any })}
            className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 text-white text-xs border border-white/10 focus:outline-none focus:border-violet-500/50 cursor-pointer"
          >
            {RATING_BUCKETS.map((r) => (
              <option key={r} value={r}>{r === 'All' ? 'All Ratings' : `${r} Minimum`}</option>
            ))}
          </select>
        </div>

        {/* 5. Episode Length */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
            Episodes
          </label>
          <select
            value={filters.episodeLength || 'All'}
            onChange={(e) => setFilters({ episodeLength: e.target.value as any })}
            className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 text-white text-xs border border-white/10 focus:outline-none focus:border-violet-500/50 cursor-pointer"
          >
            {EPISODE_LENGTH_OPTIONS.map((ep) => (
              <option key={ep} value={ep}>{ep}</option>
            ))}
          </select>
        </div>

        {/* 6. Sort By */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
            Sort By
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) => setFilters({ sortBy: e.target.value as any })}
            className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 text-white text-xs border border-white/10 focus:outline-none focus:border-violet-500/50 cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Advanced Filter Collapsible Area */}
      {showAdvanced && (
        <div className="pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
          {/* Release Year Selection */}
          <div className="bg-zinc-900/80 p-4 rounded-2xl border border-white/5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300 font-bold flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-cyan-400" /> Release Year Filter
              </span>
              <span className="font-mono text-cyan-400 font-bold">
                {filters.minYear || 1990} — {filters.maxYear || 2026}
              </span>
            </div>

            {/* Quick Year Shortcuts */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Latest (2025-2026)', min: 2025, max: 2026 },
                { label: 'Recent (2020-2024)', min: 2020, max: 2024 },
                { label: '2010s Classics', min: 2010, max: 2019 },
                { label: 'Retro (Pre-2010)', min: 1980, max: 2009 },
              ].map((range) => (
                <button
                  key={range.label}
                  onClick={() => setFilters({ minYear: range.min, maxYear: range.max })}
                  className="px-2.5 py-1 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-[10px] text-zinc-300 border border-white/5"
                >
                  {range.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1980"
                max="2026"
                value={filters.minYear || 1990}
                onChange={(e) => setFilters({ minYear: parseInt(e.target.value) || 1990 })}
                className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 text-white text-xs border border-white/10"
              />
              <span className="text-zinc-500 font-mono">to</span>
              <input
                type="number"
                min="1980"
                max="2026"
                value={filters.maxYear || 2026}
                onChange={(e) => setFilters({ maxYear: parseInt(e.target.value) || 2026 })}
                className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 text-white text-xs border border-white/10"
              />
            </div>
          </div>

          {/* Custom Studio Selection */}
          <div className="bg-zinc-900/80 p-4 rounded-2xl border border-white/5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300 font-bold flex items-center gap-1.5">
                <Film className="w-4 h-4 text-violet-400" /> Studio Filter
              </span>
              <span className="font-mono text-violet-400 font-bold">
                {filters.selectedStudio || 'All Studios'}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['All', 'MAPPA', 'ufotable', 'Studio Ghibli', 'Wit Studio', 'Bones', 'Madhouse', 'CloverWorks'].map((s) => (
                <button
                  key={s}
                  onClick={() => setFilters({ selectedStudio: s })}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all ${
                    (filters.selectedStudio || 'All') === s
                      ? 'bg-violet-600 text-white font-bold'
                      : 'bg-zinc-950 hover:bg-zinc-800 text-zinc-300 border border-white/5'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Active Filter Chips Row */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
          <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Active Filters:</span>
          
          {filters.selectedGenre !== 'All' && (
            <span className="px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/40 text-xs font-medium flex items-center gap-1.5">
              Genre: {filters.selectedGenre}
              <button onClick={() => setFilters({ selectedGenre: 'All' })} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.selectedStatus !== 'All' && (
            <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-medium flex items-center gap-1.5">
              Status: {filters.selectedStatus}
              <button onClick={() => setFilters({ selectedStatus: 'All' })} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.selectedType !== 'All' && (
            <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-medium flex items-center gap-1.5">
              Type: {filters.selectedType}
              <button onClick={() => setFilters({ selectedType: 'All' })} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.minRatingBucket && filters.minRatingBucket !== 'All' && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-medium flex items-center gap-1.5">
              Rating: {filters.minRatingBucket}
              <button onClick={() => setFilters({ minRatingBucket: 'All' })} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.episodeLength && filters.episodeLength !== 'All' && (
            <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-medium flex items-center gap-1.5">
              Length: {filters.episodeLength}
              <button onClick={() => setFilters({ episodeLength: 'All' })} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.selectedStudio && filters.selectedStudio !== 'All' && (
            <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-medium flex items-center gap-1.5">
              Studio: {filters.selectedStudio}
              <button onClick={() => setFilters({ selectedStudio: 'All' })} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
