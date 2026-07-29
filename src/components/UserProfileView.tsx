import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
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
  X,
  Camera,
  Trash2,
  RotateCcw,
  Palette,
  Check,
  Clapperboard,
  Film,
  Sparkle,
  Image as ImageIcon,
  Loader2
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';
import { GENRES_LIST } from './SearchAndFilters';
import { animeApi } from '../services/animeApi';
import { SmartRecommendationsSection } from './SmartRecommendationsSection';
import { AccentTheme } from '../types';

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
    updateThemeSettings,
    setSelectedAnime,
    addToast
  } = useStore();

  const accent = getAccentClasses(themeSettings.accent);

  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(userProfile.username || '');
  const [bio, setBio] = useState(userProfile.bio || '');
  const [avatar, setAvatar] = useState(userProfile.avatar || '');
  const [favoriteCharacter, setFavoriteCharacter] = useState(userProfile.favoriteCharacter || '');
  const [selectedGenres, setSelectedGenres] = useState<string[]>(userProfile.favoriteGenres || []);
  const [selectedAnimeIds, setSelectedAnimeIds] = useState<string[]>(userProfile.favoriteAnime || []);
  const [selectedAccent, setSelectedAccent] = useState<AccentTheme>(themeSettings.accent);

  const [activeTab, setActiveTab] = useState<'history' | 'liked' | 'watchlist' | 'reviews'>('history');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allLoadedAnime = animeApi.getAllLoadedAnime();

  // Check if profile is empty
  const isProfileEmpty = !userProfile.username && !userProfile.avatar && !userProfile.bio && userProfile.favoriteGenres.length === 0 && (!userProfile.favoriteAnime || userProfile.favoriteAnime.length === 0);

  // Sync state when entering edit mode
  const handleOpenEdit = () => {
    setUsername(userProfile.username || '');
    setBio(userProfile.bio || '');
    setAvatar(userProfile.avatar || '');
    setFavoriteCharacter(userProfile.favoriteCharacter || '');
    setSelectedGenres(userProfile.favoriteGenres || []);
    setSelectedAnimeIds(userProfile.favoriteAnime || []);
    setSelectedAccent(themeSettings.accent);
    setIsEditing(true);
  };

  const handleSaveProfile = () => {
    updateUserProfile({
      username: username.trim(),
      bio: bio.trim(),
      avatar: avatar,
      favoriteGenres: selectedGenres,
      favoriteAnime: selectedAnimeIds,
      favoriteCharacter: favoriteCharacter.trim(),
    });

    if (selectedAccent !== themeSettings.accent) {
      updateThemeSettings({ accent: selectedAccent });
    }

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);

    addToast({
      title: '✨ Profile Updated!',
      description: 'Your anime identity and preferences have been saved locally.',
      type: 'success'
    });

    setIsEditing(false);
  };

  const handleResetProfile = () => {
    setUsername('');
    setBio('');
    setAvatar('');
    setFavoriteCharacter('');
    setSelectedGenres([]);
    setSelectedAnimeIds([]);
    updateUserProfile({
      username: '',
      avatar: '',
      bio: '',
      favoriteGenres: [],
      favoriteAnime: [],
      favoriteCharacter: '',
    });
    addToast({
      title: 'Profile Cleared',
      description: 'Profile fields have been reset.',
      type: 'info'
    });
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      addToast({
        title: 'Invalid File',
        description: 'Please upload an image file (JPG, PNG, WEBP).',
        type: 'info'
      });
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      setTimeout(() => {
        if (event.target?.result) {
          setAvatar(event.target.result as string);
          setIsUploading(false);
          addToast({
            title: '📷 Photo Uploaded',
            description: 'New profile image set! Save changes to finalize.',
            type: 'info'
          });
        }
      }, 300);
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleRemovePhoto = () => {
    setAvatar('');
    addToast({
      title: 'Photo Removed',
      description: 'Profile picture cleared.',
      type: 'info'
    });
  };

  const toggleGenre = (g: string) => {
    if (selectedGenres.includes(g)) {
      setSelectedGenres(selectedGenres.filter(item => item !== g));
    } else {
      setSelectedGenres([...selectedGenres, g]);
    }
  };

  const toggleFavoriteAnime = (id: string) => {
    if (selectedAnimeIds.includes(id)) {
      setSelectedAnimeIds(selectedAnimeIds.filter(item => item !== id));
    } else {
      setSelectedAnimeIds([...selectedAnimeIds, id]);
    }
  };

  // Stats calculations
  const trackingValues = Object.values(animeTracking);
  const currentlyWatchingCount = trackingValues.filter(t => t.status === 'Watching').length;
  const completedCount = trackingValues.filter(t => t.status === 'Completed').length;

  const recentAnime = allLoadedAnime.filter(a => recentlyViewed.includes(a.id));
  const likedAnime = allLoadedAnime.filter(a => favorites.includes(a.id));
  const watchlistAnime = allLoadedAnime.filter(a => watchLater.includes(a.id));
  const favAnimeObjects = allLoadedAnime.filter(a => (userProfile.favoriteAnime || []).includes(a.id));

  const accentOptions: { id: AccentTheme; label: string; colorClass: string }[] = [
    { id: 'violet', label: 'Violet Glow', colorClass: 'bg-violet-500' },
    { id: 'cyan', label: 'Neon Cyan', colorClass: 'bg-cyan-400' },
    { id: 'purple', label: 'Royal Purple', colorClass: 'bg-purple-500' },
    { id: 'crimson', label: 'Rose Crimson', colorClass: 'bg-rose-500' },
    { id: 'emerald', label: 'Emerald Jade', colorClass: 'bg-emerald-400' },
    { id: 'gold', label: 'Amber Gold', colorClass: 'bg-amber-400' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="space-y-8 max-w-6xl mx-auto pb-16 px-2 sm:px-4"
    >
      {/* Hidden File Input for Image Upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleAvatarFileChange}
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
      />

      {/* Main Profile Card Header */}
      <motion.div 
        layout
        className="relative rounded-3xl bg-zinc-950/85 border border-white/10 p-6 sm:p-10 shadow-2xl backdrop-blur-2xl overflow-hidden"
      >
        {/* Background Radial Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <AnimatePresence mode="wait">
          {!isEditing ? (
            /* VIEW MODE */
            <motion.div
              key="view-mode"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="relative space-y-6"
            >
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8">
                {/* Profile Photo Avatar / Placeholder */}
                <div className="relative group shrink-0">
                  <motion.div 
                    whileHover={{ scale: 1.04 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className="relative"
                  >
                    {userProfile.avatar ? (
                      <img
                        src={userProfile.avatar}
                        alt={userProfile.username || 'User Avatar'}
                        className="w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover border-2 border-violet-500/50 shadow-2xl bg-zinc-900 ring-4 ring-violet-500/20"
                      />
                    ) : (
                      /* Empty Avatar Placeholder with Glass Glow */
                      <div 
                        onClick={handleOpenEdit}
                        className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-zinc-900/90 border-2 border-dashed border-white/20 flex flex-col items-center justify-center text-zinc-400 shadow-2xl cursor-pointer hover:border-violet-500/60 hover:text-violet-300 transition-all duration-300 group"
                      >
                        <Camera className="w-10 h-10 text-zinc-500 group-hover:text-violet-400 group-hover:scale-110 transition-all duration-300 mb-1" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 group-hover:text-violet-300">Upload Photo</span>
                      </div>
                    )}
                  </motion.div>
                </div>

                {/* Profile Information Overview */}
                <div className="flex-1 text-center md:text-left space-y-3 min-w-0">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      {/* Name or Empty Prompt */}
                      {userProfile.username ? (
                        <h2 className="text-2xl sm:text-4xl font-black text-white font-sans flex items-center justify-center md:justify-start gap-2 tracking-tight">
                          {userProfile.username} <Sparkles className="w-5 h-5 text-amber-400" />
                        </h2>
                      ) : (
                        <button
                          onClick={handleOpenEdit}
                          className="text-xl sm:text-2xl font-bold text-zinc-500 hover:text-violet-300 italic transition-colors flex items-center justify-center md:justify-start gap-2 mx-auto md:mx-0 group"
                        >
                          Add your name <Plus className="w-4 h-4 text-violet-400 group-hover:scale-125 transition-transform" />
                        </button>
                      )}

                      {/* Bio or Empty Prompt */}
                      {userProfile.bio ? (
                        <p className="text-xs sm:text-sm text-zinc-300 max-w-xl leading-relaxed">
                          {userProfile.bio}
                        </p>
                      ) : (
                        <p className="text-xs text-zinc-500 italic">
                          Add something about yourself
                        </p>
                      )}

                      {/* Favorite Character */}
                      {userProfile.favoriteCharacter && (
                        <p className="text-xs text-amber-300/90 font-medium pt-0.5">
                          Favorite Character: <span className="font-bold text-amber-300">{userProfile.favoriteCharacter}</span>
                        </p>
                      )}
                    </div>

                    {/* Edit Profile Button */}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleOpenEdit}
                      className="px-5 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-white/10 text-xs font-bold transition-all flex items-center justify-center gap-2 self-center md:self-start shadow-xl shrink-0 group"
                    >
                      <Edit3 className="w-4 h-4 text-violet-400 group-hover:rotate-12 transition-transform" /> Edit Profile
                    </motion.button>
                  </div>

                  {/* Favorite Genres Chips */}
                  <div className="pt-2 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                      Favorite Genres:
                    </span>
                    {userProfile.favoriteGenres && userProfile.favoriteGenres.length > 0 ? (
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5">
                        {userProfile.favoriteGenres.map(g => (
                          <span key={g} className="px-3 py-1 rounded-lg text-xs font-bold bg-violet-500/15 text-violet-300 border border-violet-500/30 shadow-sm">
                            {g}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <button
                        onClick={handleOpenEdit}
                        className="text-xs text-zinc-500 hover:text-violet-400 font-medium italic underline flex items-center gap-1 mx-auto md:mx-0"
                      >
                        Choose your favorite genres
                      </button>
                    )}
                  </div>

                  {/* Favorite Anime Titles */}
                  {favAnimeObjects.length > 0 && (
                    <div className="pt-2 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                        Favorite Anime:
                      </span>
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5">
                        {favAnimeObjects.map(a => (
                          <button
                            key={a.id}
                            onClick={() => setSelectedAnime(a)}
                            className="px-3 py-1 rounded-lg text-xs font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 hover:border-indigo-400 transition-all"
                          >
                            ⭐ {a.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Empty Profile Banner Prompt */}
              {isProfileEmpty && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 p-6 rounded-2xl bg-gradient-to-r from-violet-900/30 via-zinc-900/80 to-blue-900/30 border border-violet-500/20 text-center space-y-2 backdrop-blur-xl"
                >
                  <h4 className="text-base font-bold text-white flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400" /> Create Your Anime Identity
                  </h4>
                  <p className="text-xs text-zinc-400 max-w-lg mx-auto">
                    Your profile is currently empty. Add your display name, upload a photo, write a bio, and choose your top genres!
                  </p>
                  <button
                    onClick={handleOpenEdit}
                    className="mt-2 px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs transition-all shadow-lg shadow-violet-600/30"
                  >
                    Set Up Profile Now
                  </button>
                </motion.div>
              )}
            </motion.div>
          ) : (
            /* EDIT MODE */
            <motion.div
              key="edit-mode"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-lg font-black text-white font-sans uppercase tracking-wider flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-violet-400" /> Edit Anime Profile
                </h3>
                <button 
                  onClick={() => setIsEditing(false)} 
                  className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Avatar Upload Dropzone Area */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">Profile Image</label>
                <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-2xl bg-zinc-900/70 border border-white/5">
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative w-28 h-28 rounded-full border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all duration-300 overflow-hidden group shrink-0 ${
                      isDragging ? 'border-violet-400 bg-violet-500/20 scale-105' : 'border-white/20 bg-zinc-950 hover:border-violet-500/60'
                    }`}
                  >
                    {isUploading ? (
                      <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
                    ) : avatar ? (
                      <>
                        <img src={avatar} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-bold">
                          <Camera className="w-6 h-6 mb-1 text-violet-400" />
                          <span>Change</span>
                        </div>
                      </>
                    ) : (
                      <div className="text-center p-2 text-zinc-500 group-hover:text-violet-300">
                        <Camera className="w-8 h-8 mx-auto mb-1 text-zinc-600 group-hover:text-violet-400 group-hover:scale-110 transition-all" />
                        <span className="text-[10px] font-bold uppercase block">Upload</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 text-center sm:text-left flex-1">
                    <p className="text-xs text-zinc-300 font-medium">
                      Drag & drop an image or click to choose a file.
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Supports PNG, JPG, or WEBP. Saved locally in browser storage.
                    </p>

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-violet-600/20"
                      >
                        <Upload className="w-3.5 h-3.5" /> Select File
                      </button>

                      {avatar && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove Photo
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Input Fields Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1 font-bold">Display Name</label>
                  <input
                    type="text"
                    placeholder="Enter your name or handle..."
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-white text-xs font-bold focus:outline-none focus:border-violet-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs text-zinc-400 block mb-1 font-bold">Favorite Character</label>
                  <input
                    type="text"
                    placeholder="e.g. Gojo Satoru, Levi Ackerman, Mikasa..."
                    value={favoriteCharacter}
                    onChange={(e) => setFavoriteCharacter(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-white text-xs focus:outline-none focus:border-violet-500 transition-colors"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs text-zinc-400 block mb-1 font-bold">Bio / About You</label>
                  <textarea
                    placeholder="Tell others about your favorite anime genres, manga series, or watching habits..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-white text-xs focus:outline-none focus:border-violet-500 h-20 resize-none transition-colors"
                  />
                </div>

                {/* Theme Accent Color Selection */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="text-xs text-zinc-400 block font-bold flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-violet-400" /> Interface Accent Theme
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {accentOptions.map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedAccent(opt.id)}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                          selectedAccent === opt.id 
                            ? 'bg-zinc-800 border-white/40 text-white shadow-lg' 
                            : 'bg-zinc-950 border-white/10 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <span className={`w-3 h-3 rounded-full ${opt.colorClass}`} />
                        <span className="truncate">{opt.label.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Multi-Select Favorite Genres */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="text-xs text-zinc-400 block font-bold">Favorite Genres (Select multiple)</label>
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-3 bg-zinc-950 rounded-xl border border-white/10">
                    {GENRES_LIST.filter(g => g !== 'All').map(g => {
                      const isSel = selectedGenres.includes(g);
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => toggleGenre(g)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                            isSel ? 'bg-violet-600 border-violet-500 text-white shadow-md' : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {g} {isSel && '✓'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Multi-Select Favorite Anime */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="text-xs text-zinc-400 block font-bold">Select Favorite Anime Titles</label>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-3 bg-zinc-950 rounded-xl border border-white/10">
                    {allLoadedAnime.map(a => {
                      const isSel = selectedAnimeIds.includes(a.id);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => toggleFavoriteAnime(a.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                            isSel ? 'bg-indigo-600 border-indigo-500 text-white shadow-md' : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {a.title} {isSel && '⭐'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-between border-t border-white/10">
                <button
                  type="button"
                  onClick={handleResetProfile}
                  className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white text-xs font-bold border border-white/10 transition-all flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Profile
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-bold border border-white/10 transition-all"
                  >
                    Cancel
                  </button>

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleSaveProfile}
                    className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-lg shadow-violet-600/30 flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" /> Save Profile
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Stats Counters Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
        <motion.div 
          whileHover={{ y: -3 }}
          className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-2 shadow-lg"
        >
          <div className="flex items-center justify-between text-rose-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">❤️ Liked</span>
            <Heart className="w-4 h-4 fill-rose-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-white">{favorites.length}</span>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-2 shadow-lg"
        >
          <div className="flex items-center justify-between text-cyan-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">🔖 Saved</span>
            <Bookmark className="w-4 h-4 fill-cyan-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-white">{watchLater.length}</span>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-2 shadow-lg"
        >
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">📺 Watching</span>
            <Tv className="w-4 h-4 text-amber-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-white">{currentlyWatchingCount}</span>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-2 shadow-lg"
        >
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">✅ Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-white">{completedCount}</span>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-2 col-span-2 sm:col-span-1 shadow-lg"
        >
          <div className="flex items-center justify-between text-purple-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">💬 Reviews</span>
            <MessageSquare className="w-4 h-4 text-purple-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-white">{userReviews.length}</span>
        </motion.div>
      </div>

      {/* Activity History Tabs */}
      <div className="space-y-4">
        <div className="flex border-b border-white/10 gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'history' ? `${accent.activeTab} border shadow-lg` : 'text-zinc-400 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" /> Recently Viewed ({recentAnime.length})
          </button>
          <button
            onClick={() => setActiveTab('liked')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'liked' ? `${accent.activeTab} border shadow-lg` : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Heart className="w-4 h-4 text-rose-400" /> Liked Favorites ({likedAnime.length})
          </button>
          <button
            onClick={() => setActiveTab('watchlist')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'watchlist' ? `${accent.activeTab} border shadow-lg` : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Bookmark className="w-4 h-4 text-cyan-400" /> Watchlist ({watchlistAnime.length})
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'reviews' ? `${accent.activeTab} border shadow-lg` : 'text-zinc-400 hover:text-white'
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
                  <motion.div
                    whileHover={{ y: -4 }}
                    key={a.id}
                    onClick={() => setSelectedAnime(a)}
                    className="group cursor-pointer rounded-2xl bg-zinc-950/80 border border-white/10 p-2 space-y-2 hover:border-violet-500/40 transition-all shadow-md"
                  >
                    <img src={a.poster} alt={a.title} className="w-full h-40 object-cover rounded-xl bg-black" />
                    <h5 className="text-xs font-bold text-white line-clamp-1 group-hover:text-violet-300">{a.title}</h5>
                  </motion.div>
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
                  <motion.div
                    whileHover={{ y: -4 }}
                    key={a.id}
                    onClick={() => setSelectedAnime(a)}
                    className="group cursor-pointer rounded-2xl bg-zinc-950/80 border border-white/10 p-2 space-y-2 hover:border-violet-500/40 transition-all shadow-md"
                  >
                    <img src={a.poster} alt={a.title} className="w-full h-40 object-cover rounded-xl bg-black" />
                    <h5 className="text-xs font-bold text-white line-clamp-1 group-hover:text-violet-300">{a.title}</h5>
                  </motion.div>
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
                  <motion.div
                    whileHover={{ y: -4 }}
                    key={a.id}
                    onClick={() => setSelectedAnime(a)}
                    className="group cursor-pointer rounded-2xl bg-zinc-950/80 border border-white/10 p-2 space-y-2 hover:border-violet-500/40 transition-all shadow-md"
                  >
                    <img src={a.poster} alt={a.title} className="w-full h-40 object-cover rounded-xl bg-black" />
                    <h5 className="text-xs font-bold text-white line-clamp-1 group-hover:text-violet-300">{a.title}</h5>
                  </motion.div>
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
                  <div key={rev.id} className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-2 shadow-md">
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
    </motion.div>
  );
};
