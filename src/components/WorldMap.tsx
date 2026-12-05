import React from 'react';
import { motion } from 'framer-motion';
import { Check, Lock, Compass, KeyRound, ChevronRight } from 'lucide-react';
import { HeroClass, MAP_NODES, MapNode, StageId } from '../data/questData';
import { soundEngine } from '../utils/soundEngine';

interface Props {
  hero: HeroClass;
  completedStages: Set<StageId>;
  onOpenStage: (stage: MapNode['id']) => void;
}

export const WorldMap: React.FC<Props> = ({ hero, completedStages, onOpenStage }) => {
  // Determine which node is currently active (first not-yet-completed node in sequence)
  const nextNodeIndex = MAP_NODES.findIndex((n) => !completedStages.has(n.id));
  const currentNode = nextNodeIndex === -1 ? MAP_NODES[MAP_NODES.length - 1] : MAP_NODES[nextNodeIndex];
  const keysCollected = Math.min(6, MAP_NODES.slice(0, 6).filter((n) => completedStages.has(n.id)).length);

  const isUnlocked = (idx: number) => {
    if (idx === 0) return true;
    return completedStages.has(MAP_NODES[idx - 1].id);
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-3 sm:px-4 py-4 pb-16">
      {/* Top Hero & Keys Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d4a44c]/30 bg-[#111320]/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <img
            src={hero.portrait}
            alt={hero.name}
            className="h-11 w-11 rounded-full border-2 border-[#f4d284]/75 object-cover"
          />
          <div>
            <div className="font-fantasy text-base font-bold text-[#fff4d6] leading-tight">
              Кристина · {hero.name}
            </div>
            <div className="text-xs text-[#b8ac96]">
              Туман войны рассеивается с каждым пройденным испытанием
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#d4a44c]/40 bg-[#1c1810]/80 px-3 py-1.5">
          <KeyRound className="h-4 w-4 text-[#f4d284]" />
          <span className="text-xs font-semibold text-[#fce3a2]">
            Печати ключа: {keysCollected} / 6
          </span>
        </div>
      </div>

      {/* Interactive Fantasy Map with Animated Fog of War */}
      <div className="fantasy-card fantasy-card-glow relative overflow-hidden rounded-3xl p-1.5 sm:p-2.5">
        <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#07080d]">
          <img
            src="./art/world-map.jpg"
            alt="Карта королевства"
            className="h-full w-full object-cover select-none"
          />

          {/* Subtle dark vignette */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(6,7,14,0.6)_100%)]" />

          {/* SVG Connecting Trails + Fog of War Shroud over locked nodes */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <filter id="fogBlur" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4.5" />
              </filter>
              <linearGradient id="goldTrail" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f4d284" />
                <stop offset="100%" stopColor="#fde68a" />
              </linearGradient>
            </defs>

            {/* Path segments */}
            {MAP_NODES.slice(0, -1).map((node, i) => {
              const next = MAP_NODES[i + 1];
              const lit = completedStages.has(node.id);
              return (
                <g key={node.id}>
                  <line
                    x1={node.x}
                    y1={node.y}
                    x2={next.x}
                    y2={next.y}
                    stroke={lit ? 'url(#goldTrail)' : 'rgba(212,164,76,0.22)'}
                    strokeWidth={lit ? '0.65' : '0.35'}
                    strokeDasharray={lit ? '1.8 1.2' : '1.2 1.8'}
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {/* Fog of War misty clouds covering locked locations */}
            {MAP_NODES.map((node, i) => {
              const unlocked = isUnlocked(i);
              if (unlocked) return null;
              return (
                <g key={`fog-${node.id}`} filter="url(#fogBlur)">
                  <ellipse
                    cx={node.x}
                    cy={node.y}
                    rx="13"
                    ry="15"
                    fill="rgba(8, 10, 20, 0.88)"
                  />
                  <ellipse
                    cx={node.x + 4}
                    cy={node.y - 3}
                    rx="9"
                    ry="10"
                    fill="rgba(22, 26, 46, 0.72)"
                  />
                </g>
              );
            })}
          </svg>

          {/* Interactive Map Pins */}
          {MAP_NODES.map((node, i) => {
            const done = completedStages.has(node.id);
            const unlocked = isUnlocked(i);
            const isCurrent = node.id === currentNode.id && !done;

            return (
              <div
                key={node.id}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
              >
                <motion.button
                  type="button"
                  disabled={!unlocked}
                  whileHover={unlocked ? { scale: 1.12 } : undefined}
                  whileTap={unlocked ? { scale: 0.94 } : undefined}
                  onClick={() => {
                    if (!unlocked) return;
                    soundEngine.playMapEnter();
                    onOpenStage(node.id);
                  }}
                  className={`relative flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-full border-2 transition-all ${
                    done
                      ? 'border-[#34d399] bg-[#0d281f]/95 text-[#6ee7b7] shadow-[0_0_18px_rgba(52,211,153,0.45)] cursor-pointer'
                      : isCurrent
                      ? 'border-[#fde68a] bg-gradient-to-br from-[#523912] to-[#1a1426] text-[#fff6d6] shadow-[0_0_26px_rgba(244,210,132,0.85)] cursor-pointer'
                      : 'border-[#5a5347]/50 bg-[#0d0f1a]/90 text-[#6e665a] cursor-not-allowed'
                  }`}
                  title={unlocked ? `${node.title} — ${node.subtitle}` : 'Скрыто туманом войны'}
                >
                  {isCurrent && (
                    <span className="absolute -inset-2 rounded-full border border-[#f4d284]/70 animate-ping opacity-55" />
                  )}
                  {done ? (
                    <Check className="h-4 w-4 sm:h-5 sm:w-5 stroke-[3]" />
                  ) : unlocked ? (
                    <span className="text-base sm:text-xl leading-none">{node.icon}</span>
                  ) : (
                    <Lock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  )}
                </motion.button>

                {/* Desktop floating label */}
                <div
                  className={`pointer-events-none mt-1 hidden sm:block whitespace-nowrap rounded-md px-2 py-0.5 text-center text-[11px] font-semibold backdrop-blur-md ${
                    isCurrent
                      ? 'bg-[#2a1f0b]/90 text-[#fde68a] border border-[#f4d284]/50'
                      : done
                      ? 'bg-[#0b1f18]/85 text-[#86efac] border border-[#34d399]/35'
                      : 'bg-[#0b0d17]/70 text-[#7d7465]'
                  }`}
                >
                  {unlocked ? node.title : '???'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Primary Action Card for Current Active Destination (super convenient on mobile!) */}
      <motion.div
        key={currentNode.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="fantasy-card mt-4 rounded-2xl p-4 sm:p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#f4d284]/50 bg-gradient-to-br from-[#35260e] to-[#17192b] text-2xl">
              {currentNode.icon}
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[#f4d284] uppercase">
                <Compass className="h-3.5 w-3.5" />
                <span>Локация {currentNode.stepNumber} из 7</span>
              </div>
              <h3 className="font-fantasy text-xl sm:text-2xl font-bold text-[#fff4d6]">
                {currentNode.title}
              </h3>
              <p className="text-sm text-[#cfc3aa]">{currentNode.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMapEnter();
              onOpenStage(currentNode.id);
            }}
            className="btn-gold inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm sm:text-base cursor-pointer"
          >
            <span>Войти в локацию</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Compact step pills so completed stages can also be replayed */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#d4a44c]/15 pt-3">
          {MAP_NODES.map((node, i) => {
            const done = completedStages.has(node.id);
            const unlocked = isUnlocked(i);
            return (
              <button
                key={node.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  soundEngine.playClick();
                  onOpenStage(node.id);
                }}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  done
                    ? 'border border-[#34d399]/40 bg-[#0d261e]/80 text-[#86efac] hover:bg-[#13382c] cursor-pointer'
                    : unlocked
                    ? 'border border-[#f4d284]/60 bg-[#2c210e]/90 text-[#fde68a] cursor-pointer'
                    : 'border border-white/10 bg-white/5 text-[#6d6558] cursor-not-allowed'
                }`}
              >
                <span>{unlocked ? node.icon : '🔒'}</span>
                <span>{unlocked ? node.title : 'Скрыто'}</span>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};
