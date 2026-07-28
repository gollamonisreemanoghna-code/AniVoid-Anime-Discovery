import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { WallpaperItem } from '../types';
import { Download, Heart, Eye, Sparkles, Filter, Check, Image as ImageIcon } from 'lucide-react';
import confetti from 'canvas-confetti';

const MOCK_WALLPAPERS: WallpaperItem[] = [
  {
    id: 'wall-1',
    title: 'Monarch of Shadows - Sung Jinwoo',
    animeTitle: 'Solo Leveling',
    category: '4K',
    resolution: '3840 x 2160',
    imageUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1600&auto=format&fit=crop',
    downloads: 14200,
    likes: 8900,
    tags: ['Jinwoo', 'Shadow Army', 'Dark', 'Neon Violet'],
  },
  {
    id: 'wall-2',
    title: 'Starry Sky of Endless Journey',
    animeTitle: 'Frieren: Beyond Journey\'s End',
    category: 'Desktop',
    resolution: '2560 x 1440',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1600&auto=format&fit=crop',
    downloads: 18900,
    likes: 12400,
    tags: ['Magic', 'Stars', 'Frieren', 'Aesthetic'],
  },
  {
    id: 'wall-3',
    title: 'Domain Expansion: Infinite Void',
    animeTitle: 'Jujutsu Kaisen',
    category: '4K',
    resolution: '3840 x 2160',
    imageUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=1600&auto=format&fit=crop',
    downloads: 25400,
    likes: 19800,
    tags: ['Gojo', 'Limitless', 'Domain Expansion'],
  },
  {
    id: 'wall-4',
    title: 'Night in Night City',
    animeTitle: 'Cyberpunk: Edgerunners',
    category: 'Ultra-wide',
    resolution: '3440 x 1440',
    imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?q=80&w=1600&auto=format&fit=crop',
    downloads: 11200,
    likes: 7600,
    tags: ['Cyberpunk', 'David', 'Lucy', 'Neon'],
  },
  {
    id: 'wall-5',
    title: 'Hinokami Kagura Flame Dance',
    animeTitle: 'Demon Slayer',
    category: 'Mobile',
    resolution: '1080 x 2400',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1600&auto=format&fit=crop',
    downloads: 21300,
    likes: 15100,
    tags: ['Tanjiro', 'Fire', 'Sword', 'Crimson'],
  },
  {
    id: 'wall-6',
    title: 'Freedom Beyond the Walls',
    animeTitle: 'Attack on Titan',
    category: 'Ultra-wide',
    resolution: '3440 x 1440',
    imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1600&auto=format&fit=crop',
    downloads: 31000,
    likes: 22400,
    tags: ['Eren', 'Scout Regiment', 'Walls'],
  },
  {
    id: 'wall-7',
    title: 'The Golden Thousand Sunny',
    animeTitle: 'One Piece',
    category: 'Aesthetic',
    resolution: '2560 x 1440',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1600&auto=format&fit=crop',
    downloads: 16800,
    likes: 11200,
    tags: ['Luffy', 'Ocean', 'Straw Hats', 'Sunset'],
  },
  {
    id: 'wall-8',
    title: 'Chainsaw Devil Unleashed',
    animeTitle: 'Chainsaw Man',
    category: 'Mobile',
    resolution: '1080 x 2400',
    imageUrl: 'https://images.unsplash.com/photo-1563089145-599997674d42?q=80&w=1600&auto=format&fit=crop',
    downloads: 14900,
    likes: 9800,
    tags: ['Denji', 'Chainsaw', 'Gore', 'Red'],
  }
];

export const WallpaperGallery: React.FC = () => {
  const { addToast, unlockAchievement } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [search, setSearch] = useState<string>('');
  const [selectedWallpaper, setSelectedWallpaper] = useState<WallpaperItem | null>(null);
  const [likedIds, setLikedIds] = useState<string[]>([]);

  const categories = ['All', '4K', 'Desktop', 'Mobile', 'Ultra-wide', 'Aesthetic'];

  const filteredWallpapers = MOCK_WALLPAPERS.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.animeTitle.toLowerCase().includes(search.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleDownload = (wallpaper: WallpaperItem) => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });

    addToast({
      title: '🖼️ Ultra-HD Wallpaper Downloaded',
      description: `Saved "${wallpaper.title}" in ${wallpaper.resolution} resolution.`,
      type: 'success',
    });

    unlockAchievement('art_collector');

    // Trigger fake browser download link
    const link = document.createElement('a');
    link.href = wallpaper.imageUrl;
    link.download = `${wallpaper.title.replace(/\s+/g, '_')}_4K.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="relative rounded-3xl p-6 sm:p-10 mb-8 overflow-hidden bg-gradient-to-r from-violet-950/80 via-black to-blue-950/80 border border-white/10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-violet-600/30 text-violet-300 border border-violet-500/40 inline-flex items-center gap-1.5 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" /> ULTRA HD ARTWORK
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-3 font-sans">
            Wallpaper Hub
          </h1>
          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
            Discover and download hand-crafted 4K desktop, mobile, and ultrawide anime artwork. Free to download for your personal setup!
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
        {/* Category Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-violet-600 text-white shadow-[0_0_15px_rgba(139,92,246,0.5)]'
                  : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative max-w-xs w-full">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search wallpapers or anime..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-violet-500/50"
          />
          <Filter className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredWallpapers.map((item) => {
          const isLiked = likedIds.includes(item.id);

          return (
            <div
              key={item.id}
              onClick={() => {
                setSelectedWallpaper(item);
                unlockAchievement('art_collector');
              }}
              className="group relative rounded-2xl overflow-hidden bg-white/5 border border-white/10 hover:border-violet-500/50 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_0_25px_rgba(139,92,246,0.25)] cursor-pointer"
            >
              <div className="aspect-[16/10] overflow-hidden relative">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                {/* Resolution Badge */}
                <div className="absolute top-3 left-3 px-2 py-1 rounded-md bg-black/80 backdrop-blur-md text-[10px] font-bold text-violet-300 border border-violet-500/40">
                  {item.category} • {item.resolution}
                </div>

                {/* Favorite button */}
                <button
                  onClick={(e) => toggleLike(item.id, e)}
                  className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md border transition-all ${
                    isLiked
                      ? 'bg-rose-500/30 text-rose-400 border-rose-500/50'
                      : 'bg-black/60 text-zinc-400 hover:text-white border-white/10'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500' : ''}`} />
                </button>

                {/* Download Overlay button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownload(item);
                  }}
                  className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-[0_0_15px_rgba(139,92,246,0.6)] opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Download className="w-3.5 h-3.5" /> Save 4K
                </button>
              </div>

              {/* Info */}
              <div className="p-4">
                <h3 className="text-sm font-bold text-white group-hover:text-violet-300 transition-colors line-clamp-1">
                  {item.title}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">{item.animeTitle}</p>

                <div className="flex items-center justify-between text-[11px] text-zinc-500 mt-3 pt-2 border-t border-white/5">
                  <span className="flex items-center gap-1">
                    <Download className="w-3 h-3 text-violet-400" /> {(item.downloads + (isLiked ? 1 : 0)).toLocaleString()} downloads
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="w-3 h-3 text-rose-400" /> {(item.likes + (isLiked ? 1 : 0)).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Fullscreen Wallpaper Preview Modal */}
      {selectedWallpaper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl animate-fadeIn">
          <div className="relative max-w-5xl w-full bg-[#0a0a0c] border border-white/15 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
            <div className="flex-1 bg-black flex items-center justify-center p-2 relative">
              <img
                src={selectedWallpaper.imageUrl}
                alt={selectedWallpaper.title}
                className="max-h-[75vh] w-full object-contain rounded-xl"
              />
            </div>

            <div className="w-full md:w-80 p-6 flex flex-col justify-between bg-zinc-950 border-t md:border-t-0 md:border-l border-white/10">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-2.5 py-1 rounded bg-violet-600/30 text-violet-300 border border-violet-500/40 text-xs font-bold">
                    {selectedWallpaper.category} Wallpaper
                  </span>
                  <button
                    onClick={() => setSelectedWallpaper(null)}
                    className="text-zinc-400 hover:text-white text-xs font-bold px-2 py-1 bg-white/5 rounded-lg"
                  >
                    Close ✕
                  </button>
                </div>

                <h2 className="text-xl font-black text-white mb-1 leading-tight">{selectedWallpaper.title}</h2>
                <p className="text-xs text-zinc-400 mb-4">{selectedWallpaper.animeTitle}</p>

                <div className="space-y-2 text-xs text-zinc-300 bg-white/5 p-3 rounded-xl border border-white/5 mb-6">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Resolution</span>
                    <span className="font-mono text-white">{selectedWallpaper.resolution}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Format</span>
                    <span className="font-mono text-white">Ultra-HD JPG</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Quality Score</span>
                    <span className="font-mono text-amber-400">9.9 / 10</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-6">
                  {selectedWallpaper.tags.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded text-[10px] bg-white/5 text-zinc-400 border border-white/5">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => handleDownload(selectedWallpaper)}
                  className="w-full py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(139,92,246,0.6)] transition-all"
                >
                  <Download className="w-4 h-4" /> Download Ultra-HD Image
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
