import React, { useState } from 'react';
import { X, Clapperboard, ExternalLink, Info, AlertTriangle, Play, RefreshCw } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getYoutubeEmbedUrl } from '../utils/trailerUtils';
import { TrailerUnavailableCard } from './TrailerUnavailableCard';

export const TrailerModal: React.FC = () => {
  const { activeTrailer, setActiveTrailer, setSelectedAnime } = useStore();
  const [iframeError, setIframeError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  if (!activeTrailer) return null;

  const embedUrl = getYoutubeEmbedUrl(activeTrailer.youtubeId || activeTrailer.url, activeTrailer.embedUrl);
  const rawYoutubeUrl = activeTrailer.youtubeId 
    ? `https://www.youtube.com/watch?v=${activeTrailer.youtubeId}`
    : activeTrailer.url || activeTrailer.embedUrl || '';

  const handleClose = () => {
    setActiveTrailer(null);
    setIframeError(false);
    setIsLoading(true);
  };

  const handleOpenDetails = () => {
    if (activeTrailer.anime) {
      setSelectedAnime(activeTrailer.anime);
    }
    handleClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-2xl animate-fadeIn"
      onClick={handleClose}
    >
      <div 
        className="relative w-full max-w-5xl rounded-3xl bg-zinc-950 border border-white/20 shadow-2xl overflow-hidden my-auto backdrop-blur-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {embedUrl && !iframeError ? (
          <>
            {/* Modal Top Header Bar */}
            <div className="flex items-center justify-between p-4 px-6 border-b border-white/10 bg-zinc-900/90 backdrop-blur-md">
              <div className="flex items-center gap-2.5 min-w-0 pr-4">
                <div className="p-1.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 shrink-0">
                  <Clapperboard className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-white line-clamp-1 font-sans">
                  {activeTrailer.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {rawYoutubeUrl && (
                  <a
                    href={rawYoutubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all border border-white/10"
                    title="Open directly on YouTube"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-rose-400" />
                    <span className="hidden sm:inline">YouTube</span>
                  </a>
                )}
                {activeTrailer.anime && (
                  <button
                    onClick={handleOpenDetails}
                    className="px-3 py-1.5 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 text-xs font-semibold flex items-center gap-1.5 transition-all border border-violet-500/30"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Anime Details</span>
                  </button>
                )}
                <button
                  onClick={handleClose}
                  className="p-2 rounded-full bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Video Player Box with Spinner & Fallback */}
            <div className="relative aspect-video w-full bg-black flex items-center justify-center">
              {isLoading && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-zinc-950/80 backdrop-blur-md text-zinc-400">
                  <RefreshCw className="w-8 h-8 text-violet-400 animate-spin" />
                  <span className="text-xs font-mono">Loading trailer player...</span>
                </div>
              )}

              <iframe
                src={embedUrl}
                title={activeTrailer.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                onLoad={() => setIsLoading(false)}
                onError={() => {
                  setIsLoading(false);
                  setIframeError(true);
                }}
                className="w-full h-full border-0"
              />
            </div>

            {/* Bottom Bar Options */}
            <div className="p-3 px-6 bg-zinc-900/90 border-t border-white/5 flex flex-wrap items-center justify-between text-xs text-zinc-400 gap-2">
              <span className="text-[11px]">
                Trouble loading embedded playback?
              </span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIframeError(true)}
                  className="text-rose-400 hover:underline text-[11px] font-medium"
                >
                  Report Playback Issue
                </button>
                {rawYoutubeUrl && (
                  <a
                    href={rawYoutubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-violet-400 hover:underline font-bold text-[11px] flex items-center gap-1"
                  >
                    Open on YouTube <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </>
        ) : (
          /* Embed Error / Unavailable Fallback View */
          <div className="p-6 sm:p-10 space-y-6 text-center">
            <div className="flex justify-end">
              <button
                onClick={handleClose}
                className="p-2 rounded-full bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto shadow-xl">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <h3 className="text-xl sm:text-2xl font-black text-white font-sans">
                Trailer cannot be played here
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                This YouTube video may have embedding disabled by the publisher, regional restriction, or age restrictions.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {rawYoutubeUrl && (
                <a
                  href={rawYoutubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm shadow-xl shadow-rose-600/20 transition-all hover:scale-105 inline-flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-white" /> Open on YouTube
                </a>
              )}

              {activeTrailer.anime && (
                <button
                  onClick={handleOpenDetails}
                  className="px-6 py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs sm:text-sm border border-white/10 transition-all hover:scale-105 inline-flex items-center gap-2"
                >
                  <Info className="w-4 h-4 text-violet-400" /> View Anime Details
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


