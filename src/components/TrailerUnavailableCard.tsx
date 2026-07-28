import React from 'react';
import { 
  VideoOff, 
  Info, 
  Users, 
  Compass, 
  ExternalLink, 
  X, 
  Clapperboard,
  Sparkles
} from 'lucide-react';
import { Anime } from '../types';
import { useStore } from '../store/useStore';

interface TrailerUnavailableCardProps {
  anime?: Anime | null;
  animeTitle?: string;
  onClose?: () => void;
}

export const TrailerUnavailableCard: React.FC<TrailerUnavailableCardProps> = ({
  anime,
  animeTitle,
  onClose,
}) => {
  const { setSelectedAnime, setActiveTab, setIsAiOpen } = useStore();

  const title = anime?.title || animeTitle || 'Selected Title';

  return (
    <div className="relative w-full max-w-2xl mx-auto rounded-3xl bg-zinc-950/90 border border-white/15 p-6 sm:p-10 shadow-2xl backdrop-blur-2xl text-center space-y-6 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute -top-24 -left-24 w-60 h-60 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-60 h-60 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Close button if modal wrapper */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-all border border-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Animated Icon Badge */}
      <div className="relative inline-flex items-center justify-center">
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-zinc-900 via-rose-950/40 to-zinc-900 border border-rose-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(244,63,94,0.2)]">
          <VideoOff className="w-10 h-10 text-rose-400" />
        </div>
        <span className="absolute -bottom-1 px-3 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1">
          <Clapperboard className="w-3 h-3 text-rose-400" /> Video Pending
        </span>
      </div>

      {/* Header Info */}
      <div className="space-y-2 max-w-md mx-auto">
        <h3 className="text-xl sm:text-2xl font-black text-white font-sans tracking-tight">
          No Official Trailer Available
        </h3>
        <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-normal">
          An official video trailer or promotional PV for <strong className="text-zinc-200">{title}</strong> has not been linked or published on MyAnimeList / Jikan yet.
        </p>
      </div>

      {/* Alternative Actions Grid */}
      <div className="pt-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 block mb-3">
          Explore Alternatives & Lore
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          {/* View Details */}
          {anime && (
            <button
              onClick={() => {
                if (onClose) onClose();
                setSelectedAnime(anime);
              }}
              className="p-3.5 rounded-2xl bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 hover:border-violet-500/40 transition-all group flex items-start gap-3"
            >
              <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20 group-hover:scale-110 transition-transform">
                <Info className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white group-hover:text-violet-300 transition-colors">
                  View Full Details
                </h4>
                <p className="text-[11px] text-zinc-400 line-clamp-1">
                  Synopsis, episodes, studio & rating
                </p>
              </div>
            </button>
          )}

          {/* Explore Characters */}
          <button
            onClick={() => {
              if (onClose) onClose();
              if (anime) setSelectedAnime(anime);
              setActiveTab('characters');
            }}
            className="p-3.5 rounded-2xl bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 hover:border-cyan-500/40 transition-all group flex items-start gap-3"
          >
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 group-hover:scale-110 transition-transform">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                Explore Character Cast
              </h4>
              <p className="text-[11px] text-zinc-400 line-clamp-1">
                Voice actors, roles & abilities
              </p>
            </div>
          </button>

          {/* Related / Catalog */}
          <button
            onClick={() => {
              if (onClose) onClose();
              setActiveTab('trending');
            }}
            className="p-3.5 rounded-2xl bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 hover:border-amber-500/40 transition-all group flex items-start gap-3"
          >
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:scale-110 transition-transform">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                Browse Genre Catalog
              </h4>
              <p className="text-[11px] text-zinc-400 line-clamp-1">
                Find similar high-rated titles
              </p>
            </div>
          </button>

          {/* Official Website / External Link */}
          {anime?.officialSite ? (
            <a
              href={anime.officialSite}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3.5 rounded-2xl bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 hover:border-emerald-500/40 transition-all group flex items-start gap-3"
            >
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-110 transition-transform">
                <ExternalLink className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                  Official MAL Website
                </h4>
                <p className="text-[11px] text-zinc-400 line-clamp-1">
                  Open external source link
                </p>
              </div>
            </a>
          ) : (
            <button
              onClick={() => {
                if (onClose) onClose();
                setIsAiOpen(true);
              }}
              className="p-3.5 rounded-2xl bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 hover:border-fuchsia-500/40 transition-all group flex items-start gap-3"
            >
              <div className="p-2 rounded-xl bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20 group-hover:scale-110 transition-transform">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white group-hover:text-fuchsia-300 transition-colors">
                  Ask AI Sensei
                </h4>
                <p className="text-[11px] text-zinc-400 line-clamp-1">
                  Get lore & video recs from AI
                </p>
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
