import React, { useState } from 'react';
import { 
  Tv, 
  Play, 
  Calendar, 
  Clock, 
  Flame, 
  Sparkles, 
  Plus, 
  Check, 
  CheckCircle2, 
  Zap, 
  Bell, 
  BellOff, 
  TrendingUp, 
  ListPlus, 
  ChevronRight,
  Settings,
  Sliders,
  CalendarDays
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';
import { animeApi } from '../services/animeApi';
import { Anime } from '../types';

export const SmartBingePlanner: React.FC = () => {
  const { 
    animeTracking, 
    updateAnimeTracking, 
    bingePreferences, 
    updateBingePreferences, 
    themeSettings, 
    setSelectedAnime,
    watchLater,
    addToast
  } = useStore();

  const accent = getAccentClasses(themeSettings.accent);

  const [showSettings, setShowSettings] = useState(false);
  const [customEpisodes, setCustomEpisodes] = useState<number>(bingePreferences.episodesPerDay);
  const [selectedAnimeToAdd, setSelectedAnimeToAdd] = useState<string>('');

  const allLoadedAnime = animeApi.getAllLoadedAnime();

  // Extract currently watching & plan to watch lists
  const trackingEntries = Object.values(animeTracking);
  
  const watchingEntries = trackingEntries.filter((t) => t.status === 'Watching');
  const planEntries = trackingEntries.filter((t) => t.status === 'Plan To Watch');

  // Map tracking entries to full anime objects
  const watchingAnimeList = watchingEntries.map((t) => ({
    entry: t,
    anime: allLoadedAnime.find((a) => a.id === t.animeId) || {
      id: t.animeId,
      title: `Anime #${t.animeId}`,
      poster: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=400&q=80',
      episodes: t.totalEpisodes || 12,
      synopsis: 'Imported anime title from watch history.',
      genres: ['Action'],
      releaseYear: 2024,
      rating: 8.5,
      type: 'TV',
      status: 'Currently Airing',
      backdrop: '',
      studio: 'Mappa'
    } as Anime
  }));

  const planAnimeList = planEntries.map((t) => ({
    entry: t,
    anime: allLoadedAnime.find((a) => a.id === t.animeId) || {
      id: t.animeId,
      title: `Anime #${t.animeId}`,
      poster: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=400&q=80',
      episodes: t.totalEpisodes || 12,
      synopsis: 'Imported anime title from watch history.',
      genres: ['Fantasy'],
      releaseYear: 2024,
      rating: 8.2,
      type: 'TV',
      status: 'Finished Airing',
      backdrop: '',
      studio: 'Wit Studio'
    } as Anime
  }));

  // Handle watching speed selection
  const handleSpeedSelect = (speed: 'Casual' | 'Normal' | 'Binge' | 'Custom') => {
    let eps = 3;
    if (speed === 'Casual') eps = 1;
    if (speed === 'Normal') eps = 3;
    if (speed === 'Binge') eps = 5;
    if (speed === 'Custom') eps = customEpisodes;

    updateBingePreferences({ watchingSpeed: speed, episodesPerDay: eps });
  };

  // Add an anime to watching tracker
  const handleAddAnimeToTracking = (animeId: string, status: 'Watching' | 'Plan To Watch') => {
    const target = allLoadedAnime.find((a) => a.id === animeId);
    const totalEps = target?.episodes || 12;
    updateAnimeTracking(animeId, status, 0, totalEps);
    setSelectedAnimeToAdd('');
    addToast({
      title: `📺 Added to Binge Planner`,
      description: `Started tracking ${target?.title || 'anime'} under ${status}!`,
      type: 'info'
    });
  };

  // Increment episode progress
  const handleIncrementEpisode = (animeId: string, currentProgress: number, total: number) => {
    const newProg = Math.min(currentProgress + 1, total);
    const newStatus = newProg >= total ? 'Completed' : 'Watching';
    updateAnimeTracking(animeId, newStatus, newProg, total);

    addToast({
      title: newStatus === 'Completed' ? `🎉 Anime Completed!` : ` episode ${newProg}/${total} Watched!`,
      description: newStatus === 'Completed' ? `Congratulations on finishing!` : `Keep up the binge streak!`,
      type: newStatus === 'Completed' ? 'achievement' : 'info'
    });
  };

  // Calculate completion days
  const calculateCompletionDays = (progress: number, total: number, epPerDay: number) => {
    const remaining = Math.max(0, total - progress);
    if (remaining === 0) return 0;
    const rate = epPerDay > 0 ? epPerDay : 1;
    return Math.ceil(remaining / rate);
  };

  // Format estimated date
  const formatCompletionDate = (days: number) => {
    if (days === 0) return 'Completed Today';
    const target = new Date();
    target.setDate(target.getDate() + days);
    return target.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="relative rounded-3xl bg-zinc-950/90 border border-white/10 p-6 sm:p-10 shadow-2xl backdrop-blur-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30 text-xs font-bold uppercase tracking-wider">
              <Tv className="w-3.5 h-3.5 text-violet-400" /> Smart Binge Engine
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white font-sans tracking-tight">
              Smart Binge Planner 📺
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-xl leading-relaxed">
              Plan your anime watching schedule, calculate estimated completion dates based on your daily viewing pace, and optimize weekend binge sessions.
            </p>
          </div>

          <button
            onClick={() => setShowSettings(!showSettings)}
            className="px-5 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-white/10 text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-xl self-start md:self-auto shrink-0"
          >
            <Sliders className="w-4 h-4 text-violet-400" />
            {showSettings ? 'Hide Pace Preferences' : 'Adjust Viewing Pace'}
          </button>
        </div>

        {/* Viewing Speed & Pace Settings Drawer */}
        {showSettings && (
          <div className="mt-8 pt-6 border-t border-white/10 space-y-6 animate-fadeIn bg-zinc-900/60 p-6 rounded-2xl border border-white/5">
            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-300 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" /> Binge Pace & Viewing Speed
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Casual Viewer', speed: 'Casual', eps: 1, desc: '1 episode / day (~24m)' },
                { label: 'Normal Viewer', speed: 'Normal', eps: 3, desc: '3 episodes / day (~1h 12m)' },
                { label: 'Binge Watcher', speed: 'Binge', eps: 5, desc: '5 episodes / day (~2 hours)' },
                { label: 'Custom Pace', speed: 'Custom', eps: customEpisodes, desc: 'Set custom daily quota' }
              ].map((p) => {
                const isSelected = bingePreferences.watchingSpeed === p.speed;
                return (
                  <button
                    key={p.speed}
                    onClick={() => handleSpeedSelect(p.speed as any)}
                    className={`p-4 rounded-2xl border text-left space-y-1.5 transition-all ${
                      isSelected
                        ? 'bg-violet-600/20 border-violet-500 shadow-lg shadow-violet-600/20'
                        : 'bg-zinc-950/80 border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{p.label}</span>
                      {isSelected && <Check className="w-4 h-4 text-violet-400" />}
                    </div>
                    <p className="text-[11px] text-zinc-400">{p.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Custom Episodes Input & Weekend Schedule */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="text-xs text-zinc-400 block mb-1 font-medium">Daily Episodes Target</label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={bingePreferences.episodesPerDay}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 1;
                    setCustomEpisodes(val);
                    updateBingePreferences({ episodesPerDay: val });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-white text-xs font-bold focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1 font-medium">Saturday Binge Target</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={bingePreferences.weekendTargetSat}
                  onChange={(e) => updateBingePreferences({ weekendTargetSat: parseInt(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-white text-xs font-bold focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1 font-medium">Sunday Binge Target</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={bingePreferences.weekendTargetSun}
                  onChange={(e) => updateBingePreferences({ weekendTargetSun: parseInt(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-white text-xs font-bold focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add New Anime Selector Bar */}
      <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-xl">
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-300">
          <ListPlus className="w-4 h-4 text-violet-400" />
          <span>Add Anime to Binge Planner:</span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedAnimeToAdd}
            onChange={(e) => setSelectedAnimeToAdd(e.target.value)}
            className="flex-1 sm:w-64 px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-white text-xs focus:outline-none focus:border-violet-500"
          >
            <option value="">-- Choose Anime Title --</option>
            {allLoadedAnime.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title} ({a.episodes || 12} eps)
              </option>
            ))}
          </select>

          <button
            disabled={!selectedAnimeToAdd}
            onClick={() => handleAddAnimeToTracking(selectedAnimeToAdd, 'Watching')}
            className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-bold transition-all shrink-0 flex items-center gap-1 shadow-md shadow-violet-600/30"
          >
            <Plus className="w-3.5 h-3.5" /> Start Watching
          </button>

          <button
            disabled={!selectedAnimeToAdd}
            onClick={() => handleAddAnimeToTracking(selectedAnimeToAdd, 'Plan To Watch')}
            className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-zinc-300 text-xs font-bold border border-white/10 transition-all shrink-0"
          >
            Plan Later
          </button>
        </div>
      </div>

      {/* CURRENTLY WATCHING SECTION */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black text-white font-sans flex items-center gap-2">
            <Tv className="w-5 h-5 text-amber-400" /> Currently Watching ({watchingAnimeList.length})
          </h3>
          <span className="text-xs text-zinc-400 font-mono">
            Pace: {bingePreferences.episodesPerDay} episodes/day
          </span>
        </div>

        {watchingAnimeList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {watchingAnimeList.map(({ entry, anime }) => {
              const remaining = Math.max(0, (anime.episodes || 12) - entry.progress);
              const daysLeft = calculateCompletionDays(entry.progress, anime.episodes || 12, bingePreferences.episodesPerDay);
              const completionDate = formatCompletionDate(daysLeft);
              const percent = Math.min(100, Math.round((entry.progress / (anime.episodes || 12)) * 100));

              return (
                <div
                  key={anime.id}
                  className="p-5 rounded-3xl bg-zinc-950/80 border border-white/10 hover:border-violet-500/40 transition-all space-y-4 shadow-xl backdrop-blur-xl relative overflow-hidden group"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={anime.poster}
                      alt={anime.title}
                      className="w-20 h-28 object-cover rounded-2xl bg-black shadow-lg shrink-0"
                    />

                    <div className="flex-1 space-y-1.5 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider">
                          In Progress
                        </span>
                        <button
                          onClick={() => setSelectedAnime(anime)}
                          className="text-xs text-violet-400 hover:text-violet-300 font-bold flex items-center gap-1"
                        >
                          Details <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h4 className="text-base font-bold text-white truncate font-sans group-hover:text-violet-300 transition-colors">
                        {anime.title}
                      </h4>

                      <p className="text-xs text-zinc-400 font-mono">
                        Progress: <strong className="text-white">{entry.progress}</strong> / {anime.episodes || 12} Episodes
                      </p>

                      <div className="pt-1 flex items-center gap-2 text-xs text-zinc-300">
                        <Clock className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Est. Completion: <strong className="text-cyan-300 font-bold">{daysLeft} days</strong> ({completionDate})</span>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                      <span>{percent}% Completed</span>
                      <span>{remaining} Episodes Remaining</span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-zinc-900 border border-white/5 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 via-violet-500 to-indigo-500 transition-all duration-300 rounded-full"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="pt-1 flex items-center justify-between border-t border-white/5">
                    <button
                      onClick={() => handleIncrementEpisode(anime.id, entry.progress, anime.episodes || 12)}
                      className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-violet-600/30 active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5" /> Watched +1 Episode
                    </button>

                    <button
                      onClick={() => updateAnimeTracking(anime.id, 'Completed', anime.episodes || 12, anime.episodes || 12)}
                      className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-emerald-400 text-xs font-bold border border-emerald-500/30 transition-all flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mark Completed
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty Currently Watching State */
          <div className="p-8 text-center rounded-3xl bg-zinc-950/80 border border-white/10 space-y-3 backdrop-blur-xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
              <Tv className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white">No Anime Currently Being Watched</h4>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Select an anime title from the dropdown above or browse the catalog to start tracking your watch progress!
            </p>
          </div>
        )}
      </div>

      {/* PLANNED ANIME QUEUE SECTION */}
      <div className="space-y-4 pt-4 border-t border-white/10">
        <h3 className="text-xl font-black text-white font-sans flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-indigo-400" /> Planned Binge Queue ({planAnimeList.length})
        </h3>

        {planAnimeList.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {planAnimeList.map(({ entry, anime }) => {
              const totalEps = anime.episodes || 12;
              const daysRequired = Math.ceil(totalEps / bingePreferences.episodesPerDay);

              return (
                <div
                  key={anime.id}
                  className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 hover:border-violet-500/40 transition-all space-y-3 shadow-lg"
                >
                  <img
                    src={anime.poster}
                    alt={anime.title}
                    className="w-full h-44 object-cover rounded-xl bg-black"
                  />
                  <div className="space-y-1">
                    <h5 className="text-xs font-bold text-white truncate">{anime.title}</h5>
                    <p className="text-[11px] text-zinc-400 font-mono">
                      {totalEps} Episodes • ~{daysRequired} days at current pace
                    </p>
                  </div>

                  <button
                    onClick={() => updateAnimeTracking(anime.id, 'Watching', 0, totalEps)}
                    className="w-full py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-1"
                  >
                    <Play className="w-3 h-3 fill-white" /> Start Watching
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-6 text-center rounded-2xl bg-zinc-950/60 border border-white/5 text-xs text-zinc-500">
            No planned anime in queue. Select titles above or add from watchlist.
          </div>
        )}
      </div>

      {/* WEEKEND BINGE SCHEDULER BOARD */}
      <div className="p-6 sm:p-8 rounded-3xl bg-zinc-950/80 border border-white/10 space-y-4 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-black text-white font-sans uppercase tracking-wider flex items-center gap-2">
            <Flame className="w-4 h-4 text-rose-400" /> Weekend Binge Strategy
          </h4>
          <span className="text-xs text-violet-300 font-mono">
            Sat: {bingePreferences.weekendTargetSat} eps | Sun: {bingePreferences.weekendTargetSun} eps
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-zinc-900/80 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-white">
              <span>Saturday Target</span>
              <span className="text-violet-400">{bingePreferences.weekendTargetSat} Episodes</span>
            </div>
            <p className="text-xs text-zinc-400">
              Estimated viewing time: ~{Math.round((bingePreferences.weekendTargetSat * 24) / 60)} hours {((bingePreferences.weekendTargetSat * 24) % 60)} mins.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900/80 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-white">
              <span>Sunday Target</span>
              <span className="text-indigo-400">{bingePreferences.weekendTargetSun} Episodes</span>
            </div>
            <p className="text-xs text-zinc-400">
              Estimated viewing time: ~{Math.round((bingePreferences.weekendTargetSun * 24) / 60)} hours {((bingePreferences.weekendTargetSun * 24) % 60)} mins.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
