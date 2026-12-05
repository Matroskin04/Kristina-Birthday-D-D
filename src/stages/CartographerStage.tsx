import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Eye, Check, RotateCcw, ArrowLeft, Sparkles, MapPin } from 'lucide-react';
import { HeroClass, TRAVELS } from '../data/questData';
import { soundEngine } from '../utils/soundEngine';

interface Props {
  hero: HeroClass;
  onComplete: () => void;
  onBackToMap: () => void;
  onUnlockAchievement: (id: string) => void;
}

export const CartographerStage: React.FC<Props> = ({
  hero,
  onComplete,
  onBackToMap,
  onUnlockAchievement,
}) => {
  // Deterministic shuffled order of photos so it doesn't match chronological order
  const shuffledPhotos = useMemo(() => {
    const order = [3, 0, 5, 1, 4, 2];
    return order.map((idx) => TRAVELS[idx]);
  }, []);

  const locationOptions = useMemo(() => {
    return [TRAVELS[2], TRAVELS[5], TRAVELS[0], TRAVELS[4], TRAVELS[1], TRAVELS[3]];
  }, []);

  // map of travel.id -> chosen location travel.id
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [activePhotoId, setActivePhotoId] = useState<string>(shuffledPhotos[0].id);
  const [flippedHints, setFlippedHints] = useState<Record<string, boolean>>({});
  const [checkedErrors, setCheckedErrors] = useState<Record<string, boolean>>({});
  const [solved, setSolved] = useState(false);

  const usedOptionIds = new Set(Object.values(assignments));
  const assignedCount = Object.keys(assignments).length;

  useEffect(() => {
    const onDevSolve = () => {
      const perfect: Record<string, string> = {};
      TRAVELS.forEach((t) => {
        perfect[t.id] = t.id;
      });
      setAssignments(perfect);
      setCheckedErrors({});
      setSolved(true);
      soundEngine.playCartographerWin();
      onUnlockAchievement('cartographer_ace');
    };
    window.addEventListener('dev-auto-solve', onDevSolve);
    return () => window.removeEventListener('dev-auto-solve', onDevSolve);
  }, [onUnlockAchievement]);

  const toggleHint = (travelId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playCardFlip();
    onUnlockAchievement('hint_peeker');
    setFlippedHints((prev) => ({ ...prev, [travelId]: !prev[travelId] }));
  };

  const assignLocation = (optionId: string) => {
    if (solved) return;
    soundEngine.playPinPlace();

    setAssignments((prev) => {
      const next = { ...prev };
      // If option was already assigned to another photo, free it
      for (const k of Object.keys(next)) {
        if (next[k] === optionId) delete next[k];
      }
      next[activePhotoId] = optionId;

      // Auto-advance focus to next unassigned photo
      const nextUnassigned = shuffledPhotos.find((t) => !next[t.id]);
      if (nextUnassigned) {
        setActivePhotoId(nextUnassigned.id);
      }
      return next;
    });

    setCheckedErrors((prev) => {
      const copy = { ...prev };
      delete copy[activePhotoId];
      return copy;
    });
  };

  const handleCheck = () => {
    const errors: Record<string, boolean> = {};
    let wrongCount = 0;

    shuffledPhotos.forEach((t) => {
      if (assignments[t.id] !== t.id) {
        errors[t.id] = true;
        wrongCount++;
      }
    });

    if (wrongCount === 0) {
      soundEngine.playCartographerWin();
      setCheckedErrors({});
      setSolved(true);
      onUnlockAchievement('cartographer_ace');
    } else {
      soundEngine.playError();
      setCheckedErrors(errors);
      const firstWrong = shuffledPhotos.find((t) => errors[t.id]);
      if (firstWrong) setActivePhotoId(firstWrong.id);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-3 sm:px-4 py-5 pb-16">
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

      {/* Stage Header */}
      <div className="fantasy-card mb-5 rounded-3xl p-5">
        <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#f4d284] uppercase">
          <Compass className="h-4 w-4" />
          <span>Испытание 1 · Гильдия Картографа</span>
        </div>
        <h2 className="font-fantasy text-gold-gradient mt-1 text-2xl sm:text-3xl font-bold">
          Заблудший Картограф
        </h2>
        <p className="mt-1.5 font-serif-lore text-base sm:text-lg italic text-[#e5d9c3]">
          «{hero.narratorQuips.cartographer}»
        </p>
        <p className="mt-2 text-xs sm:text-sm text-[#b3a792]">
          Выбери карточку с фото и укажи страну и город. Если нужно — жми{' '}
          <span className="text-[#f4d284] font-medium">«Подсказка: второе фото»</span>, чтобы
          увидеть пейзаж из этого места!
        </p>
      </div>

      {/* Location Picker Bar (sticky on mobile for super fast matching!) */}
      {!solved && (
        <div className="sticky top-14 z-30 mb-5 rounded-2xl border border-[#d4a44c]/40 bg-[#0d0f1b]/95 p-3 shadow-xl backdrop-blur-xl">
          <div className="mb-2 flex items-center justify-between text-xs text-[#cfc3aa]">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#f4d284]" />
              <span>
                Выбери место для <strong className="text-[#fde68a]">Фото #{shuffledPhotos.findIndex((p) => p.id === activePhotoId) + 1}</strong>:
              </span>
            </span>
            <span className="text-[#f4d284] font-semibold">{assignedCount} / 6</span>
          </div>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {locationOptions.map((opt) => {
              const isUsed = usedOptionIds.has(opt.id);
              const isSelectedForActive = assignments[activePhotoId] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => assignLocation(opt.id)}
                  className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-medium transition cursor-pointer ${
                    isSelectedForActive
                      ? 'bg-[#f4d284] text-[#140e04] font-bold shadow-md'
                      : isUsed
                      ? 'border border-[#d4a44c]/25 bg-[#171b2d]/60 text-[#8c8272]'
                      : 'border border-[#d4a44c]/45 bg-[#191d32] text-[#f5ebd6] hover:border-[#f4d284]'
                  }`}
                >
                  {opt.locationLabel}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Photo Cards Grid — exact 3:4 vertical aspect ratio (uncropped!) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
        {shuffledPhotos.map((item, idx) => {
          const isActive = activePhotoId === item.id && !solved;
          const isFlipped = !!flippedHints[item.id];
          const chosenId = assignments[item.id];
          const chosenObj = TRAVELS.find((t) => t.id === chosenId);
          const hasError = !!checkedErrors[item.id];

          return (
            <motion.div
              key={item.id}
              layout
              onClick={() => {
                if (!solved) {
                  soundEngine.playClick();
                  setActivePhotoId(item.id);
                }
              }}
              className={`flex flex-col rounded-2xl border p-2 sm:p-2.5 transition-all cursor-pointer ${
                solved
                  ? 'border-[#34d399]/60 bg-[#0f221c]/80'
                  : hasError
                  ? 'border-[#f43f5e] bg-[#2a121b]/85 shadow-[0_0_20px_rgba(244,63,94,0.3)]'
                  : isActive
                  ? 'border-[#f4d284] bg-[#1a1e34] shadow-[0_0_25px_rgba(244,210,132,0.28)]'
                  : 'border-[#d4a44c]/25 bg-[#111424]/90 hover:border-[#d4a44c]/55'
              }`}
            >
              {/* 3D Flip Vertical 3:4 Photo Container (full original portrait photo, zero cropping) */}
              <div className="perspective-1000 relative aspect-[3/4] w-full">
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="transform-style-3d relative h-full w-full"
                >
                  {/* Front: main.jpg (Kristina & Stepan) */}
                  <div className="backface-hidden absolute inset-0 overflow-hidden rounded-xl bg-[#090a12]">
                    <img
                      src={item.mainPhoto}
                      alt={`Путешествие ${idx + 1}`}
                      className="h-full w-full object-contain"
                    />
                    <div className="absolute top-2 left-2 rounded-lg bg-black/75 px-2 py-0.5 text-[11px] font-bold text-[#f4d284] backdrop-blur-sm">
                      Фото #{idx + 1}
                    </div>
                  </div>

                  {/* Back: hint.jpg (Scenery hint!) */}
                  <div className="backface-hidden rotate-y-180 absolute inset-0 overflow-hidden rounded-xl bg-[#090a12]">
                    <img
                      src={item.hintPhoto}
                      alt={`Подсказка ${idx + 1}`}
                      className="h-full w-full object-contain"
                    />
                    <div className="absolute top-2 left-2 rounded-lg bg-[#2b2009]/85 border border-[#f4d284]/50 px-2 py-0.5 text-[11px] font-bold text-[#fde68a] backdrop-blur-sm">
                      ✨ Вид места
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Card Controls & Assigned Label neatly underneath */}
              <div className="mt-2.5 flex flex-col gap-1.5">
                {chosenObj ? (
                  <div
                    className={`truncate rounded-lg px-2.5 py-1.5 text-center text-xs font-semibold ${
                      solved
                        ? 'bg-[#10382a] text-[#6ee7b7]'
                        : hasError
                        ? 'bg-[#3f1420] text-[#fda4af]'
                        : 'bg-[#2a2110] text-[#fde68a]'
                    }`}
                  >
                    {solved ? '✓ ' : hasError ? '✕ ' : '📍 '}
                    {chosenObj.locationLabel}
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-[#d4a44c]/30 px-2 py-1.5 text-center text-[11px] text-[#8f8472]">
                    {isActive ? 'Выбери место выше ↑' : 'Нажми для выбора'}
                  </div>
                )}

                <button
                  type="button"
                  onClick={(e) => toggleHint(item.id, e)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#d4a44c]/40 bg-[#181b2e] px-2.5 py-1.5 text-[11px] font-medium text-[#f4d284] hover:bg-[#232742] cursor-pointer"
                  title="Показать второе фото из этого места"
                >
                  {isFlipped ? (
                    <>
                      <RotateCcw className="h-3 w-3" />
                      <span>Вернуть основное фото</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3" />
                      <span>Подсказка: второе фото</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom Action Area */}
      <AnimatePresence mode="wait">
        {!solved ? (
          <motion.div
            key="check-bar"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 flex flex-col items-center gap-2"
          >
            {Object.keys(checkedErrors).length > 0 && (
              <p className="text-sm text-[#fda4af]">
                Некоторые точки на карте перепутаны (подсвечены красным) — загляни в подсказку!
              </p>
            )}
            <button
              type="button"
              disabled={assignedCount < TRAVELS.length}
              onClick={handleCheck}
              className="btn-gold inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl px-8 py-3.5 text-base cursor-pointer"
            >
              <Check className="h-5 w-5" />
              <span>Проверить карту путешествий</span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="solved-banner"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="fantasy-card fantasy-card-glow mt-6 rounded-3xl border-[#34d399]/50 p-6 text-center"
          >
            <div className="text-3xl mb-2">🧭✨</div>
            <h3 className="font-fantasy text-2xl font-bold text-[#a7f3d0]">
              Карта восстановлена!
            </h3>
            <p className="mt-1.5 text-sm sm:text-base text-[#e3d8c2]">
              Первая руническая печать ключа получена! Туман войны рассеялся над Башней Времени.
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
