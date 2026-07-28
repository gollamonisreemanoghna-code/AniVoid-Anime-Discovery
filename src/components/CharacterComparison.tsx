import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { CharacterRivalry } from '../types';
import { Swords, Zap, Trophy, Shield, Brain, Heart, Sparkles, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

const MOCK_RIVALRIES: CharacterRivalry[] = [
  {
    id: 'gojo-vs-sukuna',
    title: 'The Strongest of Today vs The Strongest in History',
    description: 'The pinnacle showdown of Jujutsu Kaisen. Satoru Gojo’s Limitless against Sukuna’s Malevolent Shrine.',
    char1: {
      id: 'gojo-satoru',
      name: 'Satoru Gojo',
      animeTitle: 'Jujutsu Kaisen',
      animeId: 'jujutsu-kaisen',
      role: 'Main',
      image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800&auto=format&fit=crop',
      personality: ['Confident', 'Playful', 'Arrogant', 'Protective'],
      abilities: ['Limitless', 'Six Eyes', 'Hollow Purple', 'Domain Expansion: Unlimited Void'],
      description: 'The strongest jujutsu sorcerer of the modern era.',
    },
    char2: {
      id: 'sukuna',
      name: 'Ryomen Sukuna',
      animeTitle: 'Jujutsu Kaisen',
      animeId: 'jujutsu-kaisen',
      role: 'Antagonist',
      image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?q=80&w=800&auto=format&fit=crop',
      personality: ['Ruthless', 'Sadistic', 'Genius', 'Dominant'],
      abilities: ['Dismantle', 'Cleave', 'Fire Arrow', 'Domain Expansion: Malevolent Shrine'],
      description: 'The King of Curses, a legendary calamity from 1,000 years ago.',
    },
    stats1: { strength: 98, speed: 99, intelligence: 96, durability: 95, popularity: 99, battleIq: 97 },
    stats2: { strength: 99, speed: 98, intelligence: 98, durability: 97, popularity: 95, battleIq: 99 },
    votes1: 14820,
    votes2: 13950,
    iconicQuote1: 'Throughout Heaven and Earth, I alone am the honored one.',
    iconicQuote2: 'Know your place, fool.',
  },
  {
    id: 'naruto-vs-sasuke',
    title: 'Child of Prophecy vs Avenger of the Uchiha',
    description: 'The ultimate bond forged in tragedy and battle across the Shinobi world.',
    char1: {
      id: 'naruto-uzumaki',
      name: 'Naruto Uzumaki',
      animeTitle: 'Naruto Shippuden',
      animeId: 'naruto',
      role: 'Protagonist',
      image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop',
      personality: ['Determined', 'Loyal', 'Energetic'],
      abilities: ['Rasengan', 'Nine-Tails Sage Mode', 'Shadow Clones', 'Baryon Mode'],
      description: 'The Seven Hokage of the Hidden Leaf.',
    },
    char2: {
      id: 'sasuke-uchiha',
      name: 'Sasuke Uchiha',
      animeTitle: 'Naruto Shippuden',
      animeId: 'naruto',
      role: 'Main',
      image: 'https://images.unsplash.com/photo-1563089145-599997674d42?q=80&w=800&auto=format&fit=crop',
      personality: ['Stoic', 'Calculated', 'Driven'],
      abilities: ['Chidori', 'Mangekyo Sharingan', 'Rinnegan', 'Susanoo'],
      description: 'The Shadow Hokage protecting the world from darkness.',
    },
    stats1: { strength: 97, speed: 96, intelligence: 90, durability: 99, popularity: 98, battleIq: 94 },
    stats2: { strength: 96, speed: 98, intelligence: 96, durability: 93, popularity: 97, battleIq: 98 },
    votes1: 18200,
    votes2: 17400,
    iconicQuote1: 'I never go back on my word! That is my nindo, my ninja way!',
    iconicQuote2: 'I have long since closed my eyes... My only goal is in the darkness.',
  },
  {
    id: 'luffy-vs-zoro',
    title: 'Captain Gear 5th vs King of Hell Swordsman',
    description: 'The Future Pirate King and his loyal Right Hand in an unstoppable crew.',
    char1: {
      id: 'luffy',
      name: 'Monkey D. Luffy',
      animeTitle: 'One Piece',
      animeId: 'one-piece',
      role: 'Protagonist',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop',
      personality: ['Carefree', 'Fearless', 'Gluttonous'],
      abilities: ['Rubber Body', 'Advanced Conqueror Haki', 'Gear 5th Nika'],
      description: 'Captain of the Straw Hat Pirates.',
    },
    char2: {
      id: 'zoro',
      name: 'Roronoa Zoro',
      animeTitle: 'One Piece',
      animeId: 'one-piece',
      role: 'Main',
      image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
      personality: ['Stoic', 'Directionless', 'Badass'],
      abilities: ['Three-Sword Style', 'Conqueror Haki', 'King of Hell Enma'],
      description: 'Master Swordsman striving to be #1 in the world.',
    },
    stats1: { strength: 98, speed: 95, intelligence: 70, durability: 99, popularity: 99, battleIq: 92 },
    stats2: { strength: 95, speed: 94, intelligence: 82, durability: 98, popularity: 98, battleIq: 96 },
    votes1: 21000,
    votes2: 19500,
    iconicQuote1: 'I am going to be the Pirate King!',
    iconicQuote2: 'Scars on the back are a swordsman’s shame.',
  }
];

export const CharacterComparison: React.FC = () => {
  const { unlockAchievement } = useStore();
  const [selectedRivalry, setSelectedRivalry] = useState<CharacterRivalry>(MOCK_RIVALRIES[0]);
  const [userVote, setUserVote] = useState<'char1' | 'char2' | null>(null);

  const handleVote = (choice: 'char1' | 'char2') => {
    if (userVote) return;
    setUserVote(choice);
    unlockAchievement('rivalry_analyst');

    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.6 },
    });
  };

  const calculateVotePct = (votes: number, total: number) => {
    if (total === 0) return 50;
    return Math.round((votes / total) * 100);
  };

  const totalVotes =
    selectedRivalry.votes1 +
    selectedRivalry.votes2 +
    (userVote === 'char1' ? 1 : 0) +
    (userVote === 'char2' ? 1 : 0);

  const char1Votes = selectedRivalry.votes1 + (userVote === 'char1' ? 1 : 0);
  const char2Votes = selectedRivalry.votes2 + (userVote === 'char2' ? 1 : 0);

  const pct1 = calculateVotePct(char1Votes, totalVotes);
  const pct2 = calculateVotePct(char2Votes, totalVotes);

  const statsList: { key: keyof typeof selectedRivalry.stats1; label: string; icon: React.ReactNode }[] = [
    { key: 'strength', label: 'Physical Power', icon: <Swords className="w-4 h-4 text-rose-400" /> },
    { key: 'speed', label: 'Combat Speed', icon: <Zap className="w-4 h-4 text-amber-400" /> },
    { key: 'durability', label: 'Durability', icon: <Shield className="w-4 h-4 text-emerald-400" /> },
    { key: 'battleIq', label: 'Battle IQ', icon: <Brain className="w-4 h-4 text-cyan-400" /> },
    { key: 'popularity', label: 'Fan Hype', icon: <Heart className="w-4 h-4 text-fuchsia-400" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      {/* Header */}
      <div className="relative rounded-3xl p-6 sm:p-10 mb-8 overflow-hidden bg-gradient-to-r from-red-950/80 via-black to-violet-950/80 border border-white/10 shadow-2xl">
        <div className="relative z-10 max-w-2xl">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-600/30 text-rose-300 border border-rose-500/40 inline-flex items-center gap-1.5 mb-3">
            <Swords className="w-3.5 h-3.5 text-rose-400 animate-pulse" /> RIVALRY ARENA
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-3 font-sans">
            Relationship & Power Meter
          </h1>
          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
            Compare stats, battle capabilities, and fan votes for anime's greatest rivals and power duos!
          </p>
        </div>
      </div>

      {/* Rivalry Selector Bar */}
      <div className="flex items-center gap-3 overflow-x-auto pb-4 mb-8 scrollbar-none">
        {MOCK_RIVALRIES.map((riv) => (
          <button
            key={riv.id}
            onClick={() => {
              setSelectedRivalry(riv);
              setUserVote(null);
            }}
            className={`px-5 py-3 rounded-2xl font-bold text-xs transition-all whitespace-nowrap border flex items-center gap-2 ${
              selectedRivalry.id === riv.id
                ? 'bg-gradient-to-r from-violet-600 to-rose-600 text-white border-white/20 shadow-[0_0_20px_rgba(139,92,246,0.4)]'
                : 'bg-white/5 hover:bg-white/10 text-zinc-400 border-white/5'
            }`}
          >
            <Swords className="w-4 h-4" /> {riv.char1.name} vs {riv.char2.name}
          </button>
        ))}
      </div>

      {/* Face-Off Header Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* Fighter 1 */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-violet-950/60 to-black border border-violet-500/40 p-6 flex flex-col justify-between shadow-2xl">
          <div className="flex items-center gap-5">
            <img
              src={selectedRivalry.char1.image}
              alt={selectedRivalry.char1.name}
              className="w-24 h-24 rounded-2xl object-cover border-2 border-violet-400 shadow-xl"
            />
            <div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-violet-600/30 text-violet-300 border border-violet-500/40">
                {selectedRivalry.char1.role}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">{selectedRivalry.char1.name}</h2>
              <p className="text-xs text-zinc-400">{selectedRivalry.char1.animeTitle}</p>
            </div>
          </div>

          <p className="text-xs text-zinc-300 italic my-4 p-3 rounded-xl bg-white/5 border border-white/5">
            "{selectedRivalry.iconicQuote1}"
          </p>

          <button
            onClick={() => handleVote('char1')}
            className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
              userVote === 'char1'
                ? 'bg-violet-600 text-white shadow-[0_0_20px_rgba(139,92,246,0.8)]'
                : 'bg-white/10 hover:bg-violet-600/50 text-white border border-white/10'
            }`}
          >
            {userVote === 'char1' ? <CheckCircle className="w-4 h-4" /> : <Trophy className="w-4 h-4" />}
            Vote {selectedRivalry.char1.name} ({pct1}%)
          </button>
        </div>

        {/* Fighter 2 */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-rose-950/60 to-black border border-rose-500/40 p-6 flex flex-col justify-between shadow-2xl">
          <div className="flex items-center gap-5">
            <img
              src={selectedRivalry.char2.image}
              alt={selectedRivalry.char2.name}
              className="w-24 h-24 rounded-2xl object-cover border-2 border-rose-400 shadow-xl"
            />
            <div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-rose-600/30 text-rose-300 border border-rose-500/40">
                {selectedRivalry.char2.role}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">{selectedRivalry.char2.name}</h2>
              <p className="text-xs text-zinc-400">{selectedRivalry.char2.animeTitle}</p>
            </div>
          </div>

          <p className="text-xs text-zinc-300 italic my-4 p-3 rounded-xl bg-white/5 border border-white/5">
            "{selectedRivalry.iconicQuote2}"
          </p>

          <button
            onClick={() => handleVote('char2')}
            className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
              userVote === 'char2'
                ? 'bg-rose-600 text-white shadow-[0_0_20px_rgba(244,63,94,0.8)]'
                : 'bg-white/10 hover:bg-rose-600/50 text-white border border-white/10'
            }`}
          >
            {userVote === 'char2' ? <CheckCircle className="w-4 h-4" /> : <Trophy className="w-4 h-4" />}
            Vote {selectedRivalry.char2.name} ({pct2}%)
          </button>
        </div>
      </div>

      {/* Fan Vote Meter Bar */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-10">
        <div className="flex justify-between text-xs font-bold text-white mb-2">
          <span className="text-violet-400">{selectedRivalry.char1.name}: {pct1}% ({char1Votes.toLocaleString()} votes)</span>
          <span className="text-rose-400">{selectedRivalry.char2.name}: {pct2}% ({char2Votes.toLocaleString()} votes)</span>
        </div>
        <div className="h-4 w-full bg-zinc-900 rounded-full overflow-hidden flex p-0.5 border border-white/10">
          <div className="h-full bg-violet-600 transition-all duration-700 rounded-l-full" style={{ width: `${pct1}%` }} />
          <div className="h-full bg-rose-600 transition-all duration-700 rounded-r-full" style={{ width: `${pct2}%` }} />
        </div>
      </div>

      {/* Detailed Attribute Comparison Bar Grid */}
      <div className="bg-[#0c0c0e] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-violet-400" /> Attribute Battle Matrix
        </h3>

        <div className="space-y-6">
          {statsList.map((st) => {
            const v1 = selectedRivalry.stats1[st.key];
            const v2 = selectedRivalry.stats2[st.key];

            return (
              <div key={st.key} className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-300">
                  <span className="text-violet-400 font-mono">{v1} / 100</span>
                  <span className="flex items-center gap-1.5 text-white">{st.icon} {st.label}</span>
                  <span className="text-rose-400 font-mono">{v2} / 100</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Left Bar */}
                  <div className="h-3 bg-zinc-900 rounded-full overflow-hidden flex justify-end">
                    <div
                      className="h-full bg-gradient-to-l from-violet-500 to-indigo-600 rounded-full transition-all duration-1000"
                      style={{ width: `${v1}%` }}
                    />
                  </div>
                  {/* Right Bar */}
                  <div className="h-3 bg-zinc-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-rose-500 to-amber-500 rounded-full transition-all duration-1000"
                      style={{ width: `${v2}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
