export type ActiveTab = 
  | 'home' 
  | 'trending' 
  | 'popular' 
  | 'watchlist'
  | 'binge_planner'
  | 'genres' 
  | 'characters' 
  | 'movies' 
  | 'new_releases' 
  | 'top_rated' 
  | 'random' 
  | 'ai_assistant' 
  | 'favorites' 
  | 'profile'
  | 'wallpapers'
  | 'music'
  | 'comparison'
  | 'rivalry'
  | 'achievements'
  | 'settings';

export type TrackingStatus = 'Watching' | 'Plan To Watch' | 'Completed' | 'Dropped' | 'On Hold';

export interface AnimeTrackingEntry {
  animeId: string;
  status: TrackingStatus;
  progress: number;
  totalEpisodes: number;
  rating?: number;
  updatedAt: string;
}

export interface UserReview {
  id: string;
  animeId: string;
  animeTitle: string;
  userName: string;
  userAvatar: string;
  rating: number; // 1-10
  comment: string;
  createdAt: string;
}

export type AccentTheme = 'purple' | 'cyan' | 'violet' | 'emerald' | 'crimson' | 'gold';

export type ParticleTheme = 
  | 'Galaxy' 
  | 'Rain' 
  | 'Cherry Blossoms' 
  | 'Snow' 
  | 'Aurora' 
  | 'Fireflies' 
  | 'Floating Dust' 
  | 'Magical Sparks';

export interface VoiceActor {
  name: string;
  language: string;
  image?: string;
}

export interface Character {
  id: string;
  name: string;
  japaneseName?: string;
  role: 'Main' | 'Supporting' | 'Antagonist' | 'Protagonist';
  animeTitle: string;
  animeId: string;
  image: string;
  banner?: string;
  personality: string[];
  abilities: string[];
  voiceActor?: VoiceActor;
  relationships?: { name: string; relation: string }[];
  trivia?: string[];
  gallery?: string[];
  description: string;
}

export interface Episode {
  number: number;
  title: string;
  duration?: string;
  thumbnail?: string;
  synopsis?: string;
}

export interface Anime {
  id: string;
  title: string;
  japaneseTitle?: string;
  englishTitle?: string;
  synopsis: string;
  poster: string;
  backdrop: string;
  rating: number; // e.g. 8.9
  rank?: number;
  popularity?: number;
  genres: string[];
  releaseYear: number;
  episodes: number;
  status: 'Finished Airing' | 'Currently Airing' | 'Upcoming';
  type: 'TV' | 'Movie' | 'OVA' | 'Special';
  studio: string;
  source?: string;
  duration?: string;
  ageRating?: string;
  trailerUrl?: string; // YouTube embed ID or full embed link
  trailerYoutubeId?: string;
  trailerEmbedUrl?: string;
  officialSite?: string;
  characters?: Character[];
  gallery?: string[];
  episodesList?: Episode[];
  relatedAnime?: { id: string; title: string; relation: string; poster: string }[];
  trending?: boolean;
  popular?: boolean;
  isMovie?: boolean;
  isNew?: boolean;
  isTopRated?: boolean;
  isHiddenGem?: boolean;
}

export interface FilterOptions {
  searchQuery: string;
  selectedGenre: string;
  selectedType: string; // 'All' | 'TV' | 'Movie' | 'OVA' | 'Special'
  selectedStatus: string; // 'All' | 'Currently Airing' | 'Finished Airing' | 'Upcoming'
  minScore: number;
  minRatingBucket?: 'All' | '9+' | '8+' | '7+';
  episodeLength?: 'All' | 'Short (1-12)' | 'Medium (13-50)' | 'Long (50+)';
  minYear?: number;
  maxYear?: number;
  selectedStudio?: string;
  sortBy: 'score' | 'popularity' | 'recently_updated' | 'episodes' | 'year' | 'title';
  sortOrder: 'asc' | 'desc';
}

export interface ThemeSettings {
  accent: AccentTheme;
  particleTheme: ParticleTheme;
  enableParticleBg: boolean;
  customCursor: boolean;
  enableAnimations: boolean;
  reducedMotion: boolean;
  language: 'EN' | 'JA' | 'ES' | 'FR' | 'DE';
  audioPreference: 'Subbed' | 'Dubbed';
  highQualityImages: boolean;
}

export interface AIMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  actionType?: 'recommend' | 'explain_ending' | 'character_qa' | 'watchlist' | 'hidden_gems' | 'summary';
  recommendedAnimeIds?: string[];
}

export interface Watchlist {
  id: string;
  name: string;
  description: string;
  animeIds: string[];
  createdAt: string;
}

export interface WallpaperItem {
  id: string;
  title: string;
  animeTitle: string;
  category: 'Desktop' | 'Mobile' | 'Ultra-wide' | '4K' | 'Aesthetic';
  resolution: string;
  imageUrl: string;
  downloads: number;
  likes: number;
  tags: string[];
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  animeTitle: string;
  type: 'Opening' | 'Ending' | 'OST';
  youtubeId: string;
  coverImage: string;
  spotifyUrl?: string;
  duration?: string;
  year?: number;
}

export interface CharacterRivalry {
  id: string;
  char1: Character;
  char2: Character;
  title: string;
  description: string;
  stats1: { strength: number; speed: number; intelligence: number; durability: number; popularity: number; battleIq: number };
  stats2: { strength: number; speed: number; intelligence: number; durability: number; popularity: number; battleIq: number };
  votes1: number;
  votes2: number;
  iconicQuote1: string;
  iconicQuote2: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

