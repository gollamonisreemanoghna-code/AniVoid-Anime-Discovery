import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Search, 
  RotateCcw, 
  AlertTriangle, 
  Database, 
  ChevronDown, 
  Sparkles, 
  Loader2,
  RefreshCw,
  Film
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';
import { animeApi, deduplicateAnime } from '../services/animeApi';
import { Anime } from '../types';
import { AnimeCard } from './AnimeCard';
import { SkeletonCard } from './SkeletonCard';
import { SearchAndFilters } from './SearchAndFilters';

export const CatalogView: React.FC = () => {
  const { filters, resetFilters, themeSettings } = useStore();
  const accent = getAccentClasses(themeSettings.accent);

  const [catalogItems, setCatalogItems] = useState<Anime[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingProgress, setLoadingProgress] = useState<number>(15);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [errorState, setErrorState] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isUsingCached, setIsUsingCached] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [hasMorePages, setHasMorePages] = useState<boolean>(true);

  // Cache lookup key builder
  const getCacheKey = useCallback(() => {
    return `cat_${filters.searchQuery}_${filters.selectedGenre}_${filters.selectedType}_${filters.selectedStatus}_${filters.minRatingBucket}_${filters.selectedStudio}_${filters.minYear}_${filters.maxYear}`;
  }, [filters]);

  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const startProgressAnimation = () => {
    setLoadingProgress(20);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    progressIntervalRef.current = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 90) {
          if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
          return 90;
        }
        return prev + Math.floor(Math.random() * 15) + 5;
      });
    }, 200);
  };

  const stopProgressAnimation = () => {
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    setLoadingProgress(100);
  };

  // Main catalog fetcher with try / catch / finally & timeout
  const fetchCatalogData = useCallback(async (isRetry = false, forceMockFallback = false) => {
    setLoading(true);
    setErrorState(false);
    setErrorMessage('');
    setIsUsingCached(false);
    startProgressAnimation();

    const queryTrimmed = (filters.searchQuery || '').trim();

    try {
      if (forceMockFallback) {
        // User explicitly clicked "View Cached Anime"
        const mockAll = animeApi.getAllMockAnime();
        setCatalogItems(mockAll);
        setIsUsingCached(true);
        setPage(1);
        setHasMorePages(false);
        stopProgressAnimation();
        return;
      }

      // Check if we have instant local/memory matches first
      let apiData: Anime[] = [];

      if (queryTrimmed.length > 0) {
        const searchRes = await animeApi.searchAnime(
          queryTrimmed,
          filters.selectedGenre,
          filters.selectedType,
          1
        );
        apiData = searchRes || [];
      } else {
        // Load trending catalog
        const trendingRes = await animeApi.getTrendingAnime(1);
        apiData = trendingRes || [];
      }

      // Combine with all loaded registry items for fast offline fallback
      const localMatches = animeApi.getAllLoadedAnime();
      let combined = deduplicateAnime([...apiData, ...localMatches]);

      // Apply client-side filters
      if (queryTrimmed.length > 0) {
        const q = queryTrimmed.toLowerCase();
        combined = combined.filter((a) =>
          a.title.toLowerCase().includes(q) ||
          a.englishTitle?.toLowerCase().includes(q) ||
          a.japaneseTitle?.toLowerCase().includes(q) ||
          a.studio?.toLowerCase().includes(q) ||
          a.genres.some(g => g.toLowerCase().includes(q))
        );
      }

      if (filters.selectedGenre && filters.selectedGenre !== 'All') {
        combined = combined.filter((a) =>
          a.genres.some((g) => g.toLowerCase() === filters.selectedGenre.toLowerCase())
        );
      }

      if (filters.selectedType && filters.selectedType !== 'All') {
        combined = combined.filter((a) => a.type === filters.selectedType);
      }

      if (filters.selectedStatus && filters.selectedStatus !== 'All') {
        combined = combined.filter((a) => a.status === filters.selectedStatus);
      }

      if (filters.minRatingBucket && filters.minRatingBucket !== 'All') {
        const minRating = parseFloat(filters.minRatingBucket.replace('+', ''));
        combined = combined.filter((a) => a.rating >= minRating);
      }

      if (filters.selectedStudio && filters.selectedStudio !== 'All') {
        combined = combined.filter((a) => a.studio === filters.selectedStudio);
      }

      if (filters.minYear) {
        combined = combined.filter((a) => a.releaseYear >= filters.minYear!);
      }
      if (filters.maxYear) {
        combined = combined.filter((a) => a.releaseYear <= filters.maxYear!);
      }

      // Apply sorting
      if (filters.sortBy === 'score') {
        combined.sort((a, b) => b.rating - a.rating);
      } else if (filters.sortBy === 'popularity') {
        combined.sort((a, b) => a.rank - b.rank);
      } else if (filters.sortBy === 'year') {
        combined.sort((a, b) => b.releaseYear - a.releaseYear);
      } else if (filters.sortBy === 'title') {
        combined.sort((a, b) => a.title.localeCompare(b.title));
      }

      if (combined.length === 0 && apiData.length === 0) {
        // If API failed and local matches found nothing
        setErrorState(true);
        setErrorMessage('Unable to load anime catalog from live server.');
      } else {
        setCatalogItems(combined);
        setPage(1);
        setHasMorePages(combined.length >= 10);
      }
    } catch (err: any) {
      console.error('Error fetching catalog data:', err);
      setErrorState(true);
      setErrorMessage(err?.message || 'Network error while reaching Jikan API.');
      
      // Fallback to offline mock items automatically if empty
      const mockFallback = animeApi.getAllMockAnime();
      if (mockFallback.length > 0) {
        setCatalogItems(mockFallback);
        setIsUsingCached(true);
      }
    } finally {
      stopProgressAnimation();
      setLoading(false);
    }
  }, [filters]);

  // Trigger catalog fetch when filters change (with debounce)
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchCatalogData();
    }, 250);

    return () => clearTimeout(handler);
  }, [fetchCatalogData]);

  // Load More handler for additional pagination pages
  const handleLoadMore = async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;

    try {
      const queryTrimmed = (filters.searchQuery || '').trim();
      let newItems: Anime[] = [];

      if (queryTrimmed.length > 0) {
        newItems = await animeApi.searchAnime(
          queryTrimmed,
          filters.selectedGenre,
          filters.selectedType,
          nextPage
        );
      } else {
        newItems = await animeApi.getTrendingAnime(nextPage);
      }

      if (newItems && newItems.length > 0) {
        setCatalogItems((prev) => deduplicateAnime([...prev, ...newItems]));
        setPage(nextPage);
      } else {
        setHasMorePages(false);
      }
    } catch (err) {
      console.warn('Error fetching additional catalog page:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Catalog Title Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${accent.badge} inline-flex items-center gap-1.5`}>
            <Sparkles className="w-3.5 h-3.5" /> Jikan API Powered Catalog
          </span>
          {isUsingCached && (
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
              <Database className="w-3.5 h-3.5" /> Offline Cache Mode
            </span>
          )}
        </div>
        <h2 className="text-3xl font-black text-white font-sans tracking-tight">
          AniVoid Master Anime Catalog
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
          Search, filter, and discover over thousands of anime titles with real-time score statistics, genres, release years, and HD trailer streams.
        </p>
      </div>

      {/* Advanced Filter Component */}
      <SearchAndFilters />

      {/* LOADING STATE WITH PROGRESS BAR AND SKELETON CARDS */}
      {loading ? (
        <div className="space-y-6">
          {/* Smooth Loading Indicator Header */}
          <div className="p-6 rounded-3xl bg-zinc-950/80 border border-white/10 shadow-xl space-y-3 backdrop-blur-xl">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-300">
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                Fetching AniVoid Catalog from Jikan API...
              </span>
              <span className="font-mono text-violet-400">{loadingProgress}%</span>
            </div>

            {/* Smooth Animated Progress Bar */}
            <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden border border-white/5">
              <div 
                className="h-full bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-400 transition-all duration-300 ease-out rounded-full shadow-[0_0_12px_rgba(139,92,246,0.6)]"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>

            <p className="text-[11px] text-zinc-500">
              Filtering titles, ratings, and studios for fast response time...
            </p>
          </div>

          {/* Skeleton Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {Array.from({ length: 10 }).map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        </div>
      ) : errorState && catalogItems.length === 0 ? (
        /* ERROR STATE CARD WITH RETRY & VIEW CACHED ANIME BUTTONS */
        <div className="p-8 sm:p-12 rounded-3xl bg-zinc-950/90 border border-rose-500/20 text-center space-y-5 max-w-xl mx-auto shadow-2xl backdrop-blur-2xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
            <AlertTriangle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl sm:text-2xl font-black text-white">
              Unable to load anime catalog
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              {errorMessage || 'The Jikan API rate limit or network request timed out. You can retry the fetch or instantly load cached anime titles.'}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => fetchCatalogData(true, false)}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-violet-600/30 active:scale-95"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Connection
            </button>

            <button
              onClick={() => fetchCatalogData(false, true)}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-cyan-300 font-extrabold text-xs border border-cyan-500/30 flex items-center justify-center gap-2 transition-all shadow-xl active:scale-95"
            >
              <Database className="w-4 h-4 text-cyan-400" />
              View Cached Anime
            </button>
          </div>
        </div>
      ) : catalogItems.length > 0 ? (
        /* CATALOG CARDS GRID */
        <div className="space-y-8">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-mono">
            <span>
              Showing <strong className="text-white font-bold">{catalogItems.length}</strong> matching titles
            </span>
            {filters.searchQuery && (
              <span>
                Search results for: <strong className="text-violet-300">"{filters.searchQuery}"</strong>
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {catalogItems.map((anime) => (
              <AnimeCard key={anime.id} anime={anime} />
            ))}
          </div>

          {/* Load More Button */}
          {hasMorePages && !isUsingCached && (
            <div className="flex flex-col items-center justify-center pt-6 space-y-3">
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="px-8 py-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs sm:text-sm border border-white/10 hover:border-violet-500/50 shadow-2xl transition-all flex items-center gap-2 group active:scale-95 disabled:opacity-50"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                    <span>Fetching Page {page + 1} from Jikan...</span>
                  </>
                ) : (
                  <>
                    <span>Load More Catalog Titles</span>
                    <ChevronDown className="w-4 h-4 text-violet-400 group-hover:translate-y-0.5 transition-transform" />
                  </>
                )}
              </button>
              <span className="text-[11px] text-zinc-500 font-mono">
                Loaded {catalogItems.length} titles (Page {page})
              </span>
            </div>
          )}
        </div>
      ) : (
        /* NO RESULTS MATCHING FILTERS */
        <div className="p-8 sm:p-12 rounded-3xl bg-zinc-950/80 border border-white/10 text-center space-y-4 max-w-xl mx-auto backdrop-blur-xl">
          <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center mx-auto text-violet-400">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-white">No Anime Found</h3>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            We couldn't find any anime matching <span className="text-violet-300 font-mono font-bold">"{filters.searchQuery}"</span> with the active filters.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block w-full mb-1">
              Popular Queries:
            </span>
            {['PLUTO', 'Attack on Titan', 'Demon Slayer', 'Jujutsu Kaisen', 'Solo Leveling'].map((title) => (
              <button
                key={title}
                onClick={() => useStore.getState().setFilters({ searchQuery: title })}
                className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 text-xs font-medium transition-all"
              >
                {title}
              </button>
            ))}
          </div>

          <div className="pt-4 flex items-center justify-center gap-3">
            <button
              onClick={() => resetFilters()}
              className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-lg shadow-violet-600/30"
            >
              Reset All Filters
            </button>
            <button
              onClick={() => fetchCatalogData(true, false)}
              className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-bold border border-white/10 transition-all flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Refresh Catalog
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
