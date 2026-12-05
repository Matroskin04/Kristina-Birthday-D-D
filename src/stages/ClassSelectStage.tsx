import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Sparkles, Shield } from 'lucide-react';
import { HERO_CLASSES, HeroClass, HeroClassId } from '../data/questData';
import { soundEngine } from '../utils/soundEngine';

interface Props {
  onSelectClass: (classId: HeroClassId) => void;
}

export const ClassSelectStage: React.FC<Props> = ({ onSelectClass }) => {
  const [selected, setSelected] = useState<HeroClassId>('archmage');
  const activeHero: HeroClass = HERO_CLASSES.find((c) => c.id === selected) || HERO_CLASSES[0];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 pb-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 text-center"
      >
        <div className="text-xs font-semibold tracking-[0.26em] text-[#f4d284]/80 uppercase">
          Глава I · Воплощение героини
        </div>
        <h2 className="font-fantasy text-gold-gradient mt-1.5 text-3xl sm:text-4xl font-bold">
          Выбери свой образ в легенде
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm sm:text-base text-[#cfc3aa]">
          Каждое одеяние даёт свои характеристики, особые атаки в бою, реплики рассказчика и
          войдёт в твой личный лист персонажа в финале.
        </p>
      </motion.div>

      {/* 4 Portrait Cards Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {HERO_CLASSES.map((hero, idx) => {
          const isPicked = hero.id === selected;
          return (
            <motion.button
              key={hero.id}
              type="button"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              onClick={() => {
                soundEngine.playClick();
                setSelected(hero.id);
              }}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
                isPicked
                  ? 'border-[#f4d284] bg-[#171a2d] shadow-[0_0_28px_rgba(244,210,132,0.3)] -translate-y-1'
                  : 'border-[#d4a44c]/25 bg-[#10121f]/90 hover:border-[#d4a44c]/60'
              }`}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <img
                  src={hero.portrait}
                  alt={hero.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d17] via-[#0b0d17]/20 to-transparent" />
                {isPicked && (
                  <div className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#f4d284] text-[#140e04] shadow-lg">
                    <Check className="h-4 w-4 stroke-[3]" />
                  </div>
                )}
                <div className="absolute right-2.5 bottom-2.5 left-2.5">
                  <div className="font-fantasy text-base sm:text-lg font-bold leading-tight text-[#fff4d4]">
                    {hero.name}
                  </div>
                  <div className="text-[11px] text-[#d4a44c] line-clamp-1">{hero.subtitle}</div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Class Detail Sheet */}
      <motion.div
        key={activeHero.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="fantasy-card fantasy-card-glow mt-5 rounded-3xl p-5 sm:p-6"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2 sm:max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a44c]/40 bg-[#d4a44c]/10 px-3 py-1 text-xs font-medium text-[#f4d284]">
              <Shield className="h-3.5 w-3.5" />
              <span>{activeHero.outfitNote}</span>
            </div>
            <h3 className="font-fantasy text-2xl sm:text-3xl font-bold text-[#fff5dc]">
              {activeHero.name}
            </h3>
            <p className="font-serif-lore text-base sm:text-lg leading-relaxed text-[#e6dac3]">
              {activeHero.tagline}
            </p>
            <div className="pt-1 text-xs text-[#b3a792]">
              <span className="text-[#f4d284]">Особые приёмы:</span>{' '}
              {activeHero.attackNames[0]} · {activeHero.attackNames[1]}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:w-64 shrink-0">
            {activeHero.stats.map((st) => (
              <div
                key={st.label}
                className="rounded-xl border border-[#d4a44c]/25 bg-[#0b0d17]/80 px-3 py-2.5 text-center"
              >
                <div className="font-fantasy text-xl font-bold text-[#f4d284]">{st.value}</div>
                <div className="text-[11px] text-[#b3a792] leading-tight">{st.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClassChoose();
              onSelectClass(activeHero.id);
            }}
            className="btn-gold inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl px-8 py-3.5 text-base cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>Выйти на карту в образе «{activeHero.name}»</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
