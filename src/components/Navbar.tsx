import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Search, 
  Heart, 
  Settings as SettingsIcon, 
  Shuffle, 
  Bot, 
  Flame, 
  Star, 
  Film, 
  Compass, 
  Users, 
  Menu, 
  X,
  Clapperboard,
  Clock,
  Radio,
  Swords,
  Image as ImageIcon,
  Trophy,
  Bookmark,
  History,
  Trash2,
  User,
  Tv,
  Download,
  Wifi,
  WifiOff
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { ActiveTab, Anime } from '../types';
import { getAccentClasses } from '../utils/themeUtils';
import { animeApi } from '../services/animeApi';

export const Navbar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    favorites, 
    watchLater,
    searchHistory,
    addSearchHistory,
    clearSearchHistory,
    setSelectedAnime,
    themeSettings, 
    setIsAiOpen, 
    setIsRandomOpen, 
    setIsSettingsOpen,
    setIsAchievementsOpen,
    filters,
    setFilters,
    isOnline,
    setIsOnline,
    deferredInstallPrompt,
    setDeferredInstallPrompt,
    addToast
  } = useStore();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(filters.searchQuery || '');
  const [suggestions, setSuggestions] = useState<Anime[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const accent = getAccentClasses(themeSettings.accent);

  // Network Status & PWA Install Listener
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      addToast({
        title: '🟢 Back Online',
        description: 'Connected to live anime servers!',
        type: 'info'
      });
    };
    const handleOffline = () => {
      setIsOnline(false);
      addToast({
        title: '🔴 Offline Mode',
        description: 'No connection, but your saved AniVoid content is available!',
        type: 'info'
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallApp = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        addToast({
          title: '📱 AniVoid Installed!',
          description: 'AniVoid was added to your home screen!',
          type: 'achievement'
        });
      }
      setDeferredInstallPrompt(null);
    } else {
      addToast({
        title: '📱 PWA Ready',
        description: 'To install, choose "Add to Home Screen" in your browser menu.',
        type: 'info'
      });
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === '/' || (e.ctrlKey && e.key === 'k')) && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        document.getElementById('nav-search-input')?.focus();
      }
      if (e.key === 'Escape') {
        setShowDropdown(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch live suggestions on typing (debounced 300ms)
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const results = await animeApi.getSearchSuggestions(searchQuery);
        setSuggestions(results);
      } catch (err) {
        console.warn('Suggestions error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      addSearchHistory(searchQuery.trim());
      setFilters({ searchQuery });
      setActiveTab('trending');
      setShowDropdown(false);
    }
  };

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Compass className="w-4 h-4" /> },
    { id: 'trending', label: 'Catalog', icon: <Flame className="w-4 h-4" /> },
    { id: 'binge_planner', label: 'Binge Planner', icon: <Tv className="w-4 h-4 text-amber-400" /> },
    { id: 'watchlist', label: 'Tracker', icon: <Bookmark className="w-4 h-4 text-cyan-400" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4 text-amber-400" /> },
    { id: 'genres', label: 'Genres', icon: <Clapperboard className="w-4 h-4" /> },
    { id: 'wallpapers', label: 'Wallpapers', icon: <ImageIcon className="w-4 h-4 text-violet-400" /> },
    { id: 'music', label: 'OST', icon: <Radio className="w-4 h-4 text-fuchsia-400" /> },
    { id: 'rivalry', label: 'Rivalry', icon: <Swords className="w-4 h-4 text-rose-400" /> },
    { id: 'characters', label: 'Characters', icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#050505]/80 border-b border-white/5 transition-all duration-300">
      {/* Offline Mode Alert Banner */}
      {!isOnline && (
        <div className="bg-gradient-to-r from-amber-600 to-rose-600 text-white text-xs font-bold py-1.5 px-4 text-center flex items-center justify-center gap-2 shadow-inner">
          <WifiOff className="w-4 h-4 animate-pulse" />
          <span>You're offline. Showing saved AniVoid content & cached anime universe.</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          
          {/* Logo & Brand & Online Badge */}
          <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => setActiveTab('home')}>
            <div className={`relative p-2 rounded-xl bg-gradient-to-tr from-violet-600 to-blue-500 p-[1px]`}>
              <div className="w-9 h-9 rounded-[10px] bg-black flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-violet-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-blue-400 font-sans">
                  ANIVOID
                </span>
                <span className={`hidden sm:inline-flex text-[9px] uppercase font-mono px-2 py-0.5 rounded-full border items-center gap-1 ${
                  isOnline 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                    : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-400 animate-ping' : 'bg-rose-400'}`} />
                  {isOnline ? 'ONLINE' : 'OFFLINE'}
                </span>
              </div>
            </div>
          </div>

          {/* Search Bar with Autocomplete Dropdown */}
          <div ref={dropdownRef} className="hidden md:block flex-1 max-w-xs lg:max-w-md relative">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="absolute left-3.5 w-4 h-4 text-zinc-500" />
              <input
                id="nav-search-input"
                type="text"
                value={searchQuery}
                onFocus={() => setShowDropdown(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setFilters({ searchQuery: e.target.value });
                  setShowDropdown(true);
                }}
                placeholder="Search anime, e.g. AOT, Demon Slayer..."
                className="w-full pl-10 pr-10 py-1.5 rounded-full bg-white/5 text-white text-sm placeholder-zinc-500 border border-white/10 focus:outline-none focus:border-violet-500/50 transition-all"
              />
              <kbd className="absolute right-3 text-[10px] text-zinc-500 font-mono px-1.5 py-0.5 rounded bg-white/5 border border-white/10 pointer-events-none">
                /
              </kbd>
            </form>

            {/* Autocomplete Dropdown */}
            {showDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 rounded-2xl bg-zinc-950/95 border border-white/10 shadow-2xl backdrop-blur-2xl overflow-hidden z-50 text-xs p-2 space-y-2 animate-fadeIn max-h-96 overflow-y-auto">
                {/* Searching Spinner */}
                {isSearching && (
                  <div className="p-3 text-center text-zinc-400 flex items-center justify-center gap-2">
                    <Sparkles className="w-4 h-4 text-violet-400 animate-spin" /> Searching anime database...
                  </div>
                )}

                {/* Live Suggestions */}
                {!isSearching && suggestions.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 px-2 block">
                      Live Matching Anime
                    </span>
                    {suggestions.map((anime) => (
                      <div
                        key={anime.id}
                        onClick={() => {
                          setSelectedAnime(anime);
                          setShowDropdown(false);
                        }}
                        className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/10 cursor-pointer transition-all group"
                      >
                        <img
                          src={anime.poster}
                          alt={anime.title}
                          className="w-8 h-11 object-cover rounded-lg shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-white group-hover:text-violet-300 truncate">
                            {anime.title}
                          </p>
                          <p className="text-[10px] text-zinc-400 flex items-center gap-2">
                            <span>★ {anime.rating.toFixed(1)}</span>
                            <span>•</span>
                            <span>{anime.releaseYear}</span>
                            <span>•</span>
                            <span className="text-violet-400 font-medium">{anime.type}</span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Search History */}
                {!isSearching && suggestions.length === 0 && searchHistory.length > 0 && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between px-2 pt-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1">
                        <History className="w-3 h-3" /> Recent Searches
                      </span>
                      <button
                        onClick={clearSearchHistory}
                        className="text-[10px] text-rose-400 hover:underline"
                      >
                        Clear
                      </button>
                    </div>
                    {searchHistory.map((query) => (
                      <button
                        key={query}
                        onClick={() => {
                          setSearchQuery(query);
                          setFilters({ searchQuery: query });
                          setActiveTab('trending');
                          setShowDropdown(false);
                        }}
                        className="w-full text-left p-2 rounded-xl hover:bg-white/5 text-zinc-300 hover:text-white flex items-center gap-2"
                      >
                        <Search className="w-3 h-3 text-zinc-500" /> {query}
                      </button>
                    ))}
                  </div>
                )}

                {!isSearching && suggestions.length === 0 && searchHistory.length === 0 && searchQuery.trim().length >= 2 && (
                  <div className="p-3 text-center text-zinc-400">
                    No matching titles found for "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? `${accent.activeTab} border`
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Quick Action Icons */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            
            {/* Trophies / Achievements Button */}
            <button
              onClick={() => setIsAchievementsOpen(true)}
              title="Achievements & Trophies"
              className="p-2 sm:px-2.5 sm:py-2 rounded-xl bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-medium flex items-center gap-1 transition-all"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span className="hidden xl:inline">Trophies</span>
            </button>

            {/* Surprise Me! Button */}
            <button
              onClick={() => setIsRandomOpen(true)}
              title="Surprise Me! Random Anime Roulette"
              className="p-2 sm:px-2.5 sm:py-2 rounded-xl bg-zinc-900/90 text-zinc-300 hover:text-white hover:bg-zinc-800 border border-white/10 text-xs font-medium flex items-center gap-1 transition-all hover:border-white/20"
            >
              <Shuffle className="w-4 h-4 text-amber-400 animate-spin-slow" />
              <span className="hidden xl:inline">Roulette</span>
            </button>

            {/* AI Assistant Button */}
            <button
              onClick={() => setIsAiOpen(true)}
              title="Gemini AI Anime Companion"
              className={`relative px-3 py-2 rounded-xl bg-gradient-to-r from-purple-900/40 via-indigo-900/40 to-blue-900/40 border ${accent.border} ${accent.glow} text-white text-xs font-semibold flex items-center gap-2 hover:scale-105 transition-all`}
            >
              <Bot className="w-4 h-4 text-cyan-300 animate-bounce" />
              <span className="hidden xl:inline bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                AI Sensei
              </span>
            </button>

            {/* Watchlist Icon */}
            <button
              onClick={() => setActiveTab('watchlist')}
              title="My Watchlist"
              className={`relative p-2.5 rounded-xl border transition-all ${
                activeTab === 'watchlist'
                  ? `${accent.activeTab} border`
                  : 'bg-zinc-900/80 text-zinc-300 hover:text-white hover:bg-zinc-800 border-white/10'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${watchLater.length > 0 ? 'text-cyan-400 fill-cyan-400' : ''}`} />
              {watchLater.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-cyan-600 text-white min-w-[18px] text-center border border-black">
                  {watchLater.length}
                </span>
              )}
            </button>

            {/* Favorites Icon */}
            <button
              onClick={() => setActiveTab('favorites')}
              title="Favorites"
              className={`relative p-2.5 rounded-xl border transition-all ${
                activeTab === 'favorites'
                  ? `${accent.activeTab} border`
                  : 'bg-zinc-900/80 text-zinc-300 hover:text-white hover:bg-zinc-800 border-white/10'
              }`}
            >
              <Heart className={`w-4 h-4 ${favorites.length > 0 ? 'text-rose-500 fill-rose-500' : ''}`} />
              {favorites.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-600 text-white min-w-[18px] text-center border border-black">
                  {favorites.length}
                </span>
              )}
            </button>

            {/* Profile Icon */}
            <button
              onClick={() => setActiveTab('profile')}
              title="User Profile"
              className={`p-2.5 rounded-xl border transition-all ${
                activeTab === 'profile'
                  ? `${accent.activeTab} border`
                  : 'bg-zinc-900/80 text-zinc-300 hover:text-white hover:bg-zinc-800 border-white/10'
              }`}
            >
              <User className="w-4 h-4 text-amber-400" />
            </button>

            {/* Settings Gear */}
            <button
              onClick={() => setIsSettingsOpen(true)}
              title="Preferences & Theme"
              className="p-2.5 rounded-xl bg-zinc-900/80 text-zinc-300 hover:text-white hover:bg-zinc-800 border border-white/10 transition-all hover:rotate-45"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-xl bg-zinc-900/80 text-zinc-300 hover:text-white border border-white/10"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-black/95 border-b border-white/10 px-4 pt-3 pb-6 space-y-3 backdrop-blur-2xl animate-fadeIn">
          {/* Mobile Search Bar */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setFilters({ searchQuery: e.target.value });
              }}
              placeholder="Search anime, characters, genres..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900 text-white text-xs border border-white/10 focus:outline-none"
            />
          </form>

          {/* Navigation Links */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? `${accent.activeTab} border`
                      : 'bg-zinc-900/50 text-zinc-300 hover:bg-zinc-800 border border-white/5'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
