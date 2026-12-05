import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface ScratchRevealProps {
  children: React.ReactNode;
  promptText?: string;
  onRevealed?: () => void;
  forceRevealed?: boolean;
  className?: string;
}

export const ScratchReveal: React.FC<ScratchRevealProps> = ({
  children,
  promptText = 'Сотри магическую пыль пальцем',
  onRevealed,
  forceRevealed = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (forceRevealed) setRevealed(true);
  }, [forceRevealed]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || revealed) return;

    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(240, rect.width) * dpr;
    canvas.height = Math.max(110, rect.height) * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    // Shimmering obsidian-gold stardust coat
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#1c182c');
    grad.addColorStop(0.5, '#312618');
    grad.addColorStop(1, '#181a2e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle golden speckles & runic dust
    for (let i = 0; i < 180; i++) {
      const rx = Math.random() * w;
      const ry = Math.random() * h;
      const r = 0.6 + Math.random() * 2.1;
      ctx.fillStyle =
        i % 3 === 0
          ? `rgba(244, 210, 132, ${0.25 + Math.random() * 0.55})`
          : `rgba(167, 139, 250, ${0.15 + Math.random() * 0.35})`;
      ctx.beginPath();
      ctx.arc(rx, ry, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center prompt inscription on the dust layer
    ctx.fillStyle = 'rgba(244, 210, 132, 0.88)';
    ctx.font = '600 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`✦  ${promptText}  ✦`, w / 2, h / 2);
  }, [promptText, revealed]);

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    const imgData = ctx.getImageData(0, 0, width, height).data;
    let transparent = 0;
    const step = 32; // sample every 32nd pixel for speed
    let total = 0;
    for (let i = 3; i < imgData.length; i += 4 * step) {
      total++;
      if (imgData[i] < 40) transparent++;
    }
    if (total > 0 && transparent / total > 0.44) {
      setRevealed(true);
      soundEngine.playDustReveal();
      onRevealed?.();
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    const r = 26;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.75, 'rgba(0,0,0,0.88)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current++;
    if (strokeCountRef.current % 10 === 0) {
      checkProgress();
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl border border-[#d4a44c]/45 bg-[#0c0e18] select-none ${className}`}
    >
      <div className="relative z-0">{children}</div>

      {!revealed && (
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            isDrawingRef.current = true;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            isDrawingRef.current = false;
            checkProgress();
          }}
          onPointerCancel={() => {
            isDrawingRef.current = false;
          }}
          className="absolute inset-0 z-10 h-full w-full cursor-pointer touch-none transition-opacity duration-500"
        />
      )}

      {!revealed && (
        <button
          type="button"
          onClick={() => {
            setRevealed(true);
            soundEngine.playDustReveal();
            onRevealed?.();
          }}
          className="absolute right-2.5 bottom-2 z-20 flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] text-[#f4d284]/80 hover:text-[#fff3cc] backdrop-blur-sm"
        >
          <Sparkles className="h-3 w-3" />
          Сдуть пыль
        </button>
      )}
    </div>
  );
};
