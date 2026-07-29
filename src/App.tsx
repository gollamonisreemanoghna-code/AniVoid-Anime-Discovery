import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { HeroBanner } from './components/HeroBanner';
import { AnimeSlider } from './components/AnimeSlider';
import { AnimeCard } from './components/AnimeCard';
import { CharacterCard } from './components/CharacterCard';
import { GenreExplorer } from './components/GenreExplorer';
import { CatalogView } from './components/CatalogView';
import { SearchAndFilters } from './components/SearchAndFilters';
import { FavoritesView } from './components/FavoritesView';
import { WatchlistView } from './components/WatchlistView';
import { UserProfileView } from './components/UserProfileView';
import { RecentlyViewedSection } from './components/RecentlyViewedSection';
import { WallpaperGallery } from './components/WallpaperGallery';
import { MusicExplorer } from './components/MusicExplorer';
import { CharacterComparison } from './components/CharacterComparison';
import { SmartBingePlanner } from './components/SmartBingePlanner';

import { AnimeDetailModal } from './components/AnimeDetailModal';
import { CharacterModal } from './components/CharacterModal';
import { TrailerModal } from './components/TrailerModal';
import { AiAssistantModal } from './components/AiAssistantModal';
import { SurpriseMeModal } from './components/SurpriseMeModal';
import { SettingsModal } from './components/SettingsModal';
import { AchievementsModal } from './components/AchievementsModal';
import { SkeletonCard, SkeletonHero } from './components/SkeletonCard';
import { ParticleCanvas } from './components/ParticleCanvas';
import { ScrollProgress } from './components/ScrollProgress';
import { CustomCursor } from './components/CustomCursor';
import { ToastContainer } from './components/ToastContainer';
import { EasterEggListener } from './components/EasterEggListener';
import { Footer } from './components/Footer';

import { useStore } from './store/useStore';
import { animeApi, deduplicateAnime } from './services/animeApi';
import { Anime, Character } from './types';
import { getAccentClasses } from './utils/themeUtils';
import { 
  Sparkles, 
  Flame, 
  Star, 
  Film, 
  Users, 
  Bot, 
  Shuffle, 
  TrendingUp, 
  Tv, 
  Clock, 
  Trophy,
  ArrowRight,
  Radio,
  Swords,
  Image as ImageIcon,
  Loader2,
  ChevronDown,
  Search,
  RotateCcw
} from 'lucide-react';

export default function App() {
  const { 
    activeTab, 
    setActiveTab, 
    filters, 
    setFilters,
    resetFilters,
    themeSettings, 
    setIsAiOpen, 
    setIsRandomOpen,
    selectedAnime
  } = useStore();

  const [trendingList, setTrendingList] = useState<Anime[]>([]);
  const [popularList, setPopularList] = useState<Anime[]>([]);
  const [topRatedList, setTopRatedList] = useState<Anime[]>([]);
  const [moviesList, setMoviesList] = useState<Anime[]>([]);
  const [charactersList, setCharactersList] = useState<Character[]>([]);
  const [filteredResults, setFilteredResults] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination states for Jikan API pages
  const [trendingPage, setTrendingPage] = useState(1);
  const [popularPage, setPopularPage] = useState(1);
  const [topRatedPage, setTopRatedPage] = useState(1);
  const [moviesPage, setMoviesPage] = useState(1);
  const [searchPage, setSearchPage] = useState(1);

  // Loading indicators for loading more pages
  const [loadingMoreTrending, setLoadingMoreTrending] = useState(false);
  const [loadingMorePopular, setLoadingMorePopular] = useState(false);
  const [loadingMoreTopRated, setLoadingMoreTopRated] = useState(false);
  const [loadingMoreMovies, setLoadingMoreMovies] = useState(false);
  const [loadingMoreSearch, setLoadingMoreSearch] = useState(false);

  const accent = getAccentClasses(themeSettings.accent);

  // Keyboard Shortcuts: Number keys 1-8 for quick tab switching
  useEffect(() => {
    const handleNumberKey = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

      const tabMap: Record<string, any> = {
        '1': 'home',
        '2': 'trending',
        '3': 'watchlist',
        '4': 'genres',
        '5': 'wallpapers',
        '6': 'music',
        '7': 'rivalry',
        '8': 'favorites',
      };

      if (tabMap[e.key]) {
        setActiveTab(tabMap[e.key]);
      }
    };

    window.addEventListener('keydown', handleNumberKey);
    return () => window.removeEventListener('keydown', handleNumberKey);
  }, [setActiveTab]);

  // Dynamic Document Title SEO & UX
  useEffect(() => {
    if (selectedAnime) {
      document.title = `${selectedAnime.title} | AniVoid`;
    } else {
      const tabTitles: Record<string, string> = {
        home: 'AniVoid — Next-Gen Anime Portal & AI Assistant',
        trending: 'Anime Catalog & Search | AniVoid',
        popular: 'Most Popular Anime | AniVoid',
        watchlist: 'My Queue & Watchlist | AniVoid',
        genres: 'Genre Explorer | AniVoid',
        wallpapers: 'HD Anime Wallpapers | AniVoid',
        music: 'Anime OST & Music Player | AniVoid',
        rivalry: 'Character Vault & Battle Arena | AniVoid',
        favorites: 'My Saved Favorites | AniVoid',
        characters: 'Character Profiles Archive | AniVoid',
        movies: 'Anime Movies | AniVoid',
        new_releases: 'Current Season Anime | AniVoid',
      };
      document.title = tabTitles[activeTab] || 'AniVoid — Next-Gen Anime Portal';
    }
  }, [activeTab, selectedAnime]);

  // Load initial data (Page 1)
  useEffect(() => {
    async function loadInitialData() {
      setLoading(true);
      try {
        const [trending, top, popular, movies] = await Promise.all([
          animeApi.getTrendingAnime(1),
          animeApi.getTopRatedAnime(1),
          animeApi.getPopularAnime(1),
          animeApi.getAnimeMovies(1),
        ]);

        setTrendingList(trending.length ? trending : animeApi.getAllMockAnime().filter(a => a.trending));
        setTopRatedList(top.length ? top : animeApi.getAllMockAnime().filter(a => a.isTopRated));
        setPopularList(popular.length ? popular : animeApi.getAllMockAnime().filter(a => a.popular));
        setMoviesList(movies.length ? movies : animeApi.getAllMockAnime().filter(a => a.isMovie));
        setCharactersList(animeApi.getAllMockCharacters());
      } catch (err) {
        console.warn('Initial fetch error, fallback to mock data:', err);
        const mock = animeApi.getAllMockAnime();
        setTrendingList(mock.filter(a => a.trending));
        setTopRatedList(mock.filter(a => a.isTopRated));
        setPopularList(mock.filter(a => a.popular));
        setMoviesList(mock.filter(a => a.isMovie));
        setCharactersList(animeApi.getAllMockCharacters());
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, []);

  // Pagination handlers
  const loadMoreTrending = async () => {
    if (loadingMoreTrending) return;
    setLoadingMoreTrending(true);
    const nextPage = trendingPage + 1;
    try {
      const newItems = await animeApi.getTrendingAnime(nextPage);
      if (newItems.length > 0) {
        setTrendingList((prev) => deduplicateAnime([...prev, ...newItems]));
        setTrendingPage(nextPage);
      }
    } catch (err) {
      console.warn('Error loading more trending:', err);
    } finally {
      setLoadingMoreTrending(false);
    }
  };

  const loadMorePopular = async () => {
    if (loadingMorePopular) return;
    setLoadingMorePopular(true);
    const nextPage = popularPage + 1;
    try {
      const newItems = await animeApi.getPopularAnime(nextPage);
      if (newItems.length > 0) {
        setPopularList((prev) => deduplicateAnime([...prev, ...newItems]));
        setPopularPage(nextPage);
      }
    } catch (err) {
      console.warn('Error loading more popular:', err);
    } finally {
      setLoadingMorePopular(false);
    }
  };

  const loadMoreTopRated = async () => {
    if (loadingMoreTopRated) return;
    setLoadingMoreTopRated(true);
    const nextPage = topRatedPage + 1;
    try {
      const newItems = await animeApi.getTopRatedAnime(nextPage);
      if (newItems.length > 0) {
        setTopRatedList((prev) => deduplicateAnime([...prev, ...newItems]));
        setTopRatedPage(nextPage);
      }
    } catch (err) {
      console.warn('Error loading more top rated:', err);
    } finally {
      setLoadingMoreTopRated(false);
    }
  };

  const loadMoreMovies = async () => {
    if (loadingMoreMovies) return;
    setLoadingMoreMovies(true);
    const nextPage = moviesPage + 1;
    try {
      const newItems = await animeApi.getAnimeMovies(nextPage);
      if (newItems.length > 0) {
        setMoviesList((prev) => deduplicateAnime([...prev, ...newItems]));
        setMoviesPage(nextPage);
      }
    } catch (err) {
      console.warn('Error loading more movies:', err);
    } finally {
      setLoadingMoreMovies(false);
    }
  };

  // Live Jikan Search or local filter logic
  useEffect(() => {
    let isCancelled = false;

    async function filterData() {
      // If query exists, search live from Jikan API first to get rich results
      let apiResults: Anime[] = [];
      const queryTrimmed = (filters.searchQuery || '').trim();

      if (queryTrimmed.length > 0) {
        setLoadingMoreSearch(true);
        try {
          const searchRes = await animeApi.searchAnime(
            queryTrimmed,
            filters.selectedGenre,
            filters.selectedType,
            1
          );
          if (!isCancelled) {
            apiResults = searchRes;
            setSearchPage(1);
          }
        } catch (e) {
          console.warn('Jikan search error:', e);
        } finally {
          if (!isCancelled) setLoadingMoreSearch(false);
        }
      }

      if (isCancelled) return;

      let results: Anime[] = [];

      if (queryTrimmed.length > 0) {
        const q = queryTrimmed.toLowerCase();
        // Combine apiResults with matching local loaded items
        const localMatches = [...trendingList, ...popularList, ...topRatedList, ...moviesList].filter(a =>
          a.title.toLowerCase().includes(q) ||
          a.englishTitle?.toLowerCase().includes(q) ||
          a.japaneseTitle?.toLowerCase().includes(q) ||
          a.studio?.toLowerCase().includes(q)
        );
        results = deduplicateAnime([...apiResults, ...localMatches]);
      } else {
        // Combine loaded lists
        results = deduplicateAnime([
          ...trendingList,
          ...popularList,
          ...topRatedList,
          ...moviesList,
        ]);
      }

      // Filter Genre
      if (filters.selectedGenre && filters.selectedGenre !== 'All') {
        results = results.filter(a => a.genres.includes(filters.selectedGenre));
      }

      // Filter Studio
      if (filters.selectedStudio && filters.selectedStudio !== 'All') {
        results = results.filter(a => a.studio === filters.selectedStudio);
      }

      // Filter Type / Format
      if (filters.selectedType && filters.selectedType !== 'All') {
        results = results.filter(a => a.type === filters.selectedType);
      }

      // Filter Status
      if (filters.selectedStatus && filters.selectedStatus !== 'All') {
        results = results.filter(a => a.status === filters.selectedStatus);
      }

      // Filter Rating Bucket
      if (filters.minRatingBucket && filters.minRatingBucket !== 'All') {
        const threshold = parseFloat(filters.minRatingBucket.replace('+', ''));
        results = results.filter(a => a.rating >= threshold);
      } else if (filters.minScore && filters.minScore > 0) {
        results = results.filter(a => a.rating >= filters.minScore!);
      }

      // Filter Episode Length
      if (filters.episodeLength && filters.episodeLength !== 'All') {
        if (filters.episodeLength.startsWith('Short')) {
          results = results.filter(a => a.episodes >= 1 && a.episodes <= 12);
        } else if (filters.episodeLength.startsWith('Medium')) {
          results = results.filter(a => a.episodes >= 13 && a.episodes <= 50);
        } else if (filters.episodeLength.startsWith('Long')) {
          results = results.filter(a => a.episodes > 50);
        }
      }

      // Filter Year
      if (filters.minYear) {
        results = results.filter(a => a.releaseYear >= filters.minYear!);
      }
      if (filters.maxYear) {
        results = results.filter(a => a.releaseYear <= filters.maxYear!);
      }

      // Sort
      if (filters.sortBy === 'score') {
        results.sort((a, b) => b.rating - a.rating);
      } else if (filters.sortBy === 'popularity') {
        results.sort((a, b) => (a.popularity || 999) - (b.popularity || 999));
      } else if (filters.sortBy === 'recently_updated') {
        results.sort((a, b) => (b.releaseYear || 2020) - (a.releaseYear || 2020));
      } else if (filters.sortBy === 'episodes') {
        results.sort((a, b) => b.episodes - a.episodes);
      } else if (filters.sortBy === 'year') {
        results.sort((a, b) => b.releaseYear - a.releaseYear);
      } else if (filters.sortBy === 'title') {
        results.sort((a, b) => a.title.localeCompare(b.title));
      }

      setFilteredResults(results);
    }

    filterData();

    return () => {
      isCancelled = true;
    };
  }, [filters, trendingList, popularList, topRatedList, moviesList]);

  // Load More for Search Results
  const loadMoreSearch = async () => {
    if (loadingMoreSearch) return;
    setLoadingMoreSearch(true);
    const nextPage = searchPage + 1;
    try {
      const newItems = await animeApi.searchAnime(
        filters.searchQuery || '',
        filters.selectedGenre,
        filters.selectedType,
        nextPage
      );
      if (newItems.length > 0) {
        setFilteredResults((prev) => deduplicateAnime([...prev, ...newItems]));
        setSearchPage(nextPage);
      }
    } catch (e) {
      console.warn('Error loading search page:', e);
    } finally {
      setLoadingMoreSearch(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-violet-500 selection:text-white flex flex-col relative pb-16 xl:pb-0">
      
      {/* Interactive Visual FX Background Layer */}
      <ParticleCanvas />
      <ScrollProgress />
      <CustomCursor />
      <ToastContainer />
      <EasterEggListener />

      {/* Sticky Navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-12 relative z-10">
        
        {/* HOME VIEW */}
        {activeTab === 'home' && (
          <div className="space-y-12 animate-fadeIn">
            
            {/* Full-screen Hero Banner */}
            {trendingList.length > 0 && <HeroBanner animeList={trendingList.slice(0, 6)} />}

            {/* AI Assistant Callout Banner */}
            <div className="relative rounded-3xl bg-gradient-to-r from-violet-950/80 via-zinc-900 to-indigo-950/80 border border-violet-500/30 p-6 sm:p-8 overflow-hidden shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-bold uppercase tracking-wider">
                  <Bot className="w-3.5 h-3.5 animate-bounce" /> Gemini AI Anime Companion
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white font-sans">
                  Not Sure What To Watch Next?
                </h2>
                <p className="text-xs sm:text-sm text-zinc-300">
                  Ask AniVoid AI to match anime to your mood, explain confusing series endings, or generate a weekend binge watchlist.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setIsAiOpen(true)}
                  className={`px-6 py-3.5 rounded-2xl ${accent.bg} ${accent.bgHover} text-white font-bold text-xs sm:text-sm shadow-xl ${accent.glow} transition-all hover:scale-105 flex items-center gap-2`}
                >
                  <Sparkles className="w-4 h-4 text-cyan-300" /> Launch AI Assistant
                </button>
                <button
                  onClick={() => setIsRandomOpen(true)}
                  className="px-5 py-3.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs sm:text-sm border border-white/10 flex items-center gap-2 transition-all"
                >
                  <Shuffle className="w-4 h-4 text-amber-400" /> Surprise Me!
                </button>
              </div>
            </div>

            {/* Trending Horizontal Slider */}
            <AnimeSlider
              title="Trending Now"
              subtitle="The most talked-about anime series broadcast this season"
              badgeText="Hottest Releases"
              animeList={trendingList}
              onSeeAll={() => setActiveTab('trending')}
              onLoadMore={loadMoreTrending}
              hasMore={true}
              isLoadingMore={loadingMoreTrending}
            />

            {/* Popular Characters Vault Section */}
            <section className="space-y-6">
              <div className="flex items-end justify-between">
                <div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${accent.badge} flex items-center gap-1 w-max mb-1`}>
                    <Users className="w-3 h-3" /> Character Vault
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight font-sans">
                    Fan Favorite Characters
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Explore iconic heroes, voice actors, and power lore</p>
                </div>
                <button
                  onClick={() => setActiveTab('characters')}
                  className={`text-xs font-semibold ${accent.text} hover:underline flex items-center gap-1`}
                >
                  View All Vault <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {charactersList.slice(0, 5).map((char) => (
                  <CharacterCard key={char.id} character={char} />
                ))}
              </div>
            </section>

            {/* Top Rated Masterpieces Slider */}
            <AnimeSlider
              title="Top Rated Masterpieces"
              subtitle="Critically acclaimed series with scores above 8.5"
              badgeText="Hall of Fame"
              animeList={topRatedList}
              onSeeAll={() => setActiveTab('top_rated')}
              onLoadMore={loadMoreTopRated}
              hasMore={true}
              isLoadingMore={loadingMoreTopRated}
            />

            {/* Movies Showcase Slider */}
            <AnimeSlider
              title="Cinematic Anime Movies"
              subtitle="Feature-length theatrical animations with breathtaking visuals"
              badgeText="Theatrical"
              animeList={moviesList}
              onSeeAll={() => setActiveTab('movies')}
              onLoadMore={loadMoreMovies}
              hasMore={true}
              isLoadingMore={loadingMoreMovies}
            />

            {/* Recently Viewed History */}
            <RecentlyViewedSection />

          </div>
        )}

        {/* TRENDING & SEARCH CATALOG VIEW */}
        {activeTab === 'trending' && <CatalogView />}

        {/* POPULAR VIEW */}
        {activeTab === 'popular' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="space-y-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${accent.badge} inline-block`}>
                Global Rankings
              </span>
              <h2 className="text-3xl font-black text-white font-sans">Most Popular Anime</h2>
              <p className="text-xs text-zinc-400">The most watched anime titles around the globe.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {popularList.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>

            {/* Load More Popular Button */}
            <div className="flex flex-col items-center justify-center pt-6 space-y-3">
              <button
                onClick={loadMorePopular}
                disabled={loadingMorePopular}
                className="px-8 py-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs sm:text-sm border border-white/10 hover:border-violet-500/50 shadow-2xl transition-all flex items-center gap-2 group active:scale-95 disabled:opacity-50"
              >
                {loadingMorePopular ? (
                  <>
                    <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                    <span>Fetching Jikan Page {popularPage + 1}...</span>
                  </>
                ) : (
                  <>
                    <span>Load More Popular Anime</span>
                    <ChevronDown className="w-4 h-4 text-violet-400 group-hover:translate-y-0.5 transition-transform" />
                  </>
                )}
              </button>
              <span className="text-[11px] text-zinc-500 font-mono">
                Showing {popularList.length} popular titles (Page {popularPage})
              </span>
            </div>
          </div>
        )}

        {/* GENRES VIEW */}
        {activeTab === 'genres' && <GenreExplorer />}

        {/* WALLPAPERS HUB VIEW */}
        {activeTab === 'wallpapers' && <WallpaperGallery />}

        {/* MUSIC & OST VIEW */}
        {activeTab === 'music' && <MusicExplorer />}

        {/* RIVALRY ARENA VIEW */}
        {activeTab === 'rivalry' && <CharacterComparison />}

        {/* CHARACTERS VIEW */}
        {activeTab === 'characters' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="space-y-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${accent.badge} inline-block`}>
                Character Archive
              </span>
              <h2 className="text-3xl font-black text-white font-sans">Popular Characters Vault</h2>
              <p className="text-xs text-zinc-400">Detailed character profiles, Japanese voice actors, and special abilities.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {charactersList.map((char) => (
                <CharacterCard key={char.id} character={char} />
              ))}
            </div>
          </div>
        )}

        {/* MOVIES VIEW */}
        {activeTab === 'movies' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="space-y-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${accent.badge} inline-block`}>
                Theatrical Releases
              </span>
              <h2 className="text-3xl font-black text-white font-sans">Anime Movies</h2>
              <p className="text-xs text-zinc-400">High-budget theatrical films and award-winning anime cinema.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {moviesList.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>

            {/* Load More Movies Button */}
            <div className="flex flex-col items-center justify-center pt-6 space-y-3">
              <button
                onClick={loadMoreMovies}
                disabled={loadingMoreMovies}
                className="px-8 py-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs sm:text-sm border border-white/10 hover:border-violet-500/50 shadow-2xl transition-all flex items-center gap-2 group active:scale-95 disabled:opacity-50"
              >
                {loadingMoreMovies ? (
                  <>
                    <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                    <span>Fetching Jikan Page {moviesPage + 1}...</span>
                  </>
                ) : (
                  <>
                    <span>Load More Anime Movies</span>
                    <ChevronDown className="w-4 h-4 text-violet-400 group-hover:translate-y-0.5 transition-transform" />
                  </>
                )}
              </button>
              <span className="text-[11px] text-zinc-500 font-mono">
                Showing {moviesList.length} theatrical movies (Page {moviesPage})
              </span>
            </div>
          </div>
        )}

        {/* NEW RELEASES VIEW */}
        {activeTab === 'new_releases' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="space-y-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${accent.badge} inline-block`}>
                Current Season
              </span>
              <h2 className="text-3xl font-black text-white font-sans">New Releases & Currently Airing</h2>
              <p className="text-xs text-zinc-400">Fresh episodes broadcast this season.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {trendingList.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>

            {/* Load More New Releases Button */}
            <div className="flex flex-col items-center justify-center pt-6 space-y-3">
              <button
                onClick={loadMoreTrending}
                disabled={loadingMoreTrending}
                className="px-8 py-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs sm:text-sm border border-white/10 hover:border-violet-500/50 shadow-2xl transition-all flex items-center gap-2 group active:scale-95 disabled:opacity-50"
              >
                {loadingMoreTrending ? (
                  <>
                    <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                    <span>Fetching Jikan Page {trendingPage + 1}...</span>
                  </>
                ) : (
                  <>
                    <span>Load More Season Releases</span>
                    <ChevronDown className="w-4 h-4 text-violet-400 group-hover:translate-y-0.5 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* TOP RATED VIEW */}
        {activeTab === 'top_rated' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="space-y-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${accent.badge} inline-block`}>
                Hall of Fame
              </span>
              <h2 className="text-3xl font-black text-white font-sans">Top Rated Masterpieces</h2>
              <p className="text-xs text-zinc-400">The highest rated anime series of all time.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {topRatedList.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>

            {/* Load More Top Rated Button */}
            <div className="flex flex-col items-center justify-center pt-6 space-y-3">
              <button
                onClick={loadMoreTopRated}
                disabled={loadingMoreTopRated}
                className="px-8 py-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs sm:text-sm border border-white/10 hover:border-violet-500/50 shadow-2xl transition-all flex items-center gap-2 group active:scale-95 disabled:opacity-50"
              >
                {loadingMoreTopRated ? (
                  <>
                    <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                    <span>Fetching Jikan Page {topRatedPage + 1}...</span>
                  </>
                ) : (
                  <>
                    <span>Load More Masterpieces</span>
                    <ChevronDown className="w-4 h-4 text-violet-400 group-hover:translate-y-0.5 transition-transform" />
                  </>
                )}
              </button>
              <span className="text-[11px] text-zinc-500 font-mono">
                Showing {topRatedList.length} top rated titles (Page {topRatedPage})
              </span>
            </div>
          </div>
        )}

        {/* WATCHLIST VIEW */}
        {activeTab === 'watchlist' && <WatchlistView />}

        {/* BINGE PLANNER VIEW */}
        {activeTab === 'binge_planner' && <SmartBingePlanner />}

        {/* PROFILE VIEW */}
        {activeTab === 'profile' && <UserProfileView />}

        {/* FAVORITES VIEW */}
        {activeTab === 'favorites' && <FavoritesView />}

      </main>

      {/* Floating AI Sensei Widget */}
      <div className="fixed bottom-6 right-6 z-40 hidden sm:block group">
        <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-blue-500 rounded-full blur opacity-30 group-hover:opacity-75 transition-opacity"></div>
        <button 
          onClick={() => setIsAiOpen(true)}
          className="relative bg-[#0a0a0c] border border-white/20 p-3.5 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
          title="Ask AI Sensei"
        >
          <Sparkles className="w-5 h-5 text-violet-400" />
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-cyan-400 rounded-full border-2 border-black animate-ping" />
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-cyan-400 rounded-full border-2 border-black" />
        </button>
        
        {/* Hover Tooltip / Teaser */}
        <div className="absolute bottom-full right-0 mb-3 w-60 bg-[#111111]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-3.5 hidden group-hover:block shadow-2xl animate-fadeIn pointer-events-none">
          <div className="flex items-center gap-2 mb-1">
            <Bot className="w-4 h-4 text-violet-400" />
            <span className="text-xs font-bold text-white">AI Sensei Companion</span>
          </div>
          <p className="text-[11px] text-zinc-400 leading-snug">
            Need recommendations? Ask AI Sensei to match your mood or build a custom binge watchlist!
          </p>
        </div>
      </div>

      {/* Footer */}
      <Footer />

      {/* Floating Bottom Mobile Bar */}
      <BottomNav />

      {/* Modals Layer */}
      <AnimeDetailModal />
      <CharacterModal />
      <TrailerModal />
      <AiAssistantModal />
      <SurpriseMeModal />
      <SettingsModal />
      <AchievementsModal />
    </div>
  );
}
