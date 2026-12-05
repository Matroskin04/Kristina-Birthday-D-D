import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, FlaskConical, Sparkles, RotateCcw } from 'lucide-react';
import { HeroClass, POTION_INGREDIENTS, PotionIngredient } from '../data/questData';
import { soundEngine } from '../utils/soundEngine';

interface Props {
  hero: HeroClass;
  onComplete: (chosen: PotionIngredient[]) => void;
  onBackToMap: () => void;
  onUnlockAchievement: (id: string) => void;
}

export const PotionStage: React.FC<Props> = ({
  hero,
  onComplete,
  onBackToMap,
  onUnlockAchievement,
}) => {
  const [selected, setSelected] = useState<PotionIngredient[]>([]);
  const [brewed, setBrewed] = useState(false);

  useEffect(() => {
    const onDevSolve = () => {
      setSelected(POTION_INGREDIENTS.slice(0, 3));
      setBrewed(true);
      soundEngine.playCauldronBrew();
      onUnlockAchievement('alchemist');
    };
    window.addEventListener('dev-auto-solve', onDevSolve);
    return () => window.removeEventListener('dev-auto-solve', onDevSolve);
  }, [onUnlockAchievement]);

  const liquidColor =
    selected.length === 0
      ? '#4c1d95'
      : selected[selected.length - 1].color;

  const toggleIngredient = (ing: PotionIngredient) => {
    if (brewed) return;
    const exists = selected.find((s) => s.id === ing.id);
    if (exists) {
      soundEngine.playClick();
      setSelected((prev) => prev.filter((s) => s.id !== ing.id));
    } else if (selected.length < 3) {
      soundEngine.playIngredientDrop();
      setSelected((prev) => [...prev, ing]);
    }
  };

  const handleBrew = () => {
    if (selected.length < 3) return;
    soundEngine.playCauldronBrew();
    setBrewed(true);
    onUnlockAchievement('alchemist');
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-5 pb-16">
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          onBackToMap();
        }}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#cfc3aa] hover:text-[#f4d284] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Вернуться на карту</span>
      </button>

      <div className="fantasy-card mb-5 rounded-3xl p-5">
        <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#f4d284] uppercase">
          <FlaskConical className="h-4 w-4" />
          <span>Испытание 4 · Котёл Настроения</span>
        </div>
        <h2 className="font-fantasy text-gold-gradient mt-1 text-2xl sm:text-3xl font-bold">
          Алхимия Идеального Дня
        </h2>
        <p className="mt-1.5 font-serif-lore text-base sm:text-lg italic text-[#e5d9c3]">
          «{hero.narratorQuips.potion}»
        </p>
        <p className="mt-2 text-xs sm:text-sm text-[#b3a792]">
          Брось в котёл ровно <strong className="text-[#f4d284]">3 ингредиента</strong>, которые
          лучше всего заряжают твою ману перед решающей битвой!
        </p>
      </div>

      {/* Interactive Bubbling Cauldron Visual */}
      <div className="fantasy-card fantasy-card-glow relative mb-5 flex flex-col items-center overflow-hidden rounded-3xl p-6">
        <motion.div
          animate={{
            boxShadow: brewed
              ? `0 0 70px ${liquidColor}88`
              : `0 0 42px ${liquidColor}55`,
          }}
          className="relative flex h-44 w-44 items-center justify-center rounded-full"
        >
          {/* Rising magical bubbles */}
          {[0, 1, 2, 3, 4].map((b) => (
            <motion.span
              key={b}
              animate={{
                y: [10, -75],
                x: [(b - 2) * 14, (b - 2) * 18 + (b % 2 ? 8 : -8)],
                opacity: [0, 0.9, 0],
                scale: [0.5, 1.2, 0.4],
              }}
              transition={{
                duration: 1.8 + b * 0.25,
                repeat: Infinity,
                delay: b * 0.35,
                ease: 'easeOut',
              }}
              style={{ backgroundColor: liquidColor }}
              className="pointer-events-none absolute top-10 h-3 w-3 rounded-full blur-[1px]"
            />
          ))}

          {/* Stylized Dark Fantasy Cauldron SVG */}
          <svg viewBox="0 0 180 170" className="h-44 w-44 drop-shadow-[0_14px_24px_rgba(0,0,0,0.8)]">
            <defs>
              <radialGradient id="cauldronMetal" cx="35%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#3b3f5c" />
                <stop offset="60%" stopColor="#171929" />
                <stop offset="100%" stopColor="#090a12" />
              </radialGradient>
            </defs>
            {/* Glowing potion surface */}
            <ellipse cx="90" cy="54" rx="54" ry="15" fill={liquidColor} opacity="0.92" />
            <ellipse cx="90" cy="54" rx="40" ry="9" fill="#ffffff" opacity="0.22" />
            {/* Cauldron rim */}
            <ellipse
              cx="90"
              cy="54"
              rx="60"
              ry="17"
              fill="none"
              stroke="#d4a44c"
              strokeWidth="4"
            />
            {/* Cauldron body */}
            <path
              d="M32 56 C24 118, 48 152, 90 152 C132 152, 156 118, 148 56 C132 69, 48 69, 32 56 Z"
              fill="url(#cauldronMetal)"
              stroke="#d4a44c"
              strokeOpacity="0.45"
              strokeWidth="2"
            />
            {/* Golden rune sigil on cauldron belly */}
            <circle cx="90" cy="108" r="16" fill="none" stroke="#f4d284" strokeWidth="1.6" strokeOpacity="0.6" />
            <polygon points="90,94 102,116 78,116" fill="none" stroke="#f4d284" strokeWidth="1.4" strokeOpacity="0.7" />
          </svg>
        </motion.div>

        {/* Chosen Slots */}
        <div className="mt-2 flex items-center gap-2.5">
          {[0, 1, 2].map((slot) => {
            const ing = selected[slot];
            return (
              <div
                key={slot}
                className={`flex h-12 w-12 items-center justify-center rounded-2xl border text-2xl transition-all ${
                  ing
                    ? 'border-[#f4d284] bg-[#241e12] shadow-[0_0_16px_rgba(244,210,132,0.3)] scale-105'
                    : 'border-dashed border-[#d4a44c]/35 bg-[#0b0d17]/70 text-xs text-[#6f6659]'
                }`}
              >
                {ing ? ing.emoji : slot + 1}
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {!brewed ? (
            <motion.div
              key="brew-actions"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 flex items-center gap-3"
            >
              <button
                type="button"
                disabled={selected.length < 3}
                onClick={handleBrew}
                className="btn-gold inline-flex items-center gap-2 rounded-2xl px-7 py-3 text-sm sm:text-base cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>Сварить эликсир ({selected.length}/3)</span>
              </button>
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelected([]);
                  }}
                  className="btn-obsidian rounded-xl p-3 text-[#cfc3aa] hover:text-[#f4d284] cursor-pointer"
                  title="Очистить котёл"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="brewed-result"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 max-w-md text-center"
            >
              <div className="text-xs font-bold tracking-[0.2em] text-[#6ee7b7] uppercase">
                Эликсир готов!
              </div>
              <h3 className="font-fantasy text-2xl font-bold text-[#fff5dc] mt-1">
                Настойка «Сияние Кристины +29»
              </h3>
              <div className="mt-2 space-y-1 text-xs sm:text-sm text-[#e3d8c2]">
                {selected.map((s) => (
                  <div key={s.id}>
                    {s.emoji} <strong>{s.name}:</strong> {s.effect}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPotionDrink();
                  onComplete(selected);
                }}
                className="btn-gold mt-5 inline-flex items-center gap-2 rounded-2xl px-8 py-3.5 text-base cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>Выпить эликсир и забрать печать</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Ingredient Grid */}
      {!brewed && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {POTION_INGREDIENTS.map((ing) => {
            const isPicked = selected.some((s) => s.id === ing.id);
            const isMax = selected.length >= 3 && !isPicked;
            return (
              <motion.button
                key={ing.id}
                type="button"
                disabled={isMax}
                whileTap={{ scale: 0.96 }}
                onClick={() => toggleIngredient(ing)}
                className={`flex flex-col items-center rounded-2xl border p-3.5 text-center transition-all cursor-pointer ${
                  isPicked
                    ? 'border-[#f4d284] bg-[#241e12] shadow-[0_0_20px_rgba(244,210,132,0.28)]'
                    : isMax
                    ? 'border-white/10 bg-[#0d0f1b]/60 opacity-45 cursor-not-allowed'
                    : 'border-[#d4a44c]/25 bg-[#121526]/90 hover:border-[#d4a44c]/60'
                }`}
              >
                <span className="text-3xl mb-1.5">{ing.emoji}</span>
                <span className="text-xs sm:text-sm font-semibold text-[#fff4d6] leading-tight">
                  {ing.name}
                </span>
                <span className="mt-1 text-[11px] text-[#a59984] leading-tight">{ing.effect}</span>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
};
