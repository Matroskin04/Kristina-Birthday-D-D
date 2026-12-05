import React, { useEffect, useRef } from 'react';

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  hue: number;
}

export const EmberCanvas: React.FC<{ intensity?: 'calm' | 'intense' | 'gold' }> = ({
  intensity = 'calm',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = intensity === 'intense' ? 62 : intensity === 'gold' ? 50 : 34;

    const spawn = (randomY = false): Ember => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 10 + Math.random() * 40,
      vx: (Math.random() - 0.5) * (intensity === 'intense' ? 0.9 : 0.45),
      vy: -(0.35 + Math.random() * (intensity === 'intense' ? 1.5 : 0.85)),
      size: 1.1 + Math.random() * (intensity === 'gold' ? 2.8 : 2.2),
      alpha: 0.25 + Math.random() * 0.65,
      life: 0,
      maxLife: 180 + Math.random() * 240,
      hue: intensity === 'intense' ? 15 + Math.random() * 25 : 36 + Math.random() * 14,
    });

    const embers: Ember[] = Array.from({ length: count }, () => spawn(true));

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.life++;
        e.x += e.vx + Math.sin(e.life * 0.025 + i) * 0.22;
        e.y += e.vy;

        const progress = e.life / e.maxLife;
        const fade = progress < 0.15 ? progress / 0.15 : progress > 0.75 ? (1 - progress) / 0.25 : 1;
        const currentAlpha = Math.max(0, e.alpha * fade);

        const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.size * 3.4);
        grad.addColorStop(0, `hsla(${e.hue}, 96%, 76%, ${currentAlpha})`);
        grad.addColorStop(0.4, `hsla(${e.hue}, 90%, 58%, ${currentAlpha * 0.55})`);
        grad.addColorStop(1, `hsla(${e.hue}, 90%, 45%, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size * 3.4, 0, Math.PI * 2);
        ctx.fill();

        if (e.life >= e.maxLife || e.y < -20) {
          embers[i] = spawn(false);
        }
      }

      animId = requestAnimationFrame(tick);
    };

    tick();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
      aria-hidden="true"
    />
  );
};
