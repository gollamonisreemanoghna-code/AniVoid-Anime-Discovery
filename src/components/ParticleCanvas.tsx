import React, { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { ParticleTheme } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  maxAlpha: number;
  pulseSpeed: number;
  rotation?: number;
  rotationSpeed?: number;
}

export const ParticleCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { themeSettings } = useStore();
  const particleTheme: ParticleTheme = themeSettings.particleTheme || 'Galaxy';

  const mousePos = useRef({ x: -1000, y: -1000 });

  useEffect(() => {
    if (!themeSettings.enableParticleBg) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    };

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);

    let particles: Particle[] = [];

    const getThemeColors = (theme: ParticleTheme): string[] => {
      switch (theme) {
        case 'Galaxy':
          return ['rgba(139, 92, 246, ', 'rgba(99, 102, 241, ', 'rgba(56, 189, 248, ', 'rgba(236, 72, 153, '];
        case 'Rain':
          return ['rgba(56, 189, 248, ', 'rgba(147, 197, 253, ', 'rgba(99, 102, 241, '];
        case 'Cherry Blossoms':
          return ['rgba(244, 114, 182, ', 'rgba(251, 113, 133, ', 'rgba(253, 164, 175, '];
        case 'Snow':
          return ['rgba(255, 255, 255, ', 'rgba(224, 242, 254, '];
        case 'Aurora':
          return ['rgba(52, 211, 153, ', 'rgba(129, 140, 248, ', 'rgba(192, 132, 252, '];
        case 'Fireflies':
          return ['rgba(250, 204, 21, ', 'rgba(234, 179, 8, ', 'rgba(163, 230, 53, '];
        case 'Floating Dust':
          return ['rgba(212, 212, 216, ', 'rgba(161, 161, 170, '];
        case 'Magical Sparks':
          return ['rgba(217, 70, 239, ', 'rgba(168, 85, 247, ', 'rgba(245, 158, 11, '];
        default:
          return ['rgba(139, 92, 246, '];
      }
    };

    const initParticles = () => {
      particles = [];
      const count = themeSettings.reducedMotion ? 25 : width < 768 ? 40 : 85;
      const colors = getThemeColors(particleTheme);

      for (let i = 0; i < count; i++) {
        const colorBase = colors[Math.floor(Math.random() * colors.length)];
        let vx = (Math.random() - 0.5) * 0.6;
        let vy = (Math.random() - 0.5) * 0.6;
        let size = Math.random() * 2.5 + 1;

        if (particleTheme === 'Rain') {
          vx = (Math.random() - 0.5) * 0.2;
          vy = Math.random() * 4 + 3;
          size = Math.random() * 1.5 + 1;
        } else if (particleTheme === 'Snow' || particleTheme === 'Cherry Blossoms') {
          vx = (Math.random() - 0.5) * 0.5;
          vy = Math.random() * 1 + 0.5;
          size = Math.random() * 3 + 1.5;
        } else if (particleTheme === 'Magical Sparks') {
          vx = (Math.random() - 0.5) * 1.2;
          vy = -(Math.random() * 1.5 + 0.5);
          size = Math.random() * 2 + 1;
        }

        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx,
          vy,
          size,
          alpha: Math.random() * 0.5 + 0.2,
          maxAlpha: Math.random() * 0.6 + 0.3,
          color: colorBase,
          pulseSpeed: Math.random() * 0.02 + 0.005,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.02,
        });
      }
    };

    initParticles();

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Render each particle based on theme behavior
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        if (p.rotation !== undefined && p.rotationSpeed !== undefined) {
          p.rotation += p.rotationSpeed;
        }

        // Pulse alpha
        p.alpha += p.pulseSpeed;
        if (p.alpha > p.maxAlpha || p.alpha < 0.1) {
          p.pulseSpeed = -p.pulseSpeed;
        }

        // Wrap boundaries
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        // Draw particle shape
        ctx.beginPath();
        if (particleTheme === 'Cherry Blossoms') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation || 0);
          ctx.fillStyle = `${p.color}${p.alpha})`;
          ctx.ellipse(0, 0, p.size * 1.8, p.size * 0.9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (particleTheme === 'Rain') {
          ctx.strokeStyle = `${p.color}${p.alpha * 0.8})`;
          ctx.lineWidth = p.size;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 2, p.y + 12);
          ctx.stroke();
        } else {
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `${p.color}${p.alpha})`;
          ctx.shadowBlur = particleTheme === 'Fireflies' || particleTheme === 'Aurora' ? 12 : 6;
          ctx.shadowColor = `${p.color}0.8)`;
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Connect nearby particles for Galaxy or Sparks
        if ((particleTheme === 'Galaxy' || particleTheme === 'Aurora' || particleTheme === 'Magical Sparks') && !themeSettings.reducedMotion) {
          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx = p.x - p2.x;
            const dy = p.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 100) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `${p.color}${(1 - dist / 100) * 0.15})`;
              ctx.lineWidth = 0.5;
              ctx.stroke();
            }
          }
        }

        // Mouse proximity interaction
        if (mousePos.current.x > 0) {
          const mdx = p.x - mousePos.current.x;
          const mdy = p.y - mousePos.current.y;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mousePos.current.x, mousePos.current.y);
            ctx.strokeStyle = `${p.color}${(1 - mdist / 120) * 0.35})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [themeSettings.enableParticleBg, particleTheme, themeSettings.reducedMotion]);

  if (!themeSettings.enableParticleBg) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-1000 opacity-70"
    />
  );
};
