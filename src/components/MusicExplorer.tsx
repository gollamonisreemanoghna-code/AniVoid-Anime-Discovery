import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { MusicTrack } from '../types';
import { Play, Pause, Music, Radio, Sparkles, ExternalLink, Disc, Youtube } from 'lucide-react';

const MOCK_TRACKS: MusicTrack[] = [
  {
    id: 'track-1',
    title: 'SPECIALZ',
    artist: 'King Gnu',
    animeTitle: 'Jujutsu Kaisen Season 2 (Shibuya Incident)',
    type: 'Opening',
    youtubeId: 'v8y00Qo6X4g',
    coverImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=600&auto=format&fit=crop',
    duration: '3:58',
    year: 2023,
  },
  {
    id: 'track-2',
    title: 'Idol (アイドル)',
    artist: 'YOASOBI',
    animeTitle: 'Oshi no Ko',
    type: 'Opening',
    youtubeId: 'ZRtdQ81jPUQ',
    coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop',
    duration: '3:33',
    year: 2023,
  },
  {
    id: 'track-3',
    title: 'Bling-Bang-Bang-Born',
    artist: 'Creepy Nuts',
    animeTitle: 'Mashle: Magic and Muscles Season 2',
    type: 'Opening',
    youtubeId: '210R0ozvZwg',
    coverImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop',
    duration: '2:48',
    year: 2024,
  },
  {
    id: 'track-4',
    title: 'Kaikai Kitan (廻廻奇譚)',
    artist: 'Eve',
    animeTitle: 'Jujutsu Kaisen Season 1',
    type: 'Opening',
    youtubeId: '1tk1P14f23U',
    coverImage: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?q=80&w=600&auto=format&fit=crop',
    duration: '3:41',
    year: 2020,
  },
  {
    id: 'track-5',
    title: 'Gurenge (紅蓮華)',
    artist: 'LiSA',
    animeTitle: 'Demon Slayer: Kimetsu no Yaiba',
    type: 'Opening',
    youtubeId: 'CwkzK-F0Y00',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&auto=format&fit=crop',
    duration: '3:56',
    year: 2019,
  },
  {
    id: 'track-6',
    title: 'Unravel',
    artist: 'TK from Ling Tosite Sigure',
    animeTitle: 'Tokyo Ghoul',
    type: 'Opening',
    youtubeId: '7aMOurgDB-o',
    coverImage: 'https://images.unsplash.com/photo-1563089145-599997674d42?q=80&w=600&auto=format&fit=crop',
    duration: '4:00',
    year: 2014,
  },
  {
    id: 'track-7',
    title: 'The Rumbling',
    artist: 'SiM',
    animeTitle: 'Attack on Titan: The Final Season Part 2',
    type: 'Opening',
    youtubeId: '2S4qGKmzBJE',
    coverImage: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=600&auto=format&fit=crop',
    duration: '3:40',
    year: 2022,
  },
];

export const MusicExplorer: React.FC = () => {
  const { setActiveTrailer, unlockAchievement } = useStore();
  const [activeTrack, setActiveTrack] = useState<MusicTrack | null>(MOCK_TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedType, setSelectedType] = useState<string>('All');

  const filteredTracks = MOCK_TRACKS.filter(
    (t) => selectedType === 'All' || t.type === selectedType
  );

  const handlePlayTrack = (track: MusicTrack) => {
    setActiveTrack(track);
    setIsPlaying(true);
    unlockAchievement('music_otaku');
    setActiveTrailer({
      youtubeId: track.youtubeId,
      title: `${track.title} - ${track.artist} (${track.animeTitle})`,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="relative rounded-3xl p-6 sm:p-10 mb-8 overflow-hidden bg-gradient-to-r from-violet-950/80 via-black to-fuchsia-950/80 border border-white/10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-fuchsia-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-fuchsia-600/30 text-fuchsia-300 border border-fuchsia-500/40 inline-flex items-center gap-1.5 mb-3">
            <Radio className="w-3.5 h-3.5 text-fuchsia-400 animate-pulse" /> ANIME OST & OPENINGS
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-3 font-sans">
            Soundtrack Universe
          </h1>
          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
            Experience the high-energy openings, emotional endings, and iconic battle OSTs that define anime history.
          </p>
        </div>
      </div>

      {/* Main Music Player & List Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Music List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between gap-4 mb-2">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Disc className="w-5 h-5 text-violet-400 animate-spin" /> Legendary Tracks
            </h2>

            <div className="flex items-center gap-2">
              {['All', 'Opening', 'Ending', 'OST'].map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    selectedType === type
                      ? 'bg-violet-600 text-white'
                      : 'bg-white/5 text-zinc-400 hover:text-white'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {filteredTracks.map((track, idx) => {
              const isSelected = activeTrack?.id === track.id;

              return (
                <div
                  key={track.id}
                  onClick={() => handlePlayTrack(track)}
                  className={`group flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-violet-600/20 border-violet-500/50 shadow-[0_0_20px_rgba(139,92,246,0.3)]'
                      : 'bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-mono font-bold text-zinc-500 w-4 text-center">
                      {idx + 1}
                    </span>
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-zinc-800 shrink-0">
                      <img src={track.coverImage} alt={track.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play className="w-5 h-5 fill-white text-white" />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-violet-300 transition-colors">
                        {track.title}
                      </h3>
                      <p className="text-xs text-zinc-400">{track.artist}</p>
                      <span className="text-[10px] text-zinc-500">{track.animeTitle}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/5 text-violet-300 border border-white/10">
                      {track.type}
                    </span>
                    <span className="text-xs font-mono text-zinc-400">{track.duration}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayTrack(track);
                      }}
                      className="p-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white shadow-md transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Track Spotlight */}
        {activeTrack && (
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl p-6 bg-gradient-to-b from-zinc-900 via-black to-zinc-950 border border-white/15 shadow-2xl text-center">
              <div className="relative w-48 h-48 mx-auto rounded-2xl overflow-hidden mb-6 shadow-2xl border border-white/10">
                <img src={activeTrack.coverImage} alt={activeTrack.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-1">
                  {/* Equalizer Spectrum Animation */}
                  {[...Array(8)].map((_, i) => (
                    <span
                      key={i}
                      className="w-1.5 bg-violet-400 rounded-full animate-pulse"
                      style={{
                        height: `${Math.random() * 20 + 8}px`,
                        animationDelay: `${i * 0.1}s`,
                      }}
                    />
                  ))}
                </div>
              </div>

              <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-violet-600/30 text-violet-300 border border-violet-500/40 inline-block mb-2">
                {activeTrack.type} • {activeTrack.year}
              </span>
              <h3 className="text-2xl font-black text-white leading-tight mb-1">{activeTrack.title}</h3>
              <p className="text-sm font-semibold text-violet-400 mb-1">{activeTrack.artist}</p>
              <p className="text-xs text-zinc-400 mb-6">{activeTrack.animeTitle}</p>

              <div className="space-y-3">
                <button
                  onClick={() => handlePlayTrack(activeTrack)}
                  className="w-full py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(139,92,246,0.6)] transition-all"
                >
                  <Play className="w-4 h-4 fill-white" /> Watch Official Video
                </button>

                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                    `${activeTrack.title} ${activeTrack.artist}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 font-semibold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <Youtube className="w-4 h-4 text-red-500" /> Search on YouTube
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
