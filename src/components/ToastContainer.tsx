import React from 'react';
import { useStore } from '../store/useStore';
import { Sparkles, Trophy, Zap, X, Info } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
      {toasts.map((toast) => {
        const isAchievement = toast.type === 'achievement';
        const isEasterEgg = toast.type === 'easter_egg';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border backdrop-blur-xl shadow-2xl animate-slideIn transition-all ${
              isAchievement
                ? 'bg-gradient-to-r from-amber-950/90 via-black/90 to-amber-950/90 border-amber-500/50 shadow-[0_0_25px_rgba(245,158,11,0.3)] text-amber-200'
                : isEasterEgg
                ? 'bg-gradient-to-r from-violet-950/90 via-black/90 to-blue-950/90 border-violet-500/50 shadow-[0_0_25px_rgba(139,92,246,0.35)] text-violet-200'
                : 'bg-[#0f0f12]/95 border-white/10 text-white shadow-black/80'
            }`}
          >
            <div className="p-2 rounded-xl bg-white/10 border border-white/10 shrink-0">
              {isAchievement ? (
                <Trophy className="w-5 h-5 text-amber-400 animate-bounce" />
              ) : isEasterEgg ? (
                <Zap className="w-5 h-5 text-violet-400 animate-pulse" />
              ) : (
                <Info className="w-5 h-5 text-cyan-400" />
              )}
            </div>

            <div className="flex-1 pr-2">
              <h4 className="text-xs font-bold tracking-wide uppercase mb-0.5 flex items-center gap-1.5">
                {toast.title}
              </h4>
              <p className="text-xs text-zinc-300 leading-snug">{toast.description}</p>
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-zinc-500 hover:text-white p-1 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
