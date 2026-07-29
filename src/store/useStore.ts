import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ActiveTab, Anime, Character, ThemeSettings, Watchlist, FilterOptions, Achievement, ParticleTheme, AnimeTrackingEntry, TrackingStatus, UserReview } from '../types';
import { MOCK_ANIME_LIST } from '../data/mockAnime';

export interface ToastMessage {
  id: string;
  title: string;
  description: string;
  type?: 'success' | 'info' | 'easter_egg' | 'achievement';
}

export interface BingePreferences {
  watchingSpeed: 'Casual' | 'Normal' | 'Binge' | 'Custom';
  episodesPerDay: number;
  weekendTargetSat: number;
  weekendTargetSun: number;
  reminderEnabled: boolean;
}

interface AppState {
  // Navigation & Views
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;

  // PWA Online Status & Install Prompt
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;
  deferredInstallPrompt: any;
  setDeferredInstallPrompt: (prompt: any) => void;
  
  // Selected Item Modals
  selectedAnime: Anime | null;
  setSelectedAnime: (anime: Anime | null) => void;
  
  selectedCharacter: Character | null;
  setSelectedCharacter: (character: Character | null) => void;

  activeTrailer: { youtubeId?: string; embedUrl?: string; url?: string; title: string; anime?: Anime } | null;
  setActiveTrailer: (trailer: { youtubeId?: string; embedUrl?: string; url?: string; title: string; anime?: Anime } | null) => void;

  // AI & Utility Modals
  isAiOpen: boolean;
  setIsAiOpen: (open: boolean) => void;

  isRandomOpen: boolean;
  setIsRandomOpen: (open: boolean) => void;

  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;

  isAchievementsOpen: boolean;
  setIsAchievementsOpen: (open: boolean) => void;

  // Toasts
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;

  // Easter Eggs
  unlockedEasterEggs: string[];
  triggerEasterEgg: (code: string) => void;

  // Achievements
  achievements: Achievement[];
  unlockAchievement: (id: string) => void;

  // Search & Filters
  filters: FilterOptions;
  setFilters: (filters: Partial<FilterOptions>) => void;
  resetFilters: () => void;

  // User Local Collections
  favorites: string[];
  toggleFavorite: (animeId: string) => void;
  isFavorite: (animeId: string) => boolean;

  watchLater: string[];
  toggleWatchLater: (animeId: string) => void;
  isInWatchLater: (animeId: string) => boolean;

  recentlyViewed: string[];
  addRecentlyViewed: (animeId: string) => void;
  clearRecentlyViewed: () => void;

  searchHistory: string[];
  addSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;

  customWatchlists: Watchlist[];
  createWatchlist: (name: string, description: string, animeIds: string[]) => void;
  deleteWatchlist: (id: string) => void;

  // User Profile
  userProfile: {
    username: string;
    avatar: string;
    bio: string;
    favoriteGenres: string[];
    favoriteAnime: string[];
    favoriteCharacter?: string;
  };
  updateUserProfile: (profile: Partial<{ username: string; avatar: string; bio: string; favoriteGenres: string[]; favoriteAnime: string[]; favoriteCharacter?: string }>) => void;

  // Smart Binge Planner
  bingePreferences: BingePreferences;
  updateBingePreferences: (prefs: Partial<BingePreferences>) => void;

  // Anime Tracking
  animeTracking: Record<string, AnimeTrackingEntry>;
  updateAnimeTracking: (animeId: string, status: TrackingStatus, progress?: number, totalEpisodes?: number) => void;
  removeAnimeTracking: (animeId: string) => void;

  // Reviews
  userReviews: UserReview[];
  addUserReview: (review: Omit<UserReview, 'id' | 'createdAt'>) => void;

  // Preferences
  themeSettings: ThemeSettings;
  updateThemeSettings: (settings: Partial<ThemeSettings>) => void;
  resetAllPreferences: () => void;
}

const initialFilters: FilterOptions = {
  searchQuery: '',
  selectedGenre: 'All',
  selectedType: 'All',
  selectedStatus: 'All',
  minScore: 0,
  minRatingBucket: 'All',
  episodeLength: 'All',
  minYear: 1990,
  maxYear: 2026,
  selectedStudio: 'All',
  sortBy: 'score',
  sortOrder: 'desc',
};

const initialTheme: ThemeSettings = {
  accent: 'violet',
  particleTheme: 'Galaxy',
  enableParticleBg: true,
  customCursor: true,
  enableAnimations: true,
  reducedMotion: false,
  language: 'EN',
  audioPreference: 'Subbed',
  highQualityImages: true,
};

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_steps', title: 'Welcome to AniVoid', description: 'Enter the infinite anime universe', icon: '🌌', unlocked: true, unlockedAt: new Date().toISOString() },
  { id: 'trailer_lover', title: 'Cinematic Aficionado', description: 'Watch at least 3 official anime trailers', icon: '🎬', unlocked: false },
  { id: 'ai_apprentice', title: 'Sensei\'s Pupil', description: 'Consult AI Sensei for anime recommendations', icon: '🔮', unlocked: false },
  { id: 'roulette_master', title: 'Fate\'s Spinner', description: 'Use the Anime Roulette to pick a title', icon: '🎲', unlocked: false },
  { id: 'rivalry_analyst', title: 'Rivalry Analyst', description: 'Compare anime titans in the Relationship Meter', icon: '⚔️', unlocked: false },
  { id: 'art_collector', title: 'Art Collector', description: 'Preview or download high-res anime wallpapers', icon: '🖼️', unlocked: false },
  { id: 'music_otaku', title: 'Audio Otaku', description: 'Listen to anime OP/ED tracks in Music Hub', icon: '🎧', unlocked: false },
  { id: 'easter_hunter', title: 'Secret Hunter', description: 'Trigger an easter egg keyword like Bankai or Gear5', icon: '⚡', unlocked: false },
  { id: 'curator_god', title: 'Master Curator', description: 'Save 5 or more anime to your Favorites', icon: '❤️', unlocked: false },
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      activeTab: 'home',
      setActiveTab: (tab) => set({ activeTab: tab }),

      selectedAnime: null,
      setSelectedAnime: (anime) => {
        if (anime) {
          get().addRecentlyViewed(anime.id);
        }
        set({ selectedAnime: anime });
      },

      selectedCharacter: null,
      setSelectedCharacter: (character) => set({ selectedCharacter: character }),

      activeTrailer: null,
      setActiveTrailer: (trailer) => {
        if (trailer) {
          get().unlockAchievement('trailer_lover');
        }
        set({ activeTrailer: trailer });
      },

      isAiOpen: false,
      setIsAiOpen: (open) => {
        if (open) get().unlockAchievement('ai_apprentice');
        set({ isAiOpen: open });
      },

      isRandomOpen: false,
      setIsRandomOpen: (open) => set({ isRandomOpen: open }),

      isSettingsOpen: false,
      setIsSettingsOpen: (open) => set({ isSettingsOpen: open }),

      isAchievementsOpen: false,
      setIsAchievementsOpen: (open) => set({ isAchievementsOpen: open }),

      toasts: [],
      addToast: (toast) => {
        const id = `toast-${Date.now()}-${Math.random()}`;
        set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
        setTimeout(() => get().removeToast(id), 4000);
      },
      removeToast: (id) =>
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

      unlockedEasterEggs: [],
      triggerEasterEgg: (code) => {
        set((state) => {
          if (!state.unlockedEasterEggs.includes(code)) {
            const updated = [...state.unlockedEasterEggs, code];
            get().addToast({
              title: `✨ Easter Egg Unlocked: ${code.toUpperCase()}`,
              description: 'You unlocked a secret visual effect!',
              type: 'easter_egg',
            });
            get().unlockAchievement('easter_hunter');
            return { unlockedEasterEggs: updated };
          }
          return {};
        });
      },

      achievements: DEFAULT_ACHIEVEMENTS,
      unlockAchievement: (id) => {
        set((state) => {
          const list = state.achievements.map((ach) => {
            if (ach.id === id && !ach.unlocked) {
              get().addToast({
                title: `🏆 Achievement Unlocked: ${ach.title}`,
                description: ach.description,
                type: 'achievement',
              });
              return { ...ach, unlocked: true, unlockedAt: new Date().toISOString() };
            }
            return ach;
          });
          return { achievements: list };
        });
      },

      filters: initialFilters,
      setFilters: (newFilters) =>
        set((state) => ({ filters: { ...state.filters, ...newFilters } })),
      resetFilters: () => set({ filters: initialFilters }),

      favorites: [],
      toggleFavorite: (animeId) =>
        set((state) => {
          const exists = state.favorites.includes(animeId);
          const newFavs = exists
            ? state.favorites.filter((id) => id !== animeId)
            : [...state.favorites, animeId];
          if (!exists && newFavs.length >= 5) {
            get().unlockAchievement('curator_god');
          }
          return { favorites: newFavs };
        }),
      isFavorite: (animeId) => get().favorites.includes(animeId),

      watchLater: [],
      toggleWatchLater: (animeId) =>
        set((state) => {
          const exists = state.watchLater.includes(animeId);
          return {
            watchLater: exists
              ? state.watchLater.filter((id) => id !== animeId)
              : [...state.watchLater, animeId],
          };
        }),
      isInWatchLater: (animeId) => get().watchLater.includes(animeId),

      recentlyViewed: [],
      addRecentlyViewed: (animeId) =>
        set((state) => {
          const filtered = state.recentlyViewed.filter((id) => id !== animeId);
          return { recentlyViewed: [animeId, ...filtered].slice(0, 20) };
        }),
      clearRecentlyViewed: () => set({ recentlyViewed: [] }),

      searchHistory: [],
      addSearchHistory: (query) =>
        set((state) => {
          const trimmed = query.trim();
          if (!trimmed || trimmed.length < 2) return state;
          const filtered = state.searchHistory.filter(
            (q) => q.toLowerCase() !== trimmed.toLowerCase()
          );
          return { searchHistory: [trimmed, ...filtered].slice(0, 10) };
        }),
      clearSearchHistory: () => set({ searchHistory: [] }),

      customWatchlists: [],
      createWatchlist: (name, description, animeIds) =>
        set((state) => ({
          customWatchlists: [
            ...state.customWatchlists,
            {
              id: `list-${Date.now()}`,
              name,
              description,
              animeIds,
              createdAt: new Date().toISOString(),
            },
          ],
        })),
      deleteWatchlist: (id) =>
        set((state) => ({
          customWatchlists: state.customWatchlists.filter((w) => w.id !== id),
        })),

      // PWA Online Status & Install Prompt
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      setIsOnline: (online) => set({ isOnline: online }),
      deferredInstallPrompt: null,
      setDeferredInstallPrompt: (prompt) => set({ deferredInstallPrompt: prompt }),

      userProfile: {
        username: '',
        avatar: '',
        bio: '',
        favoriteGenres: [],
        favoriteAnime: [],
        favoriteCharacter: '',
      },
      updateUserProfile: (profile) =>
        set((state) => ({
          userProfile: { ...state.userProfile, ...profile },
        })),

      bingePreferences: {
        watchingSpeed: 'Normal',
        episodesPerDay: 3,
        weekendTargetSat: 5,
        weekendTargetSun: 5,
        reminderEnabled: true,
      },
      updateBingePreferences: (prefs) =>
        set((state) => ({
          bingePreferences: { ...state.bingePreferences, ...prefs },
        })),

      animeTracking: {},
      updateAnimeTracking: (animeId, status, progress, totalEpisodes) =>
        set((state) => {
          const current = state.animeTracking[animeId] || {
            animeId,
            status,
            progress: progress ?? 0,
            totalEpisodes: totalEpisodes ?? 12,
            updatedAt: new Date().toISOString(),
          };
          const updated: AnimeTrackingEntry = {
            ...current,
            status,
            progress: progress !== undefined ? progress : current.progress,
            totalEpisodes: totalEpisodes !== undefined ? totalEpisodes : current.totalEpisodes,
            updatedAt: new Date().toISOString(),
          };
          return {
            animeTracking: { ...state.animeTracking, [animeId]: updated },
          };
        }),
      removeAnimeTracking: (animeId) =>
        set((state) => {
          const copy = { ...state.animeTracking };
          delete copy[animeId];
          return { animeTracking: copy };
        }),

      userReviews: [],
      addUserReview: (review) =>
        set((state) => ({
          userReviews: [
            {
              ...review,
              id: `rev-${Date.now()}`,
              createdAt: new Date().toISOString(),
            },
            ...state.userReviews,
          ],
        })),

      themeSettings: initialTheme,
      updateThemeSettings: (settings) =>
        set((state) => ({
          themeSettings: { ...state.themeSettings, ...settings },
        })),

      resetAllPreferences: () =>
        set({
          favorites: [],
          watchLater: [],
          recentlyViewed: [],
          filters: initialFilters,
          themeSettings: initialTheme,
        }),
    }),
    {
      name: 'anivoid-storage-v3',
      partialize: (state) => ({
        favorites: state.favorites,
        watchLater: state.watchLater,
        recentlyViewed: state.recentlyViewed,
        searchHistory: state.searchHistory,
        customWatchlists: state.customWatchlists,
        userProfile: state.userProfile,
        animeTracking: state.animeTracking,
        userReviews: state.userReviews,
        themeSettings: state.themeSettings,
        unlockedEasterEggs: state.unlockedEasterEggs,
        achievements: state.achievements,
      }),
    }
  )
);

