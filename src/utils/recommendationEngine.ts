import { Anime } from '../types';
import { MOCK_ANIME_LIST } from '../data/mockAnime';

export interface RecommendationResult {
  anime: Anime;
  score: number;
  reason: string;
}

export function generateSmartRecommendations(
  userProfile: { favoriteGenres: string[] },
  favorites: string[],
  watchLater: string[],
  recentlyViewed: string[],
  allAnimePool: Anime[] = MOCK_ANIME_LIST
): RecommendationResult[] {
  const pool = allAnimePool.length > 0 ? allAnimePool : MOCK_ANIME_LIST;
  
  // Find anime details for saved items
  const favoriteItems = pool.filter(a => favorites.includes(a.id));
  const watchlistItems = pool.filter(a => watchLater.includes(a.id));
  const recentItems = pool.filter(a => recentlyViewed.includes(a.id));

  // Extract top genres user interacts with
  const genreCounts: Record<string, number> = {};
  userProfile.favoriteGenres.forEach(g => {
    genreCounts[g] = (genreCounts[g] || 0) + 3;
  });

  [...favoriteItems, ...watchlistItems, ...recentItems].forEach(item => {
    item.genres?.forEach(g => {
      genreCounts[g] = (genreCounts[g] || 0) + 2;
    });
  });

  // Favorite studios
  const preferredStudios = new Set(
    [...favoriteItems, ...recentItems].map(a => a.studio).filter(Boolean)
  );

  // Filter out already saved/favorited anime from recommendation pool
  const knownIds = new Set([...favorites, ...recentlyViewed]);

  const candidates = pool.filter(a => !knownIds.has(a.id));

  const results: RecommendationResult[] = candidates.map(anime => {
    let matchScore = anime.rating * 10; // Base score out of 100
    let primaryReason = `High Community Score (${anime.rating}/10)`;

    // Genre overlap
    let matchingGenresCount = 0;
    const matchedGenreNames: string[] = [];
    anime.genres?.forEach(g => {
      if (genreCounts[g]) {
        matchScore += genreCounts[g] * 8;
        matchingGenresCount++;
        matchedGenreNames.push(g);
      }
    });

    if (matchingGenresCount > 0) {
      primaryReason = `Matches your top genres: ${matchedGenreNames.slice(0, 2).join(', ')}`;
    }

    // Studio match
    if (anime.studio && preferredStudios.has(anime.studio)) {
      matchScore += 25;
      primaryReason = `Created by ${anime.studio} — studio behind your favorites`;
    }

    // Direct similarity to a favorited title
    const highlySimilarFav = favoriteItems.find(fav => 
      fav.genres?.some(g => anime.genres?.includes(g)) && fav.studio === anime.studio
    );
    if (highlySimilarFav) {
      matchScore += 35;
      primaryReason = `Recommended because you liked "${highlySimilarFav.title}"`;
    }

    return {
      anime,
      score: matchScore,
      reason: primaryReason,
    };
  });

  // Sort descending by calculated score
  results.sort((a, b) => b.score - a.score);

  return results.slice(0, 10);
}
