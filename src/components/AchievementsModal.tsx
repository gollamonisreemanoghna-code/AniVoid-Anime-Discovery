import React from 'react';
import { useStore } from '../store/useStore';
import { X, Trophy, Sparkles, CheckCircle2, Lock } from 'lucide-react';

export const AchievementsModal: React.FC = () => {
  const { isAchievementsOpen, setIsAchievementsOpen, achievements } = useStore();

  if (!isAchievementsOpen) return null;

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const progressPct = Math.round((unlockedCount / achievements.length) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-2xl animate-fadeIn">
      <div 
        className="relative w-full max-w-2xl rounded-3xl bg-[#0c0c0f] border border-amber-500/30 shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
              <Trophy className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white">AniVoid Achievements</h2>
              <p className="text-xs text-zinc-400">Unlock trophies by exploring the anime universe!</p>
            </div>
          </div>

          <button
            onClick={() => setIsAchievementsOpen(false)}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overall Progress Bar */}
        <div className="bg-white/5 border border-white/10 p-4 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-amber-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Total Mastery
            </span>
            <span className="text-zinc-300 font-mono">{unlockedCount} / {achievements.length} Unlocked ({progressPct}%)</span>
          </div>

          <div className="h-3 w-full bg-zinc-900 rounded-full overflow-hidden flex p-0.5 border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-violet-500 to-cyan-400 rounded-full transition-all duration-700"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Achievements Grid */}
        <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1 scrollbar-none">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-4 rounded-2xl border transition-all flex items-center gap-4 ${
                ach.unlocked
                  ? 'bg-gradient-to-r from-amber-950/30 via-zinc-900 to-black border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                  : 'bg-white/5 border-white/5 opacity-60'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border ${
                ach.unlocked ? 'bg-amber-500/20 border-amber-500/50' : 'bg-zinc-800 border-white/10'
              }`}>
                {ach.unlocked ? ach.icon : <Lock className="w-5 h-5 text-zinc-500" />}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className={`text-sm font-bold ${ach.unlocked ? 'text-white' : 'text-zinc-400'}`}>
                    {ach.title}
                  </h4>
                  {ach.unlocked ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-amber-400" /> Unlocked
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-zinc-500">Locked</span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 mt-0.5 leading-snug">{ach.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
