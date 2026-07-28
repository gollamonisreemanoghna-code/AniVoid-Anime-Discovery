import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Loader2 } from 'lucide-react';
import { Anime } from '../types';
import { AnimeCard } from './AnimeCard';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';

interface AnimeSliderProps {
  title: string;
  subtitle?: string;
  animeList: Anime[];
  badgeText?: string;
  onSeeAll?: () => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  autoPlay?: boolean;
  autoPlayIntervalMs?: number;
}

export const AnimeSlider: React.FC<AnimeSliderProps> = ({
  title,
  subtitle,
  animeList,
  badgeText,
  onSeeAll,
  onLoadMore,
  hasMore = false,
  isLoadingMore = false,
  autoPlay = false,
  autoPlayIntervalMs = 5000,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { themeSettings } = useStore();
  const accent = getAccentClasses(themeSettings.accent);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const left = el.scrollLeft;
    const maxScroll = el.scrollWidth - el.clientWidth;

    setCanScrollLeft(left > 8);
    setCanScrollRight(left < maxScroll - 8 || hasMore);
  }, [hasMore]);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => updateScrollState();
    el.addEventListener('scroll', handleScroll, { passive: true });

    const resizeObserver = new ResizeObserver(() => updateScrollState());
    resizeObserver.observe(el);

    return () => {
      el.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
    };
  }, [animeList.length, updateScrollState]);

  // Auto-play feature
  useEffect(() => {
    if (!autoPlay || isHovered || animeList.length <= 1) return;

    const interval = setInterval(() => {
      const el = scrollRef.current;
      if (!el) return;

      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 20) {
        // Loop back to start or load more
        if (hasMore && onLoadMore) {
          onLoadMore();
        } else {
          el.scrollTo({ left: 0, behavior: 'smooth' });
        }
      } else {
        el.scrollBy({ left: Math.max(el.clientWidth * 0.75, 260), behavior: 'smooth' });
      }
    }, autoPlayIntervalMs);

    return () => clearInterval(interval);
  }, [autoPlay, isHovered, animeList.length, hasMore, onLoadMore, autoPlayIntervalMs]);

  // Keyboard Navigation on Slider focus/hover
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleScroll('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleScroll('right');
    }
  };

  const handleScroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;

    const scrollAmount = Math.max(el.clientWidth * 0.75, 260);

    if (direction === 'right' && !canScrollRight && onLoadMore && hasMore) {
      onLoadMore();
      return;
    }

    if (direction === 'right' && el.scrollLeft + el.clientWidth >= el.scrollWidth - 30 && onLoadMore && hasMore) {
      onLoadMore();
    }

    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section 
      className="mb-12 relative group/section outline-none focus-within:ring-1 focus-within:ring-violet-500/40 rounded-3xl p-1"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label={`${title} Carousel`}
    >
      {/* Section Header */}
      <div className="flex items-end justify-between mb-5 px-1">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {badgeText && (
              <span className="bg-violet-600 px-2 py-0.5 rounded text-[9px] font-bold tracking-widest uppercase text-white flex items-center gap-1 shadow-[0_0_12px_rgba(139,92,246,0.5)]">
                <Sparkles className="w-2.5 h-2.5" /> {badgeText}
              </span>
            )}
          </div>
          <div className="flex items-center">
            <span className="w-1 h-6 bg-violet-600 rounded-full inline-block mr-2.5 shadow-[0_0_10px_rgba(139,92,246,0.5)]" />
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight font-sans">
              {title}
            </h2>
          </div>
          {subtitle && (
            <p className="text-xs text-zinc-400 mt-1 pl-3.5 font-normal">
              {subtitle}
            </p>
          )}
        </div>

        {/* Navigation Controls & See All */}
        <div className="flex items-center gap-2">
          {onSeeAll && (
            <button
              onClick={onSeeAll}
              className={`text-xs font-semibold ${accent.text} hover:underline mr-2`}
            >
              See All
            </button>
          )}

          {/* Left Arrow Button */}
          <button
            onClick={() => handleScroll('left')}
            disabled={!canScrollLeft}
            title="Previous Anime"
            aria-label="Previous Anime"
            className="p-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 shadow-lg transition-all duration-200 active:scale-90 hover:scale-110 hover:border-violet-500/50 hover:shadow-[0_0_15px_rgba(139,92,246,0.3)] disabled:opacity-30 disabled:pointer-events-none disabled:transform-none disabled:shadow-none cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={() => handleScroll('right')}
            disabled={!canScrollRight && !hasMore}
            title="Next Anime"
            aria-label="Next Anime"
            className="p-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 shadow-lg transition-all duration-200 active:scale-90 hover:scale-110 hover:border-violet-500/50 hover:shadow-[0_0_15px_rgba(139,92,246,0.3)] disabled:opacity-30 disabled:pointer-events-none disabled:transform-none disabled:shadow-none cursor-pointer"
          >
            {isLoadingMore ? (
              <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Slider */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-none scroll-smooth pb-4 pt-1 snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {animeList.map((anime) => (
          <div
            key={anime.id}
            className="min-w-[150px] xs:min-w-[170px] sm:min-w-[190px] md:min-w-[210px] max-w-[220px] flex-shrink-0 snap-start"
          >
            <AnimeCard anime={anime} />
          </div>
        ))}

        {/* Loading Skeleton inside carousel if fetching next page */}
        {isLoadingMore && (
          <div className="min-w-[150px] sm:min-w-[190px] md:min-w-[210px] flex-shrink-0 snap-start p-4 rounded-xl bg-zinc-900/50 border border-white/5 animate-pulse flex flex-col items-center justify-center space-y-3 aspect-[2/3]">
            <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
            <span className="text-[10px] text-zinc-500 font-mono">Loading page...</span>
          </div>
        )}
      </div>
    </section>
  );
};
