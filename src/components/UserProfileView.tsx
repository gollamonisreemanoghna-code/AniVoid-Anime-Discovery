import React, { useState, useRef } from 'react';
import { 
  User, 
  Heart, 
  Bookmark, 
  Tv, 
  CheckCircle2, 
  MessageSquare, 
  Sparkles, 
  Edit3, 
  History, 
  Star, 
  Save, 
  Upload, 
  Plus, 
  ShieldAlert,
  Sparkle,
  X
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';
import { MOCK_ANIME_LIST } from '../data/mockAnime';
import { GENRES_LIST } from './SearchAndFilters';
import { animeApi } from '../services/animeApi';
import { SmartRecommendationsSection } from './SmartRecommendationsSection';

export const UserProfileView: React.FC = () => {
  const { 
    userProfile, 
    updateUserProfile, 
    favorites, 
    watchLater, 
    recentlyViewed, 
    animeTracking, 
    userReviews, 
    themeSettings,
    setSelectedAnime
  } = useStore();

  const accent = getAccentClasses(themeSettings.accent);

  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(userProfile.username);
  const [bio, setBio] = useState(userProfile.bio);
  const [avatar, setAvatar] = useState(userProfile.avatar);
  const [selectedGenres, setSelectedGenres] = useState<string[]>(userProfile.favoriteGenres);
  const [activeTab, setActiveTab] = useState<'history' | 'liked' | 'watchlist' | 'reviews'>('history');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveProfile = () => {
    updateUserProfile({
      username: username.trim(),
      bio: bio.trim(),
      avatar,
      favoriteGenres: selectedGenres,
    });
    setIsEditing(false);
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAvatar(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleGenre = (g: string) => {
    if (selectedGenres.includes(g)) {
      setSelectedGenres(selectedGenres.filter(item => item !== g));
    } else {
      setSelectedGenres([...selectedGenres, g]);
    }
  };

  // Stats calculation
  const trackingValues = Object.values(animeTracking);
  const currentlyWatchingCount = trackingValues.filter(t => t.status === 'Watching').length;
  const completedCount = trackingValues.filter(t => t.status === 'Completed').length;

  // Resolve anime objects from loaded/mock registry
  const allLoaded = animeApi.getAllLoadedAnime();
  const recentAnime = allLoaded.filter(a => recentlyViewed.includes(a.id));
  const likedAnime = allLoaded.filter(a => favorites.includes(a.id));
  const watchlistAnime = allLoaded.filter(a => watchLater.includes(a.id));

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto pb-12">
      {/* Profile Header Banner */}
      <div className="relative rounded-3xl bg-zinc-950/80 border border-white/10 p-6 sm:p-10 shadow-2xl backdrop-blur-2xl overflow-hidden">
        {/* Glowing backdrop */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-center md:items-start gap-6">
          {/* Avatar Area */}
          <div className="relative group shrink-0">
            {userProfile.avatar ? (
              <img
                src={userProfile.avatar}
                alt={userProfile.username || 'User Avatar'}
                className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl object-cover border-2 border-violet-500/40 shadow-2xl bg-zinc-900"
              />
            ) : (
              /* Neutral Empty Avatar Placeholder */
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-zinc-900/90 border-2 border-dashed border-white/20 flex flex-col items-center justify-center text-zinc-500 shadow-2xl">
                <User className="w-12 h-12 text-zinc-600 mb-1" />
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">No Photo</span>
              </div>
            )}
          </div>

          {/* Profile Info */}
          <div className="flex-1 text-center md:text-left space-y-3 min-w-0">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                {/* Username Display or Empty Prompt */}
                {userProfile.username ? (
                  <h2 className="text-2xl sm:text-3xl font-black text-white font-sans flex items-center justify-center md:justify-start gap-2">
                    {userProfile.username} <Sparkles className="w-5 h-5 text-amber-400" />
                  </h2>
                ) : (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-xl sm:text-2xl font-bold text-zinc-500 italic hover:text-violet-300 transition-colors flex items-center justify-center md:justify-start gap-2"
                  >
                    Add your name <Plus className="w-4 h-4" />
                  </button>
                )}

                {/* Bio Display or Empty Prompt */}
                {userProfile.bio ? (
                  <p className="text-xs sm:text-sm text-zinc-300 max-w-xl">
                    {userProfile.bio}
                  </p>
                ) : (
                  <p className="text-xs text-zinc-500 italic">
                    Add a bio to tell others about yourself
                  </p>
                )}
              </div>

              <button
                onClick={() => setIsEditing(!isEditing)}
                className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 text-xs font-bold transition-all flex items-center justify-center gap-2 self-center md:self-start shadow-lg"
              >
                <Edit3 className="w-4 h-4" /> {isEditing ? 'Cancel Edit' : 'Edit Profile'}
              </button>
            </div>

            {/* Favorite Genres Tags or Empty Prompt */}
            <div className="pt-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1.5">
                Favorite Genres:
              </span>
              {userProfile.favoriteGenres && userProfile.favoriteGenres.length > 0 ? (
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5">
                  {userProfile.favoriteGenres.map(g => (
                    <span key={g} className="px-2.5 py-1 rounded-lg text-xs font-bold bg-violet-500/15 text-violet-300 border border-violet-500/30">
                      {g}
                    </span>
                  ))}
                </div>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-xs text-violet-400 hover:text-violet-300 font-medium underline flex items-center gap-1 mx-auto md:mx-0"
                >
                  Select your favorite genres
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Edit Form Drawer */}
        {isEditing && (
          <div className="mt-8 pt-6 border-t border-white/10 space-y-4 animate-fadeIn bg-zinc-900/60 p-6 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Edit Profile Details</h4>
              <button onClick={() => setIsEditing(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Your Name / Handle</label>
                <input
                  type="text"
                  placeholder="e.g. Kai, Spike, Mikasa"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-white text-xs focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">Profile Image</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Image URL or upload below..."
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-white text-xs focus:outline-none focus:border-violet-500"
                  />
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleAvatarFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 border border-white/10 flex items-center gap-1.5 shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload
                  </button>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-zinc-400 block mb-1">Bio / About You</label>
                <textarea
                  placeholder="Tell the community about your favorite anime, manga or watch history..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-white text-xs focus:outline-none focus:border-violet-500 h-20 resize-none"
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="text-xs text-zinc-400 block">Select Favorite Genres</label>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-3 bg-zinc-950 rounded-xl border border-white/10">
                  {GENRES_LIST.filter(g => g !== 'All').map(g => {
                    const isSel = selectedGenres.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => toggleGenre(g)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                          isSel ? 'bg-violet-600 border-violet-500 text-white' : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {g} {isSel && '✓'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={handleSaveProfile}
                className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-lg shadow-violet-600/30 flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Save Profile
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Stats Counters Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-rose-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Liked Anime</span>
            <Heart className="w-4 h-4 fill-rose-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-white">{favorites.length}</span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-cyan-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Saved Queue</span>
            <Bookmark className="w-4 h-4 fill-cyan-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-white">{watchLater.length}</span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Watching</span>
            <Tv className="w-4 h-4 text-amber-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-white">{currentlyWatchingCount}</span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-white">{completedCount}</span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-2 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-purple-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Reviews</span>
            <MessageSquare className="w-4 h-4 text-purple-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-white">{userReviews.length}</span>
        </div>
      </div>

      {/* Activity History Tabs */}
      <div className="space-y-4">
        <div className="flex border-b border-white/10 gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'history' ? `${accent.activeTab} border` : 'text-zinc-400 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" /> Recently Viewed ({recentAnime.length})
          </button>
          <button
            onClick={() => setActiveTab('liked')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'liked' ? `${accent.activeTab} border` : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Heart className="w-4 h-4 text-rose-400" /> Liked Favorites ({likedAnime.length})
          </button>
          <button
            onClick={() => setActiveTab('watchlist')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'watchlist' ? `${accent.activeTab} border` : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Bookmark className="w-4 h-4 text-cyan-400" /> Watchlist ({watchlistAnime.length})
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'reviews' ? `${accent.activeTab} border` : 'text-zinc-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-purple-400" /> Posted Reviews ({userReviews.length})
          </button>
        </div>

        {/* Tab Content Display */}
        <div className="min-h-[160px]">
          {activeTab === 'history' && (
            recentAnime.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {recentAnime.map(a => (
                  <div
                    key={a.id}
                    onClick={() => setSelectedAnime(a)}
                    className="group cursor-pointer rounded-2xl bg-zinc-950/80 border border-white/10 p-2 space-y-2 hover:border-violet-500/40 transition-all"
                  >
                    <img src={a.poster} alt={a.title} className="w-full h-40 object-cover rounded-xl bg-black" />
                    <h5 className="text-xs font-bold text-white line-clamp-1 group-hover:text-violet-300">{a.title}</h5>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center rounded-2xl bg-zinc-950/60 border border-white/5 space-y-1">
                <p className="text-xs text-zinc-400">No recently viewed anime recorded yet.</p>
                <p className="text-[11px] text-zinc-600">Start browsing catalog or search to build your viewing history.</p>
              </div>
            )
          )}

          {activeTab === 'liked' && (
            likedAnime.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {likedAnime.map(a => (
                  <div
                    key={a.id}
                    onClick={() => setSelectedAnime(a)}
                    className="group cursor-pointer rounded-2xl bg-zinc-950/80 border border-white/10 p-2 space-y-2 hover:border-violet-500/40 transition-all"
                  >
                    <img src={a.poster} alt={a.title} className="w-full h-40 object-cover rounded-xl bg-black" />
                    <h5 className="text-xs font-bold text-white line-clamp-1 group-hover:text-violet-300">{a.title}</h5>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center rounded-2xl bg-zinc-950/60 border border-white/5 space-y-1">
                <p className="text-xs text-zinc-400">No liked favorites saved yet.</p>
                <p className="text-[11px] text-zinc-600">Click the heart icon on any anime card to save to favorites.</p>
              </div>
            )
          )}

          {activeTab === 'watchlist' && (
            watchlistAnime.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {watchlistAnime.map(a => (
                  <div
                    key={a.id}
                    onClick={() => setSelectedAnime(a)}
                    className="group cursor-pointer rounded-2xl bg-zinc-950/80 border border-white/10 p-2 space-y-2 hover:border-violet-500/40 transition-all"
                  >
                    <img src={a.poster} alt={a.title} className="w-full h-40 object-cover rounded-xl bg-black" />
                    <h5 className="text-xs font-bold text-white line-clamp-1 group-hover:text-violet-300">{a.title}</h5>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center rounded-2xl bg-zinc-950/60 border border-white/5 space-y-1">
                <p className="text-xs text-zinc-400">Your watchlist queue is empty.</p>
                <p className="text-[11px] text-zinc-600">Click the bookmark icon on any anime card to add it to your queue.</p>
              </div>
            )
          )}

          {activeTab === 'reviews' && (
            userReviews.length > 0 ? (
              <div className="space-y-3">
                {userReviews.map(rev => (
                  <div key={rev.id} className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <h5 className="text-sm font-bold text-white">{rev.animeTitle}</h5>
                      <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400" /> {rev.rating}/10
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 italic">"{rev.comment}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center rounded-2xl bg-zinc-950/60 border border-white/5 space-y-1">
                <p className="text-xs text-zinc-400">No posted user reviews yet.</p>
                <p className="text-[11px] text-zinc-600">Review titles from the anime detail modal.</p>
              </div>
            )
          )}
        </div>
      </div>

      {/* Integrated Smart Recommendations Section */}
      <SmartRecommendationsSection />
    </div>
  );
};
