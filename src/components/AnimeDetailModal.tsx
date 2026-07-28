import React, { useState } from 'react';
import { 
  X, 
  Play, 
  Star, 
  Heart, 
  Bookmark, 
  Tv, 
  Calendar, 
  Building2, 
  Sparkles, 
  MessageSquare, 
  ShieldAlert, 
  Layers, 
  Users, 
  Film,
  CheckCircle2,
  VideoOff,
  ExternalLink,
  Dices,
  ThumbsUp,
  Award,
  Send
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';
import { aiService } from '../services/aiService';
import { hasValidTrailer } from '../utils/trailerUtils';
import { MOCK_ANIME_LIST } from '../data/mockAnime';

export const AnimeDetailModal: React.FC = () => {
  const { 
    selectedAnime, 
    setSelectedAnime, 
    setActiveTrailer, 
    toggleFavorite, 
    isFavorite, 
    toggleWatchLater, 
    isInWatchLater, 
    themeSettings,
    setIsRandomOpen,
    userReviews,
    addUserReview,
    userProfile,
    animeTracking,
    updateAnimeTracking
  } = useStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'characters' | 'recommendations' | 'reviews'>('overview');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);

  // New review form
  const [newRating, setNewRating] = useState<number>(9);
  const [newComment, setNewComment] = useState<string>('');

  const accent = getAccentClasses(themeSettings.accent);

  if (!selectedAnime) return null;

  const fav = isFavorite(selectedAnime.id);
  const watchLater = isInWatchLater(selectedAnime.id);
  const tracking = animeTracking[selectedAnime.id];

  const handleAiAction = async (action: 'explain_ending' | 'summary' | 'character_qa') => {
    setAiLoading(true);
    setAiResult(null);
    try {
      let prompt = '';
      if (action === 'explain_ending') {
        prompt = `Explain the ending, key themes, and character motivations for "${selectedAnime.title}". Include spoiler warnings.`;
      } else if (action === 'summary') {
        prompt = `Give me a 3-bullet spoiler-free summary of "${selectedAnime.title}" and explain why someone should watch it.`;
      } else {
        prompt = `Provide a deep character and power scaling breakdown for the main cast of "${selectedAnime.title}".`;
      }

      const res = await aiService.askAssistant({
        action,
        prompt,
        context: selectedAnime,
      });
      setAiResult(res);
    } catch (err: any) {
      setAiResult(`Error: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  const handlePostReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    addUserReview({
      animeId: selectedAnime.id,
      animeTitle: selectedAnime.title,
      userName: userProfile.username,
      userAvatar: userProfile.avatar,
      rating: newRating,
      comment: newComment.trim(),
    });
    setNewComment('');
  };

  // Recommendations: find anime matching genres or studio
  const similarAnime = MOCK_ANIME_LIST.filter(a => 
    a.id !== selectedAnime.id &&
    (a.studio === selectedAnime.studio || a.genres.some(g => selectedAnime.genres.includes(g)))
  ).slice(0, 6);

  const animeReviews = userReviews.filter(r => r.animeId === selectedAnime.id);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/85 backdrop-blur-2xl animate-fadeIn"
      onClick={() => setSelectedAnime(null)}
    >
      <div 
        className="relative w-full max-w-5xl rounded-3xl bg-zinc-950 border border-white/15 shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Netflix-Style Blurred Hero Backdrop */}
        <div className="relative w-full h-64 sm:h-80 overflow-hidden bg-black shrink-0">
          <img
            src={selectedAnime.backdrop || selectedAnime.poster}
            alt={selectedAnime.title}
            className="w-full h-full object-cover scale-110 blur-xl opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />

          {/* Close Button */}
          <button
            onClick={() => setSelectedAnime(null)}
            className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/60 text-zinc-300 hover:text-white hover:bg-black/80 transition-all border border-white/10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Hero Details Overlay */}
          <div className="absolute bottom-4 left-6 right-6 flex flex-col sm:flex-row items-end gap-6 z-10">
            <img
              src={selectedAnime.poster}
              alt={selectedAnime.title}
              className="w-28 sm:w-36 h-40 sm:h-52 object-cover rounded-2xl border-2 border-white/20 shadow-2xl shrink-0 bg-zinc-900 hidden sm:block"
            />
            <div className="space-y-2 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-violet-600/40 text-violet-300 border border-violet-500/30">
                  {selectedAnime.type}
                </span>
                <span className="text-xs text-amber-400 font-bold flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400" /> {selectedAnime.rating.toFixed(1)} / 10
                </span>
                {selectedAnime.rank && (
                  <span className="text-xs text-zinc-300 font-bold flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-cyan-400" /> Rank #{selectedAnime.rank}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-black text-white font-sans line-clamp-2">
                {selectedAnime.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                {selectedAnime.japaneseTitle && (
                  <span><strong>Japanese:</strong> {selectedAnime.japaneseTitle}</span>
                )}
                {selectedAnime.englishTitle && selectedAnime.englishTitle !== selectedAnime.title && (
                  <span><strong>English:</strong> {selectedAnime.englishTitle}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="p-4 sm:px-8 border-b border-white/10 bg-zinc-900/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {hasValidTrailer(selectedAnime) ? (
              <button
                onClick={() => setActiveTrailer({ 
                  youtubeId: selectedAnime.trailerYoutubeId, 
                  embedUrl: selectedAnime.trailerEmbedUrl, 
                  url: selectedAnime.trailerUrl, 
                  title: `${selectedAnime.title} Trailer`, 
                  anime: selectedAnime 
                })}
                className={`px-5 py-2.5 rounded-xl ${accent.bg} ${accent.bgHover} text-white text-xs font-bold flex items-center gap-2 shadow-lg ${accent.glow} transition-all`}
              >
                <Play className="w-4 h-4 fill-white" /> Play Official Trailer
              </button>
            ) : (
              <button
                onClick={() => setActiveTrailer({ 
                  title: `${selectedAnime.title} Trailer`, 
                  anime: selectedAnime 
                })}
                className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-2 transition-all"
              >
                <VideoOff className="w-4 h-4 text-rose-400" /> No Trailer Available
              </button>
            )}

            <button
              onClick={() => toggleFavorite(selectedAnime.id)}
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                fav ? 'bg-rose-600 border-rose-500 text-white' : 'bg-zinc-800 border-white/10 text-zinc-300 hover:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${fav ? 'fill-white' : ''}`} /> {fav ? 'Liked' : 'Like'}
            </button>

            <button
              onClick={() => toggleWatchLater(selectedAnime.id)}
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                watchLater ? 'bg-cyan-600 border-cyan-500 text-white' : 'bg-zinc-800 border-white/10 text-zinc-300 hover:text-white'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${watchLater ? 'fill-white' : ''}`} /> {watchLater ? 'In Queue' : 'Save'}
            </button>

            {/* Quick Anime Tracker Status Dropdown */}
            <div className="relative">
              <select
                value={tracking?.status || 'Watching'}
                onChange={(e) => {
                  updateAnimeTracking(selectedAnime.id, e.target.value as any, tracking?.progress || 1, selectedAnime.episodes || 12);
                  if (!watchLater) toggleWatchLater(selectedAnime.id);
                }}
                className="px-3 py-2.5 rounded-xl bg-zinc-800 border border-white/10 text-xs font-bold text-violet-300 focus:outline-none cursor-pointer"
              >
                <option value="Watching">🟢 Watching</option>
                <option value="Plan To Watch">📌 Plan To Watch</option>
                <option value="Completed">✅ Completed</option>
                <option value="On Hold">⏸️ On Hold</option>
                <option value="Dropped">🔴 Dropped</option>
              </select>
            </div>
          </div>

          <button
            onClick={() => {
              setIsRandomOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Dices className="w-4 h-4 text-amber-400" /> Surprise Me Similar 🎲
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-white/10 bg-zinc-950 px-6 gap-2 overflow-x-auto pt-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'overview' ? 'border-violet-500 text-white' : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('characters')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'characters' ? 'border-violet-500 text-white' : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Characters & Voice Actors
          </button>
          <button
            onClick={() => setActiveTab('recommendations')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'recommendations' ? 'border-violet-500 text-white' : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Similar Recommendations ({similarAnime.length})
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'reviews' ? 'border-violet-500 text-white' : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            User Reviews ({animeReviews.length})
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-6">
          
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Metadata Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-white/5">
                  <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Episodes</span>
                  <span className="text-sm font-bold text-white flex items-center gap-1.5 mt-0.5">
                    <Tv className="w-4 h-4 text-cyan-400" /> {selectedAnime.episodes || 'N/A'}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-white/5">
                  <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Studio</span>
                  <span className="text-sm font-bold text-white flex items-center gap-1.5 mt-0.5">
                    <Building2 className="w-4 h-4 text-purple-400" /> {selectedAnime.studio || 'Information unavailable'}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-white/5">
                  <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Status</span>
                  <span className="text-sm font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {selectedAnime.status || 'Information unavailable'}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-white/5">
                  <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Release Year</span>
                  <span className="text-sm font-bold text-white flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-4 h-4 text-amber-400" /> {selectedAnime.releaseYear || 'Information unavailable'}
                  </span>
                </div>
              </div>

              {/* Genres */}
              <div className="flex flex-wrap gap-1.5">
                {selectedAnime.genres?.map(g => (
                  <span key={g} className="px-3 py-1 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-300 border border-white/10">
                    {g}
                  </span>
                ))}
              </div>

              {/* Synopsis */}
              <div className="bg-zinc-900/60 p-5 rounded-2xl border border-white/5 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Synopsis</h3>
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">{selectedAnime.synopsis}</p>
              </div>

              {/* Gemini AI Actions */}
              <div className="bg-gradient-to-r from-purple-950/40 via-indigo-950/40 to-black p-5 rounded-2xl border border-purple-500/30 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" /> Gemini AI Deep Insights
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    gemini-3.6-flash
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleAiAction('summary')}
                    disabled={aiLoading}
                    className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 border border-white/10 flex items-center gap-1.5 transition-all"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-cyan-400" /> Spoiler-Free Summary
                  </button>
                  <button
                    onClick={() => handleAiAction('explain_ending')}
                    disabled={aiLoading}
                    className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 border border-white/10 flex items-center gap-1.5 transition-all"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Explain Lore & Ending
                  </button>
                  <button
                    onClick={() => handleAiAction('character_qa')}
                    disabled={aiLoading}
                    className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 border border-white/10 flex items-center gap-1.5 transition-all"
                  >
                    <Users className="w-3.5 h-3.5 text-purple-400" /> Character Power Scaling
                  </button>
                </div>

                {aiLoading && (
                  <div className="p-4 rounded-xl bg-black/60 border border-white/10 flex items-center gap-3">
                    <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-zinc-400 font-mono">Generating analysis...</span>
                  </div>
                )}

                {aiResult && (
                  <div className="p-4 rounded-xl bg-black/80 border border-purple-500/30 text-xs text-zinc-200 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                    {aiResult}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'characters' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-400" /> Main Characters & Voice Cast
              </h3>
              {selectedAnime.characters && selectedAnime.characters.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedAnime.characters.map((char) => (
                    <div key={char.id} className="p-3.5 rounded-2xl bg-zinc-900/80 border border-white/10 flex gap-3 items-center">
                      <img src={char.image} alt={char.name} className="w-14 h-16 object-cover rounded-xl bg-black shrink-0" />
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-white line-clamp-1">{char.name}</h4>
                        <span className="text-[10px] font-bold text-violet-400 block">{char.role}</span>
                        {char.voiceActor && (
                          <p className="text-[10px] text-zinc-400 mt-1 line-clamp-1">
                            VA: <span className="text-zinc-200 font-medium">{char.voiceActor.name}</span> ({char.voiceActor.language})
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 italic py-6">Detailed character records are archived in Character Vault tab.</p>
              )}
            </div>
          )}

          {activeTab === 'recommendations' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" /> If you like {selectedAnime.title}, try these:
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {similarAnime.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedAnime(item)}
                    className="group cursor-pointer rounded-2xl bg-zinc-900/80 border border-white/10 p-2 space-y-2 hover:border-violet-500/40 transition-all"
                  >
                    <img src={item.poster} alt={item.title} className="w-full h-40 object-cover rounded-xl bg-black" />
                    <h5 className="text-xs font-bold text-white line-clamp-1 group-hover:text-violet-300">{item.title}</h5>
                    <span className="text-[10px] text-amber-400 font-bold flex items-center gap-1">
                      <Star className="w-2.5 h-2.5 fill-amber-400" /> {item.rating.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-6">
              {/* Write Review Form */}
              <form onSubmit={handlePostReview} className="p-4 rounded-2xl bg-zinc-900/80 border border-white/10 space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Leave a Community Review</h4>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-zinc-400">Score:</span>
                  <select
                    value={newRating}
                    onChange={(e) => setNewRating(Number(e.target.value))}
                    className="px-3 py-1.5 rounded-lg bg-zinc-800 text-amber-400 font-bold text-xs border border-white/10"
                  >
                    {[10, 9.5, 9, 8.5, 8, 7.5, 7, 6, 5].map(s => (
                      <option key={s} value={s}>★ {s}</option>
                    ))}
                  </select>
                </div>
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder={`What did you think of ${selectedAnime.title}? Write your review...`}
                  className="w-full p-3 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white focus:outline-none focus:border-violet-500 h-20"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Post Review
                </button>
              </form>

              {/* Reviews List */}
              <div className="space-y-3">
                {animeReviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={rev.userAvatar} alt={rev.userName} className="w-6 h-6 rounded-full object-cover" />
                        <span className="text-xs font-bold text-white">{rev.userName}</span>
                      </div>
                      <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400" /> {rev.rating} / 10
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
