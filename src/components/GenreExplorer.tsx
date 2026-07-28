import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import { 
  Swords, 
  Compass, 
  Wand2, 
  Rocket, 
  Brain, 
  Sparkles, 
  Heart, 
  Laugh, 
  Ghost, 
  Eye, 
  Trophy, 
  Coffee, 
  Crown, 
  Bot, 
  Network, 
  LayoutGrid, 
  ArrowRight, 
  Sparkle, 
  Flame,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Info
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAccentClasses } from '../utils/themeUtils';
import { animeApi } from '../services/animeApi';
import { Anime } from '../types';
import { AnimeCard } from './AnimeCard';

export interface GenreNodeData {
  id: string;
  name: string;
  description: string;
  gradient: string;
  accentColor: string;
  connections: string[]; // IDs of related genres
  vibeTag: string;
  iconName: string;
}

export const GENRE_NODES: GenreNodeData[] = [
  { 
    id: 'Action', 
    name: 'Action', 
    description: 'High-octane battles & explosive combat', 
    gradient: 'from-rose-600 via-red-600 to-rose-900',
    accentColor: '#f43f5e',
    connections: ['Adventure', 'Fantasy', 'Sci-Fi', 'Mecha', 'Sports'],
    vibeTag: 'Adrenaline & Power',
    iconName: 'Swords'
  },
  { 
    id: 'Adventure', 
    name: 'Adventure', 
    description: 'Grand journeys into unknown realms', 
    gradient: 'from-amber-600 via-orange-600 to-amber-900',
    accentColor: '#f59e0b',
    connections: ['Action', 'Fantasy', 'Sci-Fi', 'Historical'],
    vibeTag: 'Exploration & Lore',
    iconName: 'Compass'
  },
  { 
    id: 'Fantasy', 
    name: 'Fantasy', 
    description: 'Mythical beasts, magic & ancient legends', 
    gradient: 'from-purple-600 via-violet-600 to-indigo-900',
    accentColor: '#a855f7',
    connections: ['Action', 'Adventure', 'Supernatural', 'Romance'],
    vibeTag: 'Spells & Wonders',
    iconName: 'Wand2'
  },
  { 
    id: 'Sci-Fi', 
    name: 'Sci-Fi', 
    description: 'Futuristic cyberpunk, AI & space opera', 
    gradient: 'from-cyan-600 via-blue-600 to-cyan-900',
    accentColor: '#06b6d4',
    connections: ['Mecha', 'Psychological', 'Action', 'Adventure'],
    vibeTag: 'Future & Tech',
    iconName: 'Rocket'
  },
  { 
    id: 'Psychological', 
    name: 'Psychological', 
    description: 'Mind games, mystery & deep suspense', 
    gradient: 'from-fuchsia-600 via-pink-600 to-fuchsia-900',
    accentColor: '#d946ef',
    connections: ['Mystery', 'Horror', 'Sci-Fi', 'Drama'],
    vibeTag: 'Mind & Suspense',
    iconName: 'Brain'
  },
  { 
    id: 'Supernatural', 
    name: 'Supernatural', 
    description: 'Demons, spirits & occult powers', 
    gradient: 'from-violet-600 via-purple-600 to-violet-900',
    accentColor: '#8b5cf6',
    connections: ['Fantasy', 'Horror', 'Action', 'Mystery'],
    vibeTag: 'Occult & Magic',
    iconName: 'Sparkles'
  },
  { 
    id: 'Romance', 
    name: 'Romance', 
    description: 'Heartwarming love stories & drama', 
    gradient: 'from-pink-600 via-rose-500 to-pink-900',
    accentColor: '#ec4899',
    connections: ['Comedy', 'Drama', 'Slice of Life'],
    vibeTag: 'Passionate & Warm',
    iconName: 'Heart'
  },
  { 
    id: 'Comedy', 
    name: 'Comedy', 
    description: 'Hilarious gags & feel-good laughs', 
    gradient: 'from-yellow-500 via-amber-500 to-yellow-800',
    accentColor: '#eab308',
    connections: ['Romance', 'Slice of Life', 'Action'],
    vibeTag: 'Laughs & Joy',
    iconName: 'Laugh'
  },
  { 
    id: 'Horror', 
    name: 'Horror', 
    description: 'Spooky tales, chills & nightmare fuel', 
    gradient: 'from-emerald-600 via-teal-700 to-emerald-950',
    accentColor: '#10b981',
    connections: ['Supernatural', 'Psychological', 'Mystery'],
    vibeTag: 'Chills & Suspense',
    iconName: 'Ghost'
  },
  { 
    id: 'Mystery', 
    name: 'Mystery', 
    description: 'Detective cases & puzzling secrets', 
    gradient: 'from-sky-600 via-indigo-600 to-sky-950',
    accentColor: '#0ea5e9',
    connections: ['Psychological', 'Supernatural', 'Horror', 'Sci-Fi'],
    vibeTag: 'Secrets & Clues',
    iconName: 'Eye'
  },
  { 
    id: 'Sports', 
    name: 'Sports', 
    description: 'Team spirit, rivalry & athletic triumph', 
    gradient: 'from-lime-600 via-emerald-600 to-lime-900',
    accentColor: '#84cc16',
    connections: ['Action', 'Drama'],
    vibeTag: 'Rivalry & Fire',
    iconName: 'Trophy'
  },
  { 
    id: 'Slice of Life', 
    name: 'Slice of Life', 
    description: 'Cozy everyday moments & warmth', 
    gradient: 'from-teal-600 via-cyan-600 to-teal-900',
    accentColor: '#14b8a6',
    connections: ['Comedy', 'Romance'],
    vibeTag: 'Cozy & Heartfelt',
    iconName: 'Coffee'
  },
  { 
    id: 'Drama', 
    name: 'Drama', 
    description: 'Emotional stories & profound human bonds', 
    gradient: 'from-indigo-600 via-violet-700 to-indigo-950',
    accentColor: '#6366f1',
    connections: ['Romance', 'Psychological', 'Sports'],
    vibeTag: 'Deep Emotion',
    iconName: 'Crown'
  },
  { 
    id: 'Mecha', 
    name: 'Mecha', 
    description: 'Giant robots, piloting & armor wars', 
    gradient: 'from-blue-600 via-slate-700 to-blue-950',
    accentColor: '#3b82f6',
    connections: ['Sci-Fi', 'Action'],
    vibeTag: 'Robotics & Armor',
    iconName: 'Bot'
  },
];

export interface D3GenreNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  description: string;
  accentColor: string;
  vibeTag: string;
  connections: string[];
}

export interface D3GenreLink extends d3.SimulationLinkDatum<D3GenreNode> {
  source: string | D3GenreNode;
  target: string | D3GenreNode;
  strength: number; // 0.5 to 0.98
  label: string;
}

// Pairwise connections with connection strength & labels
const GENRE_LINKS_DATA: { source: string; target: string; strength: number; label: string }[] = [
  { source: 'Action', target: 'Adventure', strength: 0.95, label: '95% Combat Lore' },
  { source: 'Action', target: 'Fantasy', strength: 0.90, label: '90% Magic Battles' },
  { source: 'Action', target: 'Sci-Fi', strength: 0.85, label: '85% Cyber Warfare' },
  { source: 'Action', target: 'Mecha', strength: 0.88, label: '88% Mech Combat' },
  { source: 'Action', target: 'Sports', strength: 0.78, label: '78% Competitive Fire' },
  { source: 'Adventure', target: 'Fantasy', strength: 0.92, label: '92% Mythic Quest' },
  { source: 'Adventure', target: 'Sci-Fi', strength: 0.82, label: '82% Space Exploration' },
  { source: 'Fantasy', target: 'Supernatural', strength: 0.88, label: '88% Occult Magic' },
  { source: 'Fantasy', target: 'Romance', strength: 0.72, label: '72% Fairy Tale' },
  { source: 'Sci-Fi', target: 'Mecha', strength: 0.94, label: '94% Robotics' },
  { source: 'Sci-Fi', target: 'Psychological', strength: 0.84, label: '84% Dystopian Mind' },
  { source: 'Psychological', target: 'Mystery', strength: 0.90, label: '90% Mind Secrets' },
  { source: 'Psychological', target: 'Horror', strength: 0.86, label: '86% Nightmare' },
  { source: 'Psychological', target: 'Drama', strength: 0.80, label: '80% Emotional Depth' },
  { source: 'Supernatural', target: 'Horror', strength: 0.87, label: '87% Spooky Spirits' },
  { source: 'Supernatural', target: 'Mystery', strength: 0.82, label: '82% Paranormal Clues' },
  { source: 'Romance', target: 'Comedy', strength: 0.92, label: '92% Rom-Com Beats' },
  { source: 'Romance', target: 'Drama', strength: 0.89, label: '89% Passionate Drama' },
  { source: 'Romance', target: 'Slice of Life', strength: 0.85, label: '85% Heartwarming' },
  { source: 'Comedy', target: 'Slice of Life', strength: 0.88, label: '88% Cozy Laughs' },
  { source: 'Comedy', target: 'Action', strength: 0.75, label: '75% Gag Battles' },
  { source: 'Horror', target: 'Mystery', strength: 0.81, label: '81% Creepy Secrets' },
  { source: 'Sports', target: 'Drama', strength: 0.79, label: '79% Rivalry Triumph' },
];

function getGenreIcon(name: string) {
  switch (name) {
    case 'Action': return <Swords className="w-4 h-4" />;
    case 'Adventure': return <Compass className="w-4 h-4" />;
    case 'Fantasy': return <Wand2 className="w-4 h-4" />;
    case 'Sci-Fi': return <Rocket className="w-4 h-4" />;
    case 'Psychological': return <Brain className="w-4 h-4" />;
    case 'Supernatural': return <Sparkles className="w-4 h-4" />;
    case 'Romance': return <Heart className="w-4 h-4" />;
    case 'Comedy': return <Laugh className="w-4 h-4" />;
    case 'Horror': return <Ghost className="w-4 h-4" />;
    case 'Mystery': return <Eye className="w-4 h-4" />;
    case 'Sports': return <Trophy className="w-4 h-4" />;
    case 'Slice of Life': return <Coffee className="w-4 h-4" />;
    case 'Drama': return <Crown className="w-4 h-4" />;
    case 'Mecha': return <Bot className="w-4 h-4" />;
    default: return <Sparkles className="w-4 h-4" />;
  }
}

export const GenreExplorer: React.FC = () => {
  const { setFilters, setActiveTab, themeSettings } = useStore();
  const accent = getAccentClasses(themeSettings.accent);

  const [selectedGenreId, setSelectedGenreId] = useState<string>('Action');
  const [hoveredGenreId, setHoveredGenreId] = useState<string | null>(null);
  const [hoveredLink, setHoveredLink] = useState<{ source: string; target: string; strength: number; label: string } | null>(null);
  const [viewMode, setViewMode] = useState<'graph' | 'grid'>('graph');

  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomGroupRef = useRef<SVGGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const simulationRef = useRef<d3.Simulation<D3GenreNode, D3GenreLink> | null>(null);

  const activeGenre = GENRE_NODES.find((g) => g.id === selectedGenreId) || GENRE_NODES[0];

  // Connected node IDs for active selected node
  const connectedIds = useMemo(() => {
    return activeGenre.connections;
  }, [activeGenre]);

  // Loaded anime titles for current selected genre
  const allAnime = animeApi.getAllLoadedAnime();
  const clusterAnime = useMemo(() => {
    return allAnime.filter((a) =>
      a.genres.some((g) => g.toLowerCase() === activeGenre.name.toLowerCase())
    ).slice(0, 4);
  }, [allAnime, activeGenre]);

  // Navigate to catalog with selected genre
  const handleApplyGenreFilter = (genreName: string) => {
    setFilters({ selectedGenre: genreName, searchQuery: '' });
    setActiveTab('trending');
  };

  // D3 Force Simulation Setup
  useEffect(() => {
    if (viewMode !== 'graph' || !svgRef.current) return;

    const width = 880;
    const height = 520;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous renders

    // SVG Defs: Glow Filters & Gradients
    const defs = svg.append('defs');

    // Drop shadow glow filter
    const filter = defs.append('filter')
      .attr('id', 'neonGlow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    filter.append('feGaussianBlur')
      .attr('stdDeviation', '4')
      .attr('result', 'coloredBlur');

    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Main Zoom Group
    const g = svg.append('g').attr('class', 'main-zoom-group');
    zoomGroupRef.current = g.node();

    // Setup Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 2.5])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    zoomBehaviorRef.current = zoom;
    svg.call(zoom as any);

    // Initial Zoom transform centered
    svg.call(zoom.transform as any, d3.zoomIdentity.translate(0, 0).scale(1));

    // Prepare Node & Link Data clones
    const nodesData: D3GenreNode[] = GENRE_NODES.map((n) => ({
      id: n.id,
      name: n.name,
      description: n.description,
      accentColor: n.accentColor,
      vibeTag: n.vibeTag,
      connections: n.connections,
    }));

    const linksData: D3GenreLink[] = GENRE_LINKS_DATA.map((l) => ({
      source: l.source,
      target: l.target,
      strength: l.strength,
      label: l.label,
    }));

    // Force Simulation Setup
    const simulation = d3.forceSimulation<D3GenreNode, D3GenreLink>(nodesData)
      .force('charge', d3.forceManyBody().strength(-350))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide(55))
      .force('link', d3.forceLink<D3GenreNode, D3GenreLink>(linksData)
        .id((d) => d.id)
        .distance((l: any) => {
          // If link is connected to selectedGenreId, pull in closer (shorter distance)
          const sId = typeof l.source === 'object' ? l.source.id : l.source;
          const tId = typeof l.target === 'object' ? l.target.id : l.target;
          if (sId === selectedGenreId || tId === selectedGenreId) {
            return 90; // Pull closer!
          }
          return 170;
        })
        .strength((l: any) => l.strength || 0.7)
      );

    simulationRef.current = simulation;

    // Render SVG Link Elements
    const linkGroup = g.append('g').attr('class', 'links');
    const links = linkGroup.selectAll('g.link-wrapper')
      .data(linksData)
      .enter()
      .append('g')
      .attr('class', 'link-wrapper');

    // Background wide glow line
    const linkGlow = links.append('line')
      .attr('class', 'link-glow')
      .attr('stroke', '#8b5cf6')
      .attr('stroke-opacity', 0)
      .attr('stroke-width', 6)
      .attr('filter', 'url(#neonGlow)');

    // Visible connection line
    const linkLines = links.append('line')
      .attr('class', 'link-line')
      .attr('stroke', (d) => {
        const sId = typeof d.source === 'object' ? (d.source as any).id : d.source;
        const tId = typeof d.target === 'object' ? (d.target as any).id : d.target;
        if (sId === selectedGenreId || tId === selectedGenreId) {
          return '#a855f7'; // Glowing purple accent for active links
        }
        return '#3f3f46';
      })
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', (d) => (d.strength ? d.strength * 3 : 2))
      .attr('stroke-dasharray', (d) => {
        const sId = typeof d.source === 'object' ? (d.source as any).id : d.source;
        const tId = typeof d.target === 'object' ? (d.target as any).id : d.target;
        return (sId === selectedGenreId || tId === selectedGenreId) ? '6 3' : 'none';
      });

    // Link Connection Badge Midpoint Group
    const linkBadges = links.append('g')
      .attr('class', 'link-badge')
      .style('cursor', 'pointer')
      .style('display', (d) => {
        const sId = typeof d.source === 'object' ? (d.source as any).id : d.source;
        const tId = typeof d.target === 'object' ? (d.target as any).id : d.target;
        return (sId === selectedGenreId || tId === selectedGenreId) ? 'block' : 'none';
      });

    linkBadges.append('rect')
      .attr('rx', 8)
      .attr('ry', 8)
      .attr('width', 90)
      .attr('height', 20)
      .attr('x', -45)
      .attr('y', -10)
      .attr('fill', '#09090b')
      .attr('stroke', '#a855f7')
      .attr('stroke-width', 1.5);

    linkBadges.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', '#e4e4e7')
      .attr('font-size', '9px')
      .attr('font-weight', 'bold')
      .text((d) => d.label);

    // Hover listeners on links
    links
      .on('mouseenter', (event, d) => {
        setHoveredLink({
          source: typeof d.source === 'object' ? (d.source as any).id : d.source,
          target: typeof d.target === 'object' ? (d.target as any).id : d.target,
          strength: d.strength,
          label: d.label
        });
      })
      .on('mouseleave', () => setHoveredLink(null));

    // Render SVG Node Elements
    const nodeGroup = g.append('g').attr('class', 'nodes');
    const nodeWrappers = nodeGroup.selectAll('g.node')
      .data(nodesData)
      .enter()
      .append('g')
      .attr('class', 'node')
      .style('cursor', 'pointer');

    // Outer Halo Circle
    nodeWrappers.append('circle')
      .attr('class', 'outer-halo')
      .attr('r', (d) => (d.id === selectedGenreId ? 38 : 30))
      .attr('fill', (d) => d.accentColor)
      .attr('fill-opacity', (d) => (d.id === selectedGenreId ? 0.35 : 0.1))
      .attr('stroke', (d) => (d.id === selectedGenreId ? '#ffffff' : d.accentColor))
      .attr('stroke-width', (d) => (d.id === selectedGenreId ? 2.5 : 1))
      .attr('stroke-dasharray', (d) => (d.connections.includes(selectedGenreId) ? '4 2' : 'none'))
      .attr('filter', (d) => (d.id === selectedGenreId ? 'url(#neonGlow)' : 'none'));

    // Inner Solid Node Circle
    nodeWrappers.append('circle')
      .attr('class', 'inner-circle')
      .attr('r', (d) => (d.id === selectedGenreId ? 26 : 22))
      .attr('fill', '#09090b')
      .attr('stroke', (d) => d.accentColor)
      .attr('stroke-width', 2);

    // Node Name Label
    nodeWrappers.append('text')
      .attr('class', 'node-label')
      .attr('text-anchor', 'middle')
      .attr('dy', (d) => (d.id === selectedGenreId ? 48 : 42))
      .attr('fill', (d) => (d.id === selectedGenreId ? '#ffffff' : '#a1a1aa'))
      .attr('font-size', (d) => (d.id === selectedGenreId ? '13px' : '11px'))
      .attr('font-weight', (d) => (d.id === selectedGenreId ? '900' : '700'))
      .text((d) => d.name);

    // Connection Badge indicator on Node top-right
    const badgeGroups = nodeWrappers.append('g')
      .attr('class', 'node-badge')
      .style('display', (d) => (d.connections.includes(selectedGenreId) ? 'block' : 'none'));

    badgeGroups.append('circle')
      .attr('cx', 18)
      .attr('cy', -18)
      .attr('r', 8)
      .attr('fill', '#8b5cf6')
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 1.5);

    badgeGroups.append('text')
      .attr('x', 18)
      .attr('y', -18)
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', '#ffffff')
      .attr('font-size', '8px')
      .attr('font-weight', 'bold')
      .text('★');

    // Drag behavior with d3.drag
    const drag = d3.drag<SVGGElement, D3GenreNode>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    nodeWrappers.call(drag as any);

    // Click handler to select node & pull in related nodes
    nodeWrappers.on('click', (event, d) => {
      event.stopPropagation();
      setSelectedGenreId(d.id);
      
      // Re-heat simulation with physics pull towards selected node
      simulation.alpha(0.6).restart();
    });

    nodeWrappers.on('mouseenter', (event, d) => setHoveredGenreId(d.id));
    nodeWrappers.on('mouseleave', () => setHoveredGenreId(null));

    // Simulation Tick Updates
    simulation.on('tick', () => {
      // Update Link Line positions
      linkLines
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      linkGlow
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      // Update Link Midpoint Badges
      linkBadges.attr('transform', (d: any) => {
        const midX = (d.source.x + d.target.x) / 2;
        const midY = (d.source.y + d.target.y) / 2;
        return `translate(${midX}, ${midY})`;
      });

      // Update Node positions
      nodeWrappers.attr('transform', (d) => `translate(${d.x}, ${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [viewMode, selectedGenreId]);

  // Zoom control helpers
  const handleZoomIn = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.scaleBy as any, 1.25);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.scaleBy as any, 0.8);
    }
  };

  const handleResetZoom = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(400).call(zoomBehaviorRef.current.transform as any, d3.zoomIdentity);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header & Mode Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30 text-xs font-bold uppercase tracking-wider">
            <Network className="w-3.5 h-3.5 text-violet-400" /> Interactive D3 Physics Map
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white font-sans tracking-tight">
            Force-Directed Genre Cluster Graph
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
            Click any genre node to trigger force-directed physics — pulling in related genres and revealing cross-over connection strengths.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center p-1 rounded-2xl bg-zinc-900 border border-white/10 self-start md:self-auto">
          <button
            onClick={() => setViewMode('graph')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              viewMode === 'graph'
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/30'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Network className="w-4 h-4" /> D3 Force Graph
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              viewMode === 'grid'
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/30'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-4 h-4" /> Standard Grid
          </button>
        </div>
      </div>

      {/* GRAPH VIEW MODE */}
      {viewMode === 'graph' && (
        <div className="space-y-8">
          {/* Interactive D3 Canvas Container */}
          <div className="relative rounded-3xl bg-zinc-950/90 border border-white/10 overflow-hidden shadow-2xl backdrop-blur-2xl">
            {/* Top Toolbar overlay */}
            <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
              <div className="flex items-center gap-2 pointer-events-auto bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/10 text-xs font-bold text-zinc-300">
                <Sparkle className="w-3.5 h-3.5 text-violet-400" />
                <span>Selected Cluster: <strong style={{ color: activeGenre.accentColor }}>{activeGenre.name}</strong></span>
              </div>

              {/* D3 Zoom / Pan Control Buttons */}
              <div className="flex items-center gap-1.5 pointer-events-auto bg-black/60 backdrop-blur-md p-1.5 rounded-2xl border border-white/10">
                <button
                  onClick={handleZoomIn}
                  title="Zoom In"
                  className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white transition-all"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={handleZoomOut}
                  title="Zoom Out"
                  className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white transition-all"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={handleResetZoom}
                  title="Reset View"
                  className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white transition-all"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* D3 SVG Canvas */}
            <svg
              ref={svgRef}
              viewBox="0 0 880 520"
              className="w-full h-[450px] sm:h-[520px] cursor-grab active:cursor-grabbing select-none"
            >
              {/* CSS Animations embedded inside SVG */}
              <style>{`
                @keyframes dashFlow {
                  to {
                    stroke-dashoffset: -30;
                  }
                }
                .link-line {
                  animation: dashFlow 1.2s linear infinite;
                }
              `}</style>
            </svg>

            {/* Bottom Legend overlay */}
            <div className="p-3 bg-zinc-900/90 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] text-zinc-400">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                  Active Cluster
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-600 border border-violet-400" />
                  Connected Bridge
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-0.5 bg-violet-400 border-dashed" />
                  Animated Connection Line
                </span>
              </div>
              <span className="font-mono text-zinc-500">
                Drag nodes to reposition • Scroll to zoom
              </span>
            </div>
          </div>

          {/* Selected Genre Detail Hub & Related Titles */}
          <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900/90 border border-white/10 space-y-6 shadow-2xl relative overflow-hidden backdrop-blur-xl">
            {/* Header info for selected cluster */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-white/10 pb-6">
              <div className="flex items-start gap-4">
                <div 
                  className="p-4 rounded-2xl bg-black border border-white/20 text-white text-2xl shadow-xl flex-shrink-0"
                  style={{ color: activeGenre.accentColor, borderColor: `${activeGenre.accentColor}60` }}
                >
                  {getGenreIcon(activeGenre.name)}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span 
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white border"
                      style={{ backgroundColor: `${activeGenre.accentColor}25`, borderColor: `${activeGenre.accentColor}50` }}
                    >
                      {activeGenre.vibeTag}
                    </span>
                    <span className="text-xs text-zinc-400 font-mono">
                      {activeGenre.connections.length} Direct Bridges
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-white font-sans">
                    {activeGenre.name} Cluster
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300">
                    {activeGenre.description}
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleApplyGenreFilter(activeGenre.name)}
                className="px-6 py-3.5 rounded-2xl bg-white hover:bg-violet-400 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xl hover:shadow-[0_0_25px_rgba(167,139,250,0.5)] transition-all shrink-0"
              >
                Explore All {activeGenre.name} Titles <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Related Genre Connections Bridges */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                <Sparkle className="w-3.5 h-3.5 text-violet-400" /> Connected Thematic Genre Bridges
              </h4>
              <div className="flex flex-wrap gap-2">
                {activeGenre.connections.map((connId) => {
                  const connNode = GENRE_NODES.find((g) => g.id === connId);
                  if (!connNode) return null;
                  const linkData = GENRE_LINKS_DATA.find(
                    (l) => (l.source === activeGenre.id && l.target === connId) || (l.source === connId && l.target === activeGenre.id)
                  );

                  return (
                    <button
                      key={connId}
                      onClick={() => setSelectedGenreId(connNode.id)}
                      className="px-3.5 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-zinc-200 border border-white/10 hover:border-violet-500/40 text-xs font-medium flex items-center gap-2 transition-all group"
                    >
                      <span className="p-1 rounded-lg bg-black text-violet-400 group-hover:scale-110 transition-transform">
                        {getGenreIcon(connNode.name)}
                      </span>
                      <span>{connNode.name}</span>
                      {linkData && (
                        <span className="text-[10px] text-violet-400 font-mono font-bold bg-violet-500/10 px-1.5 py-0.5 rounded-md border border-violet-500/20">
                          {linkData.label}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Popular Anime Cards within Cluster */}
            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-300 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-rose-400" /> Top Anime in {activeGenre.name}
                </h4>
                <button
                  onClick={() => handleApplyGenreFilter(activeGenre.name)}
                  className="text-xs text-violet-400 hover:text-violet-300 font-bold flex items-center gap-1"
                >
                  View Full Catalog ({allAnime.length}+) <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {clusterAnime.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {clusterAnime.map((anime) => (
                    <AnimeCard key={anime.id} anime={anime} />
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center rounded-2xl bg-zinc-950/60 border border-white/5 space-y-2">
                  <p className="text-xs text-zinc-400">Loading titles for this genre cluster...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GRID VIEW MODE */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GENRE_NODES.map((g) => (
            <div
              key={g.id}
              onClick={() => handleApplyGenreFilter(g.name)}
              className="group relative rounded-2xl p-6 bg-zinc-900/60 border border-white/10 hover:border-white/30 cursor-pointer overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${g.gradient} opacity-20 group-hover:opacity-40 transition-opacity`} />
              
              <div className="relative z-10 flex items-start gap-4">
                <div className="p-3 rounded-xl bg-black/60 border border-white/15 text-white group-hover:scale-110 transition-transform">
                  {getGenreIcon(g.name)}
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors font-sans">
                    {g.name}
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-2">{g.description}</p>
                  <span className="inline-block mt-2 text-[10px] font-bold text-violet-400 uppercase tracking-wider">
                    {g.connections.length} Connected Genres →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
