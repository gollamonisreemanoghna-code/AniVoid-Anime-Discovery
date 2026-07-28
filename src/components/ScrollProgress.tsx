import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';

export const ScrollProgress: React.FC = () => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const { themeSettings } = useStore();
  const accent = getAccentClasses(themeSettings.accent);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      const currentScroll = window.scrollY;
      const progress = Math.min((currentScroll / totalHeight) * 100, 100);
      setScrollProgress(progress);

      if (progress >= 99 && !isCompleted) {
        setIsCompleted(true);
        setTimeout(() => setIsCompleted(false), 2000);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isCompleted]);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none h-1 bg-white/5">
      <div
        className={`h-full ${accent.bg} transition-all duration-150 ease-out relative shadow-[0_0_12px_rgba(139,92,246,0.8)]`}
        style={{ width: `${scrollProgress}%` }}
      >
        {/* Glowing Lead Dot */}
        {scrollProgress > 0 && (
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_15px_#a855f7] animate-ping" />
        )}
      </div>

      {/* Completion Flare Effect */}
      {isCompleted && (
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500 via-cyan-400 to-amber-300 animate-pulse h-1 opacity-90 shadow-[0_0_20px_rgba(56,189,248,1)]" />
      )}
    </div>
  );
};
