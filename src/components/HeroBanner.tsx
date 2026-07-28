import React, { useState, useEffect } from 'react';
import { Play, Info, Heart, Bookmark, Star, ChevronLeft, ChevronRight, Sparkles, Tv, Calendar, VideoOff } from 'lucide-react';
import { Anime } from '../types';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';
import { hasValidTrailer } from '../utils/trailerUtils';

interface HeroBannerProps {
  animeList: Anime[];
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ animeList }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const { 
    setSelectedAnime, 
    setActiveTrailer, 
    toggleFavorite, 
    isFavorite, 
    toggleWatchLater, 
    isInWatchLater, 
    themeSettings 
  } = useStore();

  const accent = getAccentClasses(themeSettings.accent);
  const current = animeList[currentIndex] || animeList[0];

  useEffect(() => {
    if (!animeList || animeList.length === 0 || isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % animeList.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [animeList, isPaused]);

  if (!current) return null;

  const fav = isFavorite(current.id);
  const watchLater = isInWatchLater(current.id);

  return (
    <div 
      className="relative w-full h-[70vh] sm:h-[80vh] min-h-[500px] max-h-[850px] overflow-hidden rounded-3xl border border-white/10 group bg-zinc-950 shadow-2xl mb-12 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Image with Cinematic Overlays */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-all duration-1000 transform scale-105 group-hover:scale-100"
        style={{ backgroundImage: `url(${current.backdrop || current.poster})` }}
      />
      
      {/* Gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent w-full md:w-3/4" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-black/40 to-black/90 pointer-events-none" />

      {/* Content Container */}
      <div className="relative z-10 h-full max-w-7xl mx-auto px-6 sm:px-12 flex flex-col justify-end pb-12 sm:pb-16 pt-20">
        
        {/* Badges & Tags */}
        <div className="flex flex-wrap items-center gap-2 mb-3 sm:mb-4 animate-fadeIn">
          <span className="bg-violet-600 px-2.5 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase text-white flex items-center gap-1 shadow-[0_0_15px_rgba(139,92,246,0.5)]">
            <Sparkles className="w-3 h-3" /> #1 Trending
          </span>
          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-white/10 text-amber-300 border border-amber-500/30 flex items-center gap-1 backdrop-blur-md">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {current.rating.toFixed(1)} / 10
          </span>
          <span className="px-2.5 py-0.5 rounded text-[10px] font-semibold bg-white/10 text-zinc-200 border border-white/10 flex items-center gap-1 backdrop-blur-md">
            <Tv className="w-3 h-3 text-cyan-400" /> {current.episodes} Ep
          </span>
          <span className="px-2.5 py-0.5 rounded text-[10px] font-semibold bg-white/10 text-zinc-200 border border-white/10 flex items-center gap-1 backdrop-blur-md">
            <Calendar className="w-3 h-3 text-violet-400" /> {current.releaseYear}
          </span>
          <span className="px-2.5 py-0.5 rounded text-[10px] font-semibold bg-white/5 text-zinc-400 border border-white/10 hidden sm:inline-block">
            {current.studio}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight mb-2 drop-shadow-2xl font-sans">
          {current.title}
        </h1>
        {current.japaneseTitle && (
          <p className="text-sm sm:text-base text-zinc-400 font-medium mb-3 tracking-wide">
            {current.japaneseTitle}
          </p>
        )}

        {/* Genres Pill Row */}
        <div className="flex flex-wrap gap-2 mb-4">
          {current.genres.map((genre) => (
            <span
              key={genre}
              className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/5 text-zinc-300 border border-white/10"
            >
              {genre}
            </span>
          ))}
        </div>

        {/* Short Synopsis */}
        <p className="text-xs sm:text-sm text-zinc-300 line-clamp-2 sm:line-clamp-3 max-w-2xl mb-6 leading-relaxed font-normal text-shadow">
          {current.synopsis}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Watch Trailer / Primary */}
          {hasValidTrailer(current) ? (
            <button
              onClick={() => setActiveTrailer({ 
                youtubeId: current.trailerYoutubeId, 
                embedUrl: current.trailerEmbedUrl, 
                url: current.trailerUrl, 
                title: `${current.title} Official Trailer`, 
                anime: current 
              })}
              className="px-6 sm:px-8 py-3 bg-white hover:bg-violet-400 text-black font-bold text-xs sm:text-sm rounded-lg flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_25px_rgba(167,139,250,0.6)]"
            >
              <Play className="w-4 h-4 fill-black" /> WATCH TRAILER
            </button>
          ) : (
            <button
              onClick={() => setActiveTrailer({ 
                title: `${current.title} Trailer`, 
                anime: current 
              })}
              className="px-5 sm:px-6 py-3 bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 font-bold text-xs sm:text-sm rounded-lg flex items-center gap-2 border border-rose-500/30 transition-all backdrop-blur-md"
            >
              <VideoOff className="w-4 h-4 text-rose-400" /> NO OFFICIAL TRAILER
            </button>
          )}

          {/* Read Details / Secondary */}
          <button
            onClick={() => setSelectedAnime(current)}
            className="px-6 sm:px-8 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-bold text-xs sm:text-sm rounded-lg flex items-center gap-2 transition-all"
          >
            <Info className="w-4 h-4 text-violet-400" /> READ DETAILS
          </button>

          {/* Favorite Toggle */}
          <button
            onClick={() => toggleFavorite(current.id)}
            title={fav ? "Remove from Favorites" : "Add to Favorites"}
            className={`w-11 h-11 flex items-center justify-center rounded-lg border transition-all ${
              fav 
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/50' 
                : 'bg-white/5 text-zinc-300 hover:text-white border-white/10 hover:border-violet-500/50'
            }`}
          >
            <Heart className={`w-4 h-4 ${fav ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>

          {/* Watch Later Toggle */}
          <button
            onClick={() => toggleWatchLater(current.id)}
            title={watchLater ? "In Watch Later" : "Add to Watch Later"}
            className={`w-11 h-11 flex items-center justify-center rounded-lg border transition-all ${
              watchLater 
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' 
                : 'bg-white/5 text-zinc-300 hover:text-white border-white/10 hover:border-violet-500/50'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${watchLater ? 'fill-amber-400 text-amber-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Manual Slide Arrows */}
      <button
        onClick={() => setCurrentIndex((prev) => (prev === 0 ? animeList.length - 1 : prev - 1))}
        title="Previous Featured Anime"
        aria-label="Previous Featured Anime"
        className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/70 hover:bg-black/90 text-white border border-white/20 shadow-2xl backdrop-blur-md opacity-80 sm:opacity-0 group-hover:opacity-100 transition-all duration-200 active:scale-90 hover:scale-110 hover:border-violet-500/60 hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] cursor-pointer z-30"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={() => setCurrentIndex((prev) => (prev + 1) % animeList.length)}
        title="Next Featured Anime"
        aria-label="Next Featured Anime"
        className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/70 hover:bg-black/90 text-white border border-white/20 shadow-2xl backdrop-blur-md opacity-80 sm:opacity-0 group-hover:opacity-100 transition-all duration-200 active:scale-90 hover:scale-110 hover:border-violet-500/60 hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] cursor-pointer z-30"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-4 right-6 sm:right-12 z-20 flex items-center gap-1.5">
        {animeList.slice(0, 6).map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === currentIndex ? `w-8 ${accent.bg}` : 'w-2 bg-white/30 hover:bg-white/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
