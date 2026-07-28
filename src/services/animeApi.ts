import { Anime, Character, Episode } from '../types';
import { MOCK_ANIME_LIST } from '../data/mockAnime';
import { MOCK_CHARACTERS_LIST } from '../data/mockCharacters';

const JIKAN_BASE_URL = 'https://api.jikan.moe/v4';
const CACHE_PREFIX = 'anivoid_jikan_v3_';
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes cache

// In-memory cache & global lookup registry
const memoryCache = new Map<string, { data: any; timestamp: number }>();
const loadedAnimeRegistry = new Map<string, Anime>();

// Seed mock anime into registry first
MOCK_ANIME_LIST.forEach((a) => loadedAnimeRegistry.set(a.id, a));

// Request queue throttler to respect Jikan's ~3 req/sec rate limit
let lastFetchTime = 0;
const FETCH_DELAY_MS = 340;
const FETCH_TIMEOUT_MS = 8000; // 8 sec max timeout per request

async function throttledFetch(url: string, signal?: AbortSignal): Promise<Response> {
  const now = Date.now();
  const timeSinceLast = now - lastFetchTime;
  if (timeSinceLast < FETCH_DELAY_MS) {
    await new Promise((r) => setTimeout(r, FETCH_DELAY_MS - timeSinceLast));
  }
  lastFetchTime = Date.now();
  return fetch(url, { signal });
}

async function fetchFromJikan(endpoint: string, forceFresh: boolean = false) {
  const cacheKey = `${CACHE_PREFIX}${endpoint}`;

  // 1. Check in-memory cache (unless forceFresh)
  if (!forceFresh) {
    const inMemory = memoryCache.get(endpoint);
    if (inMemory && Date.now() - inMemory.timestamp < CACHE_TTL_MS) {
      return inMemory.data;
    }

    // 2. Check localStorage cache
    try {
      const local = localStorage.getItem(cacheKey);
      if (local) {
        const parsed = JSON.parse(local);
        if (Date.now() - parsed.timestamp < CACHE_TTL_MS) {
          memoryCache.set(endpoint, parsed);
          return parsed.data;
        }
      }
    } catch (e) {
      // Ignore localStorage parse errors
    }
  }

  // 3. Fetch live from Jikan API with throttling & timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await throttledFetch(`${JIKAN_BASE_URL}${endpoint}`, controller.signal);
    clearTimeout(timeoutId);

    if (res.status === 429) {
      console.warn(`Jikan API Rate Limited (429) on ${endpoint}. Attempting retry with delay...`);
      await new Promise((r) => setTimeout(r, 1200));
      const retryController = new AbortController();
      const retryTimeoutId = setTimeout(() => retryController.abort(), FETCH_TIMEOUT_MS);
      try {
        const retryRes = await throttledFetch(`${JIKAN_BASE_URL}${endpoint}`, retryController.signal);
        clearTimeout(retryTimeoutId);
        if (!retryRes.ok) throw new Error(`Jikan rate limited: ${retryRes.status}`);
        const retryJson = await retryRes.json();
        cacheResult(endpoint, cacheKey, retryJson.data);
        return retryJson.data;
      } catch (err) {
        clearTimeout(retryTimeoutId);
        throw err;
      }
    }

    if (!res.ok) {
      throw new Error(`Jikan API status ${res.status}`);
    }

    const json = await res.json();
    cacheResult(endpoint, cacheKey, json.data);
    return json.data;
  } catch (err: any) {
    clearTimeout(timeoutId);
    console.warn(`Jikan fetch failed or timed out for ${endpoint}:`, err?.message || err);

    // Fallback to expired cache if available
    const staleInMemory = memoryCache.get(endpoint);
    if (staleInMemory?.data) {
      return staleInMemory.data;
    }
    try {
      const staleLocal = localStorage.getItem(cacheKey);
      if (staleLocal) {
        const parsed = JSON.parse(staleLocal);
        if (parsed?.data) return parsed.data;
      }
    } catch {
      // ignore
    }

    return null;
  }
}

function cacheResult(endpoint: string, cacheKey: string, data: any) {
  const entry = { data, timestamp: Date.now() };
  memoryCache.set(endpoint, entry);
  try {
    localStorage.setItem(cacheKey, JSON.stringify(entry));
  } catch (e) {
    // quota exceeded fallback
  }
}

function extractYoutubeId(url?: string): string | undefined {
  if (!url) return undefined;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2] && match[2].length === 11 ? match[2] : undefined;
}

export function mapJikanToAnime(item: any): Anime {
  const malId = item.mal_id ? String(item.mal_id) : '0';
  const id = `jikan-${malId}`;

  // Extract YouTube ID
  let ytId = item.trailer?.youtube_id || extractYoutubeId(item.trailer?.url);
  if (ytId === 'null' || ytId === 'undefined') ytId = undefined;

  // Clean synopsis
  let synopsis = item.synopsis || 'No detailed synopsis available for this title on Jikan.';
  synopsis = synopsis.replace(/\[Written by MAL Rewrite\]/g, '').trim();

  // Extract studio
  const studioName = item.studios?.[0]?.name || item.producers?.[0]?.name || 'Unknown Studio';

  // Extract release year
  const releaseYear =
    item.year ||
    item.aired?.prop?.from?.year ||
    (item.aired?.string ? parseInt(item.aired.string) : 2024) ||
    2024;

  const anime: Anime = {
    id,
    title: item.title_english || item.title || item.title_japanese || 'Untitled Anime',
    japaneseTitle: item.title_japanese || item.title,
    englishTitle: item.title_english || item.title,
    synopsis,
    poster:
      item.images?.webp?.large_image_url ||
      item.images?.jpg?.large_image_url ||
      item.images?.jpg?.image_url ||
      'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800',
    backdrop:
      item.trailer?.images?.maximum_image_url ||
      item.images?.webp?.large_image_url ||
      item.images?.jpg?.large_image_url ||
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=1600',
    rating: item.score || 8.0,
    rank: item.rank || 99,
    popularity: item.popularity || 100,
    genres: item.genres && item.genres.length > 0 ? item.genres.map((g: any) => g.name) : ['Action', 'Fantasy'],
    releaseYear,
    episodes: item.episodes || 12,
    status: item.status === 'Currently Airing' ? 'Currently Airing' : item.status === 'Not yet aired' ? 'Upcoming' : 'Finished Airing',
    type: item.type === 'Movie' ? 'Movie' : item.type === 'OVA' ? 'OVA' : 'TV',
    studio: studioName,
    source: item.source || 'Original',
    duration: item.duration || '24 min',
    ageRating: item.rating || 'PG-13',
    trailerYoutubeId: ytId,
    trailerUrl: item.trailer?.url || undefined,
    trailerEmbedUrl: item.trailer?.embed_url || undefined,
    officialSite: item.url || undefined,
    trending: item.popularity && item.popularity < 100,
    popular: item.score && item.score >= 8.0,
    isMovie: item.type === 'Movie',
    isTopRated: item.score && item.score >= 8.5,
  };

  // Register in memory store
  loadedAnimeRegistry.set(id, anime);
  return anime;
}

export function mapJikanToCharacter(item: any, animeTitle = 'Featured Anime', animeId = 'jikan-1'): Character {
  const char = item.character || item;
  const malId = char.mal_id ? String(char.mal_id) : String(Math.random());

  const voiceActor = item.voice_actors?.find((va: any) => va.language === 'Japanese') || item.voice_actors?.[0];

  return {
    id: `char-${malId}`,
    name: char.name || 'Unknown Character',
    japaneseName: char.name_kanji || char.name,
    role: item.role === 'Main' ? 'Main' : 'Supporting',
    animeTitle,
    animeId,
    image: char.images?.webp?.image_url || char.images?.jpg?.image_url || 'https://images.unsplash.com/photo-1563089145-599997674d42?q=80&w=800',
    description: char.about || 'Key prominent character in the series cast.',
    personality: ['Determined', 'Strategic', 'Loyal'],
    abilities: ['Special Power', 'Martial Arts', 'Ultimate Skill'],
    voiceActor: voiceActor
      ? {
          name: voiceActor.person?.name || 'Japanese Seiyuu',
          language: voiceActor.language || 'Japanese',
          image: voiceActor.person?.images?.jpg?.image_url,
        }
      : undefined,
  };
}

export function deduplicateAnime(list: Anime[]): Anime[] {
  const seen = new Set<string>();
  return list.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export const ANIME_SEARCH_ALIASES: Record<string, string> = {
  pluto: 'PLUTO',
  aot: 'Attack on Titan',
  'shingeki no kyojin': 'Attack on Titan',
  'demon slayer': 'Kimetsu no Yaiba',
  'kimetsu no yaiba': 'Demon Slayer',
  naruto: 'Naruto',
  'naruto shippuden': 'Naruto Shippuden',
  'one piece': 'One Piece',
  jjk: 'Jujutsu Kaisen',
  'jujutsu kaisen': 'Jujutsu Kaisen',
  mha: 'My Hero Academia',
  bnha: 'My Hero Academia',
  'my hero academia': 'My Hero Academia',
  fmab: 'Fullmetal Alchemist Brotherhood',
  'fullmetal alchemist': 'Fullmetal Alchemist',
  sao: 'Sword Art Online',
  hxh: 'Hunter x Hunter',
  opm: 'One Punch Man',
  bleach: 'Bleach',
  'dragon ball': 'Dragon Ball',
  'solo leveling': 'Solo Leveling',
  'death note': 'Death Note',
  'tokyo ghoul': 'Tokyo Ghoul',
  'steins gate': 'Steins Gate',
  'chainsaw man': 'Chainsaw Man',
  'vinland saga': 'Vinland Saga',
  monster: 'Monster',
  frieren: 'Frieren',
  berserk: 'Berserk',
  evangelion: 'Neon Genesis Evangelion',
  'mob psycho': 'Mob Psycho 100',
  cyberpunk: 'Cyberpunk Edgerunners',
};

export const animeApi = {
  // 1. Trending Anime
  async getTrendingAnime(page: number = 1): Promise<Anime[]> {
    const data = await fetchFromJikan(`/seasons/now?page=${page}&limit=20`);
    if (data && Array.isArray(data) && data.length > 0) {
      return deduplicateAnime(data.map(mapJikanToAnime));
    }
    const airing = await fetchFromJikan(`/top/anime?filter=airing&page=${page}&limit=20`);
    if (airing && Array.isArray(airing) && airing.length > 0) {
      return deduplicateAnime(airing.map(mapJikanToAnime));
    }
    return page === 1 ? MOCK_ANIME_LIST.filter((a) => a.trending) : [];
  },

  // 2. Top Rated Anime
  async getTopRatedAnime(page: number = 1): Promise<Anime[]> {
    const data = await fetchFromJikan(`/top/anime?page=${page}&limit=20`);
    if (data && Array.isArray(data) && data.length > 0) {
      return deduplicateAnime(data.map(mapJikanToAnime));
    }
    return page === 1 ? MOCK_ANIME_LIST.filter((a) => a.isTopRated) : [];
  },

  // 3. Popular Anime
  async getPopularAnime(page: number = 1): Promise<Anime[]> {
    const data = await fetchFromJikan(`/top/anime?filter=bypopularity&page=${page}&limit=20`);
    if (data && Array.isArray(data) && data.length > 0) {
      return deduplicateAnime(data.map(mapJikanToAnime));
    }
    return page === 1 ? MOCK_ANIME_LIST.filter((a) => a.popular) : [];
  },

  // 4. Anime Movies
  async getAnimeMovies(page: number = 1): Promise<Anime[]> {
    const data = await fetchFromJikan(`/top/anime?type=movie&page=${page}&limit=20`);
    if (data && Array.isArray(data) && data.length > 0) {
      return deduplicateAnime(data.map(mapJikanToAnime));
    }
    return page === 1 ? MOCK_ANIME_LIST.filter((a) => a.isMovie) : [];
  },

  // 5. Top Characters
  async getTopCharacters(page: number = 1): Promise<Character[]> {
    const data = await fetchFromJikan(`/top/characters?page=${page}&limit=20`);
    if (data && Array.isArray(data) && data.length > 0) {
      return data.map((item: any) => mapJikanToCharacter(item));
    }
    return page === 1 ? MOCK_CHARACTERS_LIST : [];
  },

  // 6. Characters for a specific anime
  async getAnimeCharacters(animeId: string): Promise<Character[]> {
    const malId = animeId.replace('jikan-', '');
    const data = await fetchFromJikan(`/anime/${malId}/characters`);
    if (data && Array.isArray(data) && data.length > 0) {
      return data.slice(0, 12).map((item: any) => mapJikanToCharacter(item, 'Featured Anime', animeId));
    }
    return MOCK_CHARACTERS_LIST.slice(0, 6);
  },

  // 7. Episodes for a specific anime
  async getAnimeEpisodes(animeId: string): Promise<Episode[]> {
    const malId = animeId.replace('jikan-', '');
    const data = await fetchFromJikan(`/anime/${malId}/episodes`);
    if (data && Array.isArray(data) && data.length > 0) {
      return data.slice(0, 24).map((ep: any) => ({
        number: ep.mal_id || 1,
        title: ep.title || `Episode ${ep.mal_id}`,
        duration: '24 min',
        synopsis: ep.synopsis || undefined,
      }));
    }
    return [];
  },

  // 8. Search & Advanced Filter with Alias resolution
  async searchAnime(query: string, genre?: string, type?: string, page: number = 1): Promise<Anime[]> {
    const rawQuery = (query || '').trim();
    if (!rawQuery && (!genre || genre === 'All') && (!type || type === 'All')) {
      return page === 1 ? MOCK_ANIME_LIST : [];
    }

    const lowerQuery = rawQuery.toLowerCase();
    const resolvedQuery = ANIME_SEARCH_ALIASES[lowerQuery] || rawQuery;

    let endpoint = `/anime?q=${encodeURIComponent(resolvedQuery)}&page=${page}&limit=20&sfw=true`;
    if (type && type !== 'All') {
      endpoint += `&type=${type.toLowerCase()}`;
    }

    const data = await fetchFromJikan(endpoint);
    if (data && Array.isArray(data) && data.length > 0) {
      let results = data.map(mapJikanToAnime);
      if (genre && genre !== 'All') {
        results = results.filter((a) =>
          a.genres.some((g) => g.toLowerCase().includes(genre.toLowerCase()))
        );
      }
      return deduplicateAnime(results);
    }

    // Local fallback filter
    if (page > 1) return [];
    return deduplicateAnime(
      MOCK_ANIME_LIST.filter((a) => {
        const matchQuery =
          !rawQuery ||
          a.title.toLowerCase().includes(lowerQuery) ||
          a.japaneseTitle?.toLowerCase().includes(lowerQuery) ||
          a.englishTitle?.toLowerCase().includes(lowerQuery) ||
          a.genres.some((g) => g.toLowerCase().includes(lowerQuery));
        const matchGenre = !genre || genre === 'All' || a.genres.some((g) => g.toLowerCase() === genre.toLowerCase());
        const matchType = !type || type === 'All' || a.type === type;
        return matchQuery && matchGenre && matchType;
      })
    );
  },

  // Fast autocomplete suggestions while typing (min 2 chars)
  async getSearchSuggestions(query: string): Promise<Anime[]> {
    const trimmed = (query || '').trim();
    if (trimmed.length < 2) return [];

    const lowerQuery = trimmed.toLowerCase();
    const resolvedQuery = ANIME_SEARCH_ALIASES[lowerQuery] || trimmed;

    // Check registry and mock list first for fast results
    const localMatches = Array.from(loadedAnimeRegistry.values()).filter(
      (a) =>
        a.title.toLowerCase().includes(lowerQuery) ||
        a.englishTitle?.toLowerCase().includes(lowerQuery) ||
        a.japaneseTitle?.toLowerCase().includes(lowerQuery)
    );

    if (localMatches.length >= 5) {
      return deduplicateAnime(localMatches).slice(0, 6);
    }

    // Otherwise fetch top 6 from Jikan
    const data = await fetchFromJikan(`/anime?q=${encodeURIComponent(resolvedQuery)}&limit=6&sfw=true`);
    if (data && Array.isArray(data) && data.length > 0) {
      return deduplicateAnime(data.map(mapJikanToAnime)).slice(0, 6);
    }

    return deduplicateAnime(localMatches).slice(0, 6);
  },

  // 9. Get Detailed Anime by ID
  async getAnimeDetails(id: string): Promise<Anime | null> {
    const registryLookup = loadedAnimeRegistry.get(id);
    if (registryLookup) return registryLookup;

    if (!id.startsWith('jikan-')) {
      return MOCK_ANIME_LIST.find((a) => a.id === id) || MOCK_ANIME_LIST[0];
    }

    const malId = id.replace('jikan-', '');
    const data = await fetchFromJikan(`/anime/${malId}/full`);
    if (data) {
      const mapped = mapJikanToAnime(data);
      // Also fetch episodes asynchronously
      const eps = await this.getAnimeEpisodes(id);
      mapped.episodesList = eps;
      return mapped;
    }

    return MOCK_ANIME_LIST[0];
  },

  // 10. Lookup any anime in loaded registry or mock
  getAnimeFromCache(id: string): Anime | undefined {
    return loadedAnimeRegistry.get(id) || MOCK_ANIME_LIST.find((a) => a.id === id);
  },

  // 11. Return all loaded anime
  getAllLoadedAnime(): Anime[] {
    const list = Array.from(loadedAnimeRegistry.values());
    return list.length > 0 ? list : MOCK_ANIME_LIST;
  },

  getAllMockAnime(): Anime[] {
    return MOCK_ANIME_LIST;
  },

  getAllMockCharacters(): Character[] {
    return MOCK_CHARACTERS_LIST;
  },
};
