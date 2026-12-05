import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Check,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { HeroClass, TRAVELS, TravelItem } from '../data/questData';
import { soundEngine } from '../utils/soundEngine';

interface Props {
  hero: HeroClass;
  onComplete: () => void;
  onBackToMap: () => void;
  onUnlockAchievement: (id: string) => void;
}

export const TimekeeperStage: React.FC<Props> = ({
  hero,
  onComplete,
  onBackToMap,
  onUnlockAchievement,
}) => {
  // Initial shuffled timeline (not sorted!)
  const [items, setItems] = useState<TravelItem[]>(() => [
    TRAVELS[3], // Jan 2026
    TRAVELS[1], // Oct 2024
    TRAVELS[5], // Oct 2026
    TRAVELS[0], // 2020
    TRAVELS[4], // Jul 2026
    TRAVELS[2], // Apr 2025
  ]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [showHintIds, setShowHintIds] = useState<Record<string, boolean>>({});
  const [wrongIds, setWrongIds] = useState<Record<string, boolean>>({});
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    const onDevSolve = () => {
      setItems([...TRAVELS]);
      setWrongIds({});
      setSelectedIdx(null);
      setSolved(true);
      soundEngine.playTimekeeperWin();
      onUnlockAchievement('time_master');
    };
    window.addEventListener('dev-auto-solve', onDevSolve);
    return () => window.removeEventListener('dev-auto-solve', onDevSolve);
  }, [onUnlockAchievement]);

  const moveItem = (index: number, delta: number) => {
    if (solved) return;
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    soundEngine.playClockTick();
    setItems((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
    setWrongIds({});
    setSelectedIdx(null);
  };

  const reorderByDrop = (fromIndex: number, toIndex: number) => {
    if (solved || fromIndex === toIndex) return;
    soundEngine.playClockTick();
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
    setWrongIds({});
    setSelectedIdx(null);
  };

  const handleCardTap = (index: number) => {
    if (solved) return;
    soundEngine.playClockTick();
    if (selectedIdx === null) {
      setSelectedIdx(index);
    } else if (selectedIdx === index) {
      setSelectedIdx(null);
    } else {
      setItems((prev) => {
        const next = [...prev];
        const temp = next[selectedIdx];
        next[selectedIdx] = next[index];
        next[index] = temp;
        return next;
      });
      setSelectedIdx(null);
      setWrongIds({});
    }
  };

  const handleCheck = () => {
    const errors: Record<string, boolean> = {};
    let wrongCount = 0;

    items.forEach((item, idx) => {
      if (item.order !== idx + 1) {
        errors[item.id] = true;
        wrongCount++;
      }
    });

    if (wrongCount === 0) {
      soundEngine.playTimekeeperWin();
      setWrongIds({});
      setSolved(true);
      onUnlockAchievement('time_master');
    } else {
      soundEngine.playError();
      setWrongIds(errors);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-3 sm:px-4 py-5 pb-16">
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
          <Clock className="h-4 w-4" />
          <span>Испытание 2 · Башня Хранителя Времени</span>
        </div>
        <h2 className="font-fantasy text-gold-gradient mt-1 text-2xl sm:text-3xl font-bold">
          Хронология Странствий
        </h2>
        <p className="mt-1.5 font-serif-lore text-base sm:text-lg italic text-[#e5d9c3]">
          «{hero.narratorQuips.timekeeper}»
        </p>
        <p className="mt-2 text-xs sm:text-sm text-[#b3a792]">
          Выстрой вертикальные карточки <strong className="text-[#f4d284]">слева направо</strong> —
          от <strong className="text-[#f4d284]">1 (самой ранней поездки)</strong> к{' '}
          <strong className="text-[#f4d284]">6 (самой недавней)</strong>. Перетаскивай карточки
          мышкой, двигай стрелками <strong className="text-[#f4d284]">← →</strong> или нажми на две
          карточки подряд, чтобы поменять их местами!
        </p>
      </div>

      {/* Horizontal Left-to-Right Timeline Direction Bar */}
      <div className="mb-3 flex items-center justify-between px-1 text-[11px] font-semibold tracking-wider text-[#d4a44c] uppercase">
        <span>← Раньше всех (#1)</span>
        <span className="hidden sm:inline text-[#9b8f7c]">Линия времени →</span>
        <span>Позже всех (#6) →</span>
      </div>

      {/* Left-to-Right Grid of Uncropped 3:4 Vertical Cards with Caption & Controls Underneath */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((item, idx) => {
          const isSelected = selectedIdx === idx;
          const isWrong = !!wrongIds[item.id];
          const isHint = !!showHintIds[item.id];

          return (
            <motion.div
              key={item.id}
              layout
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              draggable={!solved}
              onDragStart={() => setDraggedIdx(idx)}
              onDragOver={(e) => {
                if (!solved) e.preventDefault();
              }}
              onDrop={() => {
                if (draggedIdx !== null) {
                  reorderByDrop(draggedIdx, idx);
                  setDraggedIdx(null);
                }
              }}
              onDragEnd={() => setDraggedIdx(null)}
              onClick={() => handleCardTap(idx)}
              className={`group flex flex-col rounded-2xl border p-2 transition-colors cursor-pointer ${
                solved
                  ? 'border-[#34d399]/60 bg-[#0e231c]/85'
                  : isWrong
                  ? 'border-[#f43f5e] bg-[#2a121b]/90 shadow-[0_0_18px_rgba(244,63,94,0.28)]'
                  : isSelected
                  ? 'border-[#f4d284] bg-[#241f14] shadow-[0_0_24px_rgba(244,210,132,0.35)] -translate-y-0.5'
                  : 'border-[#d4a44c]/25 bg-[#121526]/92 hover:border-[#d4a44c]/60'
              }`}
            >
              {/* Full Uncropped Vertical 3:4 Photo with 3D Flip for Hint */}
              <div className="perspective-1000 relative aspect-[3/4] w-full">
                <motion.div
                  animate={{ rotateY: isHint ? 180 : 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="transform-style-3d relative h-full w-full"
                >
                  <div className="backface-hidden absolute inset-0 overflow-hidden rounded-xl bg-[#090a12]">
                    <img
                      src={item.mainPhoto}
                      alt={item.locationLabel}
                      draggable={false}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="backface-hidden rotate-y-180 absolute inset-0 overflow-hidden rounded-xl bg-[#090a12]">
                    <img
                      src={item.hintPhoto}
                      alt={`Вид ${item.locationLabel}`}
                      draggable={false}
                      className="h-full w-full object-contain"
                    />
                  </div>
                </motion.div>

                {/* Position Number Badge */}
                <div
                  className={`absolute top-1.5 left-1.5 flex h-7 w-7 items-center justify-center rounded-full font-fantasy text-sm font-bold shadow-lg ${
                    solved
                      ? 'bg-[#10382a] text-[#6ee7b7] border border-[#34d399]/70'
                      : isSelected
                      ? 'bg-[#f4d284] text-[#140e04]'
                      : 'bg-black/80 text-[#f4d284] border border-[#d4a44c]/55'
                  }`}
                >
                  {idx + 1}
                </div>

                {/* Compact Hint Toggle Icon */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    soundEngine.playCardFlip();
                    onUnlockAchievement('hint_peeker');
                    setShowHintIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                  }}
                  className="absolute right-1.5 bottom-1.5 inline-flex items-center gap-1 rounded-lg bg-black/75 border border-[#d4a44c]/45 px-2 py-1 text-[10px] font-semibold text-[#f4d284] hover:bg-black cursor-pointer backdrop-blur-sm"
                  title="Показать второе фото"
                >
                  {isHint ? (
                    <>
                      <RotateCcw className="h-3 w-3" />
                      <span>Фото</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3" />
                      <span>Вид</span>
                    </>
                  )}
                </button>
              </div>

              {/* Caption & Left/Right Controls Underneath Photo */}
              <div className="mt-2 flex flex-1 flex-col justify-between text-center">
                <div>
                  <div className="font-fantasy text-sm sm:text-[15px] font-bold text-[#fff4d6] leading-tight">
                    {item.locationLabel}
                  </div>

                  {solved ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-1.5 space-y-1"
                    >
                      <span className="inline-block rounded-md bg-[#34d399]/18 px-2 py-0.5 text-[11px] font-bold text-[#6ee7b7]">
                        {item.dateLabel}
                      </span>
                      <p className="text-[11px] text-[#d6cbb5] leading-snug">{item.memoryNote}</p>
                    </motion.div>
                  ) : (
                    <div className="mt-1 text-[11px] leading-tight text-[#9d917e]">
                      {isWrong ? (
                        <span className="text-[#fda4af]">Не на своём месте</span>
                      ) : isSelected ? (
                        <span className="text-[#fde68a]">Выбрано для обмена</span>
                      ) : (
                        <span>Позиция #{idx + 1}</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Left / Right Move Arrows */}
                {!solved && (
                  <div
                    className="mt-2.5 grid grid-cols-2 gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      className="flex h-8 items-center justify-center rounded-lg border border-[#d4a44c]/35 bg-[#191d33] text-[#f4d284] hover:bg-[#252a48] disabled:opacity-25 cursor-pointer"
                      aria-label="Сдвинуть влево (раньше)"
                      title="Сдвинуть влево (раньше)"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      className="flex h-8 items-center justify-center rounded-lg border border-[#d4a44c]/35 bg-[#191d33] text-[#f4d284] hover:bg-[#252a48] disabled:opacity-25 cursor-pointer"
                      aria-label="Сдвинуть вправо (позже)"
                      title="Сдвинуть вправо (позже)"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Check or Complete */}
      <AnimatePresence mode="wait">
        {!solved ? (
          <motion.div
            key="time-check"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 flex flex-col items-center gap-2"
          >
            {Object.keys(wrongIds).length > 0 && (
              <p className="text-sm text-[#fda4af]">
                Ход времени всё ещё нарушен — проверь подсвеченные карточки!
              </p>
            )}
            <button
              type="button"
              onClick={handleCheck}
              className="btn-gold inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl px-8 py-3.5 text-base cursor-pointer"
            >
              <Check className="h-5 w-5" />
              <span>Закрепить линию времени</span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="time-done"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="fantasy-card fantasy-card-glow mt-6 rounded-3xl border-[#34d399]/50 p-6 text-center"
          >
            <div className="text-3xl mb-2">⏳✨</div>
            <h3 className="font-fantasy text-2xl font-bold text-[#a7f3d0]">
              Время встало на свои места!
            </h3>
            <p className="mt-1.5 text-sm sm:text-base text-[#e3d8c2]">
              От солнечного Пхукета 2020 до сказочных Мальдив — вторая печать твоя! Впереди
              огни Таверны Слухов.
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onComplete();
              }}
              className="btn-gold mt-4 inline-flex items-center gap-2 rounded-2xl px-8 py-3.5 text-base cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Забрать печать и вернуться на карту</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
