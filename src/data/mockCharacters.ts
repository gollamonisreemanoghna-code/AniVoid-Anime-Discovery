import { Character } from '../types';

export const MOCK_CHARACTERS_LIST: Character[] = [
  {
    id: 'sung-jinwoo',
    name: 'Sung Jinwoo',
    japaneseName: '水篠 旬 (Mizushino Shun)',
    role: 'Protagonist',
    animeTitle: 'Solo Leveling',
    animeId: 'solo-leveling',
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop',
    banner: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=1600&auto=format&fit=crop',
    personality: ['Determined', 'Strategic', 'Protective', 'Cold to Enemies', 'Quietly Fierce'],
    abilities: ['Shadow Extraction', 'Monarch\'s Domain', 'Stealth', 'Dagger Mastery', 'Ruler\'s Authority'],
    voiceActor: {
      name: 'Taito Ban',
      language: 'Japanese',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop'
    },
    relationships: [
      { name: 'Sung Jinah', relation: 'Younger Sister' },
      { name: 'Cha Hae-In', relation: 'S-Rank Hunter Ally' },
      { name: 'Igris', relation: 'Loyal Shadow Commander' }
    ],
    trivia: [
      'Known as the "Weakest Hunter of All Mankind" before awakening.',
      'Can summon defeated enemies as shadow soldiers loyal only to him.',
      'Possesses a unique System inventory and stat menu invisible to others.'
    ],
    gallery: [
      'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1563089145-599997674d42?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Sung Jinwoo is the main protagonist of Solo Leveling. Formerly known as the World\'s Weakest E-Rank Hunter, he was granted a second chance at life after surviving a fatal double dungeon raid, obtaining the ability to level up infinitely.'
  },
  {
    id: 'gojo-satoru',
    name: 'Gojo Satoru',
    japaneseName: '五条 悟',
    role: 'Main',
    animeTitle: 'Jujutsu Kaisen',
    animeId: 'jujutsu-kaisen',
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800&auto=format&fit=crop',
    banner: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?q=80&w=1600&auto=format&fit=crop',
    personality: ['Playful', 'Arrogant', 'Unmatched Confidence', 'Caring Teacher', 'Ruthless in Battle'],
    abilities: ['Limitless Cursed Technique', 'Six Eyes', 'Domain Expansion: Infinite Void', 'Hollow Purple', 'Reverse Cursed Technique'],
    voiceActor: {
      name: 'Yuichi Nakamura',
      language: 'Japanese'
    },
    relationships: [
      { name: 'Yuji Itadori', relation: 'Student' },
      { name: 'Megumi Fushiguro', relation: 'Ward & Student' },
      { name: 'Suguru Geto', relation: 'Former Best Friend' }
    ],
    trivia: [
      'Widely regarded as the strongest sorcerer in the Jujutsu world.',
      'Wears a blindfold to regulate the immense sensory intake of his Six Eyes.',
      'Loves sweet treats and constantly teases higher-ups.'
    ],
    gallery: [
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Satoru Gojo is a special grade jujutsu sorcerer and widely recognized as the strongest in the world. He works as a teacher at Tokyo Jujutsu High and uses his influence to protect young sorcerers.'
  },
  {
    id: 'levi-ackerman',
    name: 'Levi Ackerman',
    japaneseName: 'リヴァイ・アッカーマン',
    role: 'Main',
    animeTitle: 'Attack on Titan',
    animeId: 'attack-on-titan',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=800&auto=format&fit=crop',
    banner: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1600&auto=format&fit=crop',
    personality: ['Clean Freak', 'Stoic', 'Tactical Genius', 'Deeply Compassionate', 'Unflinching'],
    abilities: ['3D Maneuver Gear Mastery', 'Ackerman Awakened Strength', 'Blade Whirlwind', 'Godlike Reflexes'],
    voiceActor: {
      name: 'Hiroshi Kamiya',
      language: 'Japanese'
    },
    relationships: [
      { name: 'Erwin Smith', relation: 'Commander & Trusted Friend' },
      { name: 'Eren Yeager', relation: 'Subordinate' },
      { name: 'Mikasa Ackerman', relation: 'Kinswoman' }
    ],
    trivia: [
      'Known as "Humanity\'s Strongest Soldier".',
      'Obsessed with cleanliness due to growing up in the filthy Underground.',
      'Prefers holding tea cups by their rim rather than the handle.'
    ],
    gallery: [
      'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Levi Ackerman is the squad captain of the Special Operations Squad within the Survey Corps. He is widely touted as humanity\'s strongest soldier against the Titans.'
  },
  {
    id: 'frieren-character',
    name: 'Frieren',
    japaneseName: 'フリーレン',
    role: 'Protagonist',
    animeTitle: "Frieren: Beyond Journey's End",
    animeId: 'frieren',
    image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=800&auto=format&fit=crop',
    banner: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1600&auto=format&fit=crop',
    personality: ['Serene', 'Curious', 'Apparent Emotionless', 'Nostalgic', 'Meticulous Spell Collector'],
    abilities: ['Mana Concealment', 'Zoltraak (Ordinary Attack Magic)', 'Dispel Curse', 'Grimoire Deciphering'],
    voiceActor: {
      name: 'Atsumi Tanezaki',
      language: 'Japanese'
    },
    relationships: [
      { name: 'Himmel', relation: 'Deceased Hero & Inspiration' },
      { name: 'Fern', relation: 'Apprentice & Companion' },
      { name: 'Stark', relation: 'Vanguard Traveling Companion' }
    ],
    trivia: [
      'Over 1,000 years old, yet considers a decade-long quest a mere blip in time.',
      'Known by demons as "Frieren the Slayer" due to her relentless extermination spells.',
      'Has a weakness for mimics disguised as treasure chests.'
    ],
    gallery: [
      'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Frieren is an elven mage who was a member of the Hero Party that defeated the Demon King. Following Himmel\'s death, she embarks on a journey to Ende to speak with his soul.'
  },
  {
    id: 'lucy-edgerunners',
    name: 'Lucy MacLean',
    japaneseName: 'ルーシー',
    role: 'Main',
    animeTitle: 'Cyberpunk: Edgerunners',
    animeId: 'cyberpunk-edgerunners',
    image: 'https://images.unsplash.com/photo-1563089145-599997674d42?q=80&w=800&auto=format&fit=crop',
    banner: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1600&auto=format&fit=crop',
    personality: ['Enigmatic', 'Netrunner Genius', 'Secretly Romantic', 'Skeptical', 'Resilient'],
    abilities: ['Monowire Combat', 'Deep Dive Netrunning', 'Icebreaking Cyberware', 'Quickhack Overload'],
    voiceActor: {
      name: 'Aoi Yuuki',
      language: 'Japanese'
    },
    relationships: [
      { name: 'David Martinez', relation: 'Lover & Fellow Edgerunner' },
      { name: 'Maine', relation: 'Crew Leader' }
    ],
    trivia: [
      'Her dream was always to escape Night City and visit the Moon.',
      'Trained as a child netrunner by Arasaka Corporation before escaping.',
      'Uses deadly Monowire cyberware to slice through enemies and wires.'
    ],
    gallery: [
      'https://images.unsplash.com/photo-1563089145-599997674d42?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Lucyna Kushinada, better known as Lucy, is a skilled netrunner in Night City and a central character in Cyberpunk: Edgerunners.'
  }
];
