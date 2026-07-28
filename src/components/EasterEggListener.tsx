import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';

export const EasterEggListener: React.FC = () => {
  const { triggerEasterEgg, updateThemeSettings } = useStore();
  const [buffer, setBuffer] = useState<string>('');
  const [konamiProgress, setKonamiProgress] = useState<number>(0);
  const [activeEffect, setActiveEffect] = useState<'bankai' | 'rasengan' | 'gear5' | 'konami' | null>(null);

  const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger when typing in input or textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      // Check Konami Code
      if (e.key === konamiCode[konamiProgress]) {
        const nextProgress = konamiProgress + 1;
        if (nextProgress === konamiCode.length) {
          triggerEasterEgg('Super Saiyan Konami');
          updateThemeSettings({ accent: 'gold' });
          setActiveEffect('konami');
          setTimeout(() => setActiveEffect(null), 4000);
          setKonamiProgress(0);
        } else {
          setKonamiProgress(nextProgress);
        }
      } else {
        setKonamiProgress(0);
      }

      // Check text buffers
      const char = e.key.toLowerCase();
      if (char.length === 1 && /[a-z0-9]/.test(char)) {
        const newBuffer = (buffer + char).slice(-15);
        setBuffer(newBuffer);

        if (newBuffer.endsWith('bankai')) {
          triggerEasterEgg('bankai');
          updateThemeSettings({ accent: 'violet' });
          setActiveEffect('bankai');
          setTimeout(() => setActiveEffect(null), 4000);
        } else if (newBuffer.endsWith('rasengan')) {
          triggerEasterEgg('rasengan');
          updateThemeSettings({ accent: 'cyan' });
          setActiveEffect('rasengan');
          setTimeout(() => setActiveEffect(null), 4000);
        } else if (newBuffer.endsWith('gear5')) {
          triggerEasterEgg('gear5');
          updateThemeSettings({ accent: 'purple' });
          setActiveEffect('gear5');
          setTimeout(() => setActiveEffect(null), 4000);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [buffer, konamiProgress]);

  if (!activeEffect) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden flex items-center justify-center">
      {activeEffect === 'bankai' && (
        <div className="absolute inset-0 bg-violet-950/40 backdrop-blur-sm animate-pulse flex items-center justify-center">
          <div className="text-center animate-bounce">
            <h1 className="text-6xl sm:text-8xl font-black text-violet-400 tracking-widest drop-shadow-[0_0_50px_rgba(139,92,246,1)] uppercase">
              卍解 — BANKAI!
            </h1>
            <p className="text-xl text-violet-200 mt-2 font-mono">Spiritual Pressure Released!</p>
          </div>
        </div>
      )}

      {activeEffect === 'rasengan' && (
        <div className="absolute inset-0 bg-cyan-950/40 backdrop-blur-sm flex items-center justify-center">
          <div className="w-96 h-96 rounded-full bg-gradient-to-tr from-cyan-500 via-blue-400 to-white animate-spin blur-md opacity-80 flex items-center justify-center">
            <h1 className="text-4xl font-black text-black tracking-widest uppercase">螺旋丸 RASENGAN!</h1>
          </div>
        </div>
      )}

      {activeEffect === 'gear5' && (
        <div className="absolute inset-0 bg-white/20 backdrop-blur-md animate-ping flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-6xl sm:text-8xl font-black text-white tracking-widest drop-shadow-[0_0_50px_rgba(255,255,255,1)] uppercase">
              GEAR 5th — SUN GOD NIKA!
            </h1>
            <p className="text-xl text-zinc-200 mt-2 font-mono">Drums of Liberation Echoing...</p>
          </div>
        </div>
      )}

      {activeEffect === 'konami' && (
        <div className="absolute inset-0 bg-amber-950/40 backdrop-blur-md flex items-center justify-center">
          <div className="text-center animate-pulse">
            <h1 className="text-6xl sm:text-8xl font-black text-amber-400 tracking-widest drop-shadow-[0_0_50px_rgba(245,158,11,1)] uppercase">
              SUPER SAIYAN UNLOCKED!
            </h1>
            <p className="text-xl text-amber-200 mt-2 font-mono">Golden Aura Activated!</p>
          </div>
        </div>
      )}
    </div>
  );
};
