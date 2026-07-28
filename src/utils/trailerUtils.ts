import { Anime } from '../types';

/**
 * Verifies if an anime has a valid official trailer URL, YouTube ID, or embed URL.
 */
export function hasValidTrailer(anime: Anime | null | undefined): boolean {
  if (!anime) return false;

  const ytId = anime.trailerYoutubeId?.trim();
  const embedUrl = anime.trailerEmbedUrl?.trim();
  const url = anime.trailerUrl?.trim();

  if (ytId && ytId !== 'null' && ytId !== 'undefined' && ytId.length >= 3) {
    return true;
  }
  if (embedUrl && embedUrl.length > 10 && embedUrl.includes('youtube') && !embedUrl.includes('null')) {
    return true;
  }
  if (url && (url.includes('youtube.com') || url.includes('youtu.be'))) {
    return true;
  }
  return false;
}

/**
 * Safely constructs a clean YouTube iframe embed URL.
 * Returns null if no valid trailer link can be derived.
 */
export function getYoutubeEmbedUrl(youtubeIdOrUrl?: string, embedUrl?: string): string | null {
  if (youtubeIdOrUrl) {
    const trimmed = youtubeIdOrUrl.trim();
    // Direct YouTube ID (11 chars typically)
    if (trimmed.length > 3 && !trimmed.includes('http')) {
      return `https://www.youtube.com/embed/${trimmed}?autoplay=1&rel=0&modestbranding=1`;
    }
    // Handle full youtube URL like https://www.youtube.com/watch?v=XXXX or https://youtu.be/XXXX
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = trimmed.match(regExp);
    if (match && match[2] && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}?autoplay=1&rel=0&modestbranding=1`;
    }
  }

  if (embedUrl && embedUrl.includes('http')) {
    // Return sanitized embed URL
    return embedUrl.includes('autoplay') ? embedUrl : `${embedUrl}${embedUrl.includes('?') ? '&' : '?'}autoplay=1`;
  }

  return null;
}
