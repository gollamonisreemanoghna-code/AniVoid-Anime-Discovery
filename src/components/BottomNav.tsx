import React from 'react';
import { Compass, Flame, Star, Users, Bot, Heart, Bookmark, User } from 'lucide-react';
import { useStore } from '../store/useStore';
import { ActiveTab } from '../types';
import { getAccentClasses } from '../utils/themeUtils';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, themeSettings, favorites, watchLater, setIsAiOpen } = useStore();
  const accent = getAccentClasses(themeSettings.accent);

  const items: { id: ActiveTab | 'ai'; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Compass className="w-5 h-5" /> },
    { id: 'trending', label: 'Catalog', icon: <Flame className="w-5 h-5" /> },
    { id: 'watchlist', label: 'Tracker', icon: <Bookmark className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
    { id: 'favorites', label: 'Saved', icon: <Heart className="w-5 h-5" /> },
    { id: 'ai', label: 'AI Bot', icon: <Bot className="w-5 h-5" /> },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 xl:hidden backdrop-blur-2xl bg-black/90 border-t border-white/10 px-2 py-2">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {items.map((item) => {
          if (item.id === 'ai') {
            return (
              <button
                key="ai"
                onClick={() => setIsAiOpen(true)}
                className="flex flex-col items-center gap-1 text-[10px] font-medium text-cyan-400 hover:text-cyan-300 transition-all"
              >
                <div className="p-1.5 rounded-full bg-cyan-500/20 border border-cyan-400/40">
                  <Bot className="w-4 h-4 text-cyan-300 animate-bounce" />
                </div>
                <span>AI Bot</span>
              </button>
            );
          }

          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as ActiveTab)}
              className={`relative flex flex-col items-center gap-1 text-[10px] font-medium transition-all px-2 py-1 rounded-lg ${
                isActive ? accent.text : 'text-zinc-400 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.id === 'favorites' && favorites.length > 0 && (
                <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-rose-500" />
              )}
              {item.id === 'watchlist' && watchLater.length > 0 && (
                <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-cyan-400" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
