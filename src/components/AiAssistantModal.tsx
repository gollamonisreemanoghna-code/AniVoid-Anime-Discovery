import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Send, 
  Bot, 
  Sparkles, 
  Smile, 
  ShieldAlert, 
  Users, 
  BookmarkCheck, 
  Compass, 
  RotateCcw,
  User,
  Zap
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { AIMessage } from '../types';
import { aiService } from '../services/aiService';
import { getAccentClasses } from '../utils/themeUtils';

export const AiAssistantModal: React.FC = () => {
  const { isAiOpen, setIsAiOpen, themeSettings, favorites, watchLater, recentlyViewed } = useStore();
  const accent = getAccentClasses(themeSettings.accent);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "👋 Konnichiwa! I'm **AniVoid AI**, your high-speed anime universe guide powered by Gemini 3.6. \n\nHow can I help you today?\n- 🎭 **Mood Recommendations** (e.g. *Dark Cyberpunk*, *Cozy Slice of Life*)\n- 🛡️ **Ending Explanations & Lore**\n- 💎 **Hidden Gems**\n- 📋 **Custom Watchlists**",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isAiOpen) return null;

  const handleSend = async (actionType?: 'recommend' | 'explain_ending' | 'character_qa' | 'watchlist' | 'hidden_gems', customPrompt?: string) => {
    const promptToSend = customPrompt || input;
    if (!promptToSend.trim() || loading) return;

    const userMsg: AIMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: promptToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInput('');
    setLoading(true);

    try {
      const responseText = await aiService.askAssistant({
        action: actionType || 'recommend',
        prompt: promptToSend,
        userProfile: {
          favorites: favorites.slice(0, 10),
          watchlist: watchLater.slice(0, 10),
          recentlyViewed: recentlyViewed.slice(0, 10),
        },
      });

      const aiMsg: AIMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      const errorMsg: AIMessage = {
        id: `err-${Date.now()}`,
        sender: 'ai',
        text: `⚠️ **Connection Notice:** ${err.message || 'Unable to connect to Gemini API. Please check your API key setup in Secrets.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    {
      label: '🎭 Mood Match',
      action: 'recommend' as const,
      prompt: 'Recommend 3 dark cyberpunk or psychological thrillers with high scores.',
    },
    {
      label: '💎 Hidden Gems',
      action: 'hidden_gems' as const,
      prompt: 'Suggest 4 underrated anime masterpieces from 2018-2024 that casual fans miss.',
    },
    {
      label: '📋 12-Ep Binge Watchlist',
      action: 'watchlist' as const,
      prompt: 'Create a 12-episode binge-worthy anime watchlist for a weekend session.',
    },
    {
      label: '👤 Power Matchup',
      action: 'character_qa' as const,
      prompt: 'Compare Gojo Satoru vs Sung Jinwoo in powers, speed, and domain mechanics.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl animate-fadeIn">
      <div 
        className="relative w-full max-w-3xl h-[85vh] rounded-3xl bg-zinc-950 border border-purple-500/30 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 px-6 border-b border-white/10 bg-gradient-to-r from-purple-950/60 via-zinc-900 to-zinc-950">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl bg-purple-500/20 text-cyan-300 border border-purple-500/30 ${accent.glow}`}>
              <Bot className="w-6 h-6 text-cyan-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white font-sans">AniVoid AI Companion</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Gemini 3.6 Flash
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">Instant mood recommendations & anime wisdom</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMessages([messages[0]])}
              title="Clear Chat History"
              className="p-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white transition-all"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsAiOpen(false)}
              className="p-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="p-3 px-6 bg-zinc-900/60 border-b border-white/5 flex gap-2 overflow-x-auto scrollbar-none">
          {quickPrompts.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q.action, q.prompt)}
              disabled={loading}
              className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-[11px] font-medium text-zinc-200 border border-white/10 whitespace-nowrap flex items-center gap-1.5 transition-all hover:border-purple-400/50"
            >
              <Sparkles className="w-3 h-3 text-cyan-400" />
              {q.label}
            </button>
          ))}
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.sender === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold border ${
                  msg.sender === 'user'
                    ? 'bg-zinc-800 text-zinc-200 border-white/10'
                    : 'bg-purple-600/30 text-cyan-300 border-purple-500/40'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[85%] sm:max-w-[75%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-zinc-800 text-white rounded-tr-none border border-white/10'
                    : 'bg-zinc-900/90 text-zinc-200 rounded-tl-none border border-purple-500/20 shadow-lg'
                }`}
              >
                <div className="whitespace-pre-wrap font-sans">
                  {msg.text}
                </div>
                <span className="text-[10px] text-zinc-500 font-mono mt-2 block text-right">
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono p-2">
              <Bot className="w-5 h-5 text-cyan-400 animate-bounce" />
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>Gemini AI is analyzing anime universe...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-4 border-t border-white/10 bg-zinc-900/90 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask AI anything (e.g., 'Suggest anime like Attack on Titan with high strategy')..."
            className="flex-1 px-4 py-3 rounded-xl bg-zinc-950 text-white text-xs sm:text-sm border border-white/10 focus:outline-none focus:border-purple-500/50"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className={`p-3 rounded-xl ${accent.bg} ${accent.bgHover} text-white font-bold disabled:opacity-50 transition-all ${accent.glow}`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
