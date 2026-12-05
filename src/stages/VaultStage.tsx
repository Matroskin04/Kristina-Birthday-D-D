import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Copy,
  Check,
  ExternalLink,
  Download,
  Sparkles,
  Lock,
  Unlock,
  Heart,
  ChevronLeft,
  ChevronRight,
  Gift,
  Maximize2,
  X,
} from 'lucide-react';
import { GIFT_DATA, HeroClass, PotionIngredient } from '../data/questData';
import { ScratchReveal } from '../components/ScratchReveal';
import { downloadCharacterSheet } from '../utils/characterSheetExport';
import { soundEngine } from '../utils/soundEngine';

interface Props {
  hero: HeroClass;
  unlockedAchievements: string[];
  potionIngredients: PotionIngredient[];
  onUnlockAchievement: (id: string) => void;
  onRestart: () => void;
}

interface DialConfig {
  clue: string;
  options: { icon: string; label: string }[];
  correctIdx: number;
}

const CRYPTOGRAPH_DIALS: DialConfig[] = [
  {
    clue: 'Что решает судьбу героя в этом мире?',
    options: [
      { icon: '🧭', label: 'Компас' },
      { icon: '🎲', label: 'Кубик D20' },
      { icon: '🕯️', label: 'Свеча' },
      { icon: '🍵', label: 'Матча' },
    ],
    correctIdx: 1,
  },
  {
    clue: 'С кем здесь можно сразиться, не покидая комнаты?',
    options: [
      { icon: '🐺', label: 'Собык' },
      { icon: '🕊️', label: 'Голубь' },
      { icon: '🐉', label: 'Дракон' },
      { icon: '🍌', label: 'Банан' },
    ],
    correctIdx: 2,
  },
  {
    clue: 'Где ждёт твоё настоящее VIP-приключение в выходные?',
    options: [
      { icon: '🏰', label: 'Клуб D&D' },
      { icon: '✈️', label: 'Аэропорт' },
      { icon: '🎪', label: 'Концерт' },
      { icon: '🏖️', label: 'Пляж' },
    ],
    correctIdx: 0,
  },
];

export const VaultStage: React.FC<Props> = ({
  hero,
  unlockedAchievements,
  potionIngredients,
  onUnlockAchievement,
  onRestart,
}) => {
  const [chestOpened, setChestOpened] = useState(false);
  const [chargeProgress, setChargeProgress] = useState(0);
  const [isCharging, setIsCharging] = useState(false);
  const chargeRafRef = useRef<number | null>(null);
  const chargeStartRef = useRef<number>(0);

  const [codeScratched, setCodeScratched] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dials, setDials] = useState<[number, number, number]>([0, 0, 2]);
  const [lockSolved, setLockSolved] = useState(false);
  const [showEasterEgg, setShowEasterEgg] = useState(false);
  const [easterEggFullscreen, setEasterEggFullscreen] = useState(false);
  const [downloadingSheet, setDownloadingSheet] = useState(false);

  useEffect(() => {
    if (!easterEggFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEasterEggFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [easterEggFullscreen]);

  useEffect(() => {
    soundEngine.setMood('finale');
    return () => {
      if (chargeRafRef.current) cancelAnimationFrame(chargeRafRef.current);
      soundEngine.stopChestCharge();
    };
  }, []);

  useEffect(() => {
    const onDevSolve = () => {
      if (!chestOpened) {
        soundEngine.stopChestCharge();
        setChestOpened(true);
        setChargeProgress(100);
        soundEngine.playChestBurst();
      } else {
        setCodeScratched(true);
        setDials([1, 2, 0]);
        setLockSolved(true);
        soundEngine.playCryptographUnlock();
        onUnlockAchievement('dragon_unlocked');
      }
    };
    window.addEventListener('dev-auto-solve', onDevSolve);
    return () => window.removeEventListener('dev-auto-solve', onDevSolve);
  }, [chestOpened, onUnlockAchievement]);

  const openChestNow = () => {
    soundEngine.stopChestCharge();
    setChestOpened(true);
    setIsCharging(false);
    setChargeProgress(100);
    soundEngine.playChestBurst();
    if ('vibrate' in navigator) {
      navigator.vibrate([60, 30, 120]);
    }
  };

  const startCharging = () => {
    if (chestOpened) return;
    soundEngine.init();
    setIsCharging(true);
    chargeStartRef.current = performance.now() - (chargeProgress / 100) * 1650;

    const tick = (now: number) => {
      const pct = Math.min(100, ((now - chargeStartRef.current) / 1650) * 100);
      setChargeProgress(pct);
      soundEngine.updateChestCharge(pct);
      if (pct >= 100) {
        openChestNow();
        return;
      }
      chargeRafRef.current = requestAnimationFrame(tick);
    };
    chargeRafRef.current = requestAnimationFrame(tick);
  };

  const stopCharging = () => {
    if (chestOpened) return;
    setIsCharging(false);
    soundEngine.stopChestCharge();
    if (chargeRafRef.current) {
      cancelAnimationFrame(chargeRafRef.current);
      chargeRafRef.current = null;
    }
    setChargeProgress((p) => (p >= 96 ? 100 : 0));
  };

  const rotateDial = (dialIdx: 0 | 1 | 2, delta: number) => {
    if (lockSolved) return;
    soundEngine.playStoneDialClick();
    setDials((prev) => {
      const next: [number, number, number] = [...prev];
      const len = CRYPTOGRAPH_DIALS[dialIdx].options.length;
      next[dialIdx] = (next[dialIdx] + delta + len) % len;

      const allRight = CRYPTOGRAPH_DIALS.every((d, i) => next[i] === d.correctIdx);
      if (allRight) {
        setTimeout(() => {
          soundEngine.playCryptographUnlock();
          setLockSolved(true);
          onUnlockAchievement('dragon_unlocked');
        }, 180);
      }
      return next;
    });
  };

  const handleCopyCode = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(GIFT_DATA.codeWord);
    } catch {
      const input = document.createElement('input');
      input.value = GIFT_DATA.codeWord;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  const handleDownloadSheet = async () => {
    soundEngine.playClick();
    setDownloadingSheet(true);
    try {
      await downloadCharacterSheet(hero, unlockedAchievements, potionIngredients);
    } finally {
      setDownloadingSheet(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 pb-20">
      <AnimatePresence mode="wait">
        {!chestOpened ? (
          /* PHASE 1: HOLD TO CHARGE RUNIC CHEST */
          <motion.div
            key="closed-chest"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.15, filter: 'brightness(2)' }}
            transition={{ duration: 0.55 }}
            className="fantasy-card fantasy-card-glow flex flex-col items-center rounded-3xl p-6 sm:p-10 text-center"
          >
            <div className="text-xs font-bold tracking-[0.26em] text-[#f4d284] uppercase">
              Финал · Золотая Сокровищница
            </div>
            <h2 className="font-fantasy text-gold-gradient mt-2 text-3xl sm:text-4xl font-bold">
              Древний Сундук Артефакта
            </h2>
            <p className="mt-2 max-w-md font-serif-lore text-lg text-[#e5d9c3]">
              Все шесть печатей встали в пазы замка. Зажми и удерживай золотую руну, чтобы
              зарядить печать и открыть сокровищницу!
            </p>

            {/* Chest Illustration with dynamic charge glow & vibration */}
            <motion.div
              animate={
                isCharging
                  ? {
                      x: [-2, 2, -3, 3, -1, 1],
                      scale: 1 + chargeProgress * 0.0009,
                      filter: `drop-shadow(0 0 ${18 + chargeProgress * 0.5}px rgba(244,210,132,0.9))`,
                    }
                  : { x: 0, scale: 1 }
              }
              transition={isCharging ? { duration: 0.16, repeat: Infinity } : undefined}
              className="relative my-6 h-60 w-60 sm:h-72 sm:w-72 overflow-hidden rounded-3xl border border-[#d4a44c]/35 bg-black"
            >
              <img
                src="./art/treasure-chest.jpg"
                alt="Сундук сокровищницы"
                className="h-full w-full object-cover"
              />
              {/* Radial progress ring */}
              <svg viewBox="0 0 120 120" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90 p-3">
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="rgba(244,210,132,0.18)"
                  strokeWidth="3"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="#fde047"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={339.29}
                  strokeDashoffset={339.29 * (1 - chargeProgress / 100)}
                />
              </svg>
            </motion.div>

            {/* Hold Button */}
            <button
              type="button"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                startCharging();
              }}
              onPointerUp={stopCharging}
              onPointerCancel={stopCharging}
              onPointerLeave={stopCharging}
              className="btn-gold relative w-full max-w-sm overflow-hidden rounded-2xl py-4 text-base sm:text-lg font-extrabold select-none touch-none cursor-pointer"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <Sparkles className="h-5 w-5" />
                <span>
                  {isCharging
                    ? `Зарядка печати… ${Math.round(chargeProgress)}%`
                    : 'Зажми и держи, чтобы открыть!'}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={openChestNow}
              className="mt-3 text-xs text-[#9c907d] underline underline-offset-4 hover:text-[#f4d284] cursor-pointer"
            >
              или нажми здесь, чтобы открыть сразу
            </button>
          </motion.div>
        ) : (
          /* PHASE 2-4: UNLOCKED VAULT CONTENT */
          <motion.div
            key="opened-vault"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="space-y-6"
          >
            {/* Golden Scroll Banner */}
            <div className="fantasy-card fantasy-card-glow rounded-3xl border-[#f4d284]/60 p-6 sm:p-8 text-center">
              <div className="text-4xl mb-2">✨📜✨</div>
              <div className="text-xs font-bold tracking-[0.26em] text-[#f4d284] uppercase">
                Сундук открыт
              </div>
              <h2 className="font-fantasy text-gold-gradient mt-1 text-3xl sm:text-4xl font-bold">
                Свиток Истинного Дара
              </h2>
              <p className="mx-auto mt-3 max-w-xl font-serif-lore text-lg sm:text-xl leading-relaxed text-[#f2e8d4]">
                Ты восстановила маршруты мира, починила ход времени, раскусила слухи и пережила
                встречу с Батумским Собыком. Но всё это было лишь прологом —{' '}
                <span className="text-[#fde68a] font-semibold">
                  настоящее приключение ждёт тебя в реальности!
                </span>
              </p>

              {/* SCRATCH-OFF CODE WORD */}
              <div className="mt-6 text-left">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#f4d284]">
                  <span>Шаг 1 · Прояви тайное кодовое слово</span>
                  {codeScratched && <span className="text-[#6ee7b7]">✓ Открыто!</span>}
                </div>

                <ScratchReveal
                  promptText="Сотри магическую пыль пальцем"
                  onRevealed={() => setCodeScratched(true)}
                  forceRevealed={codeScratched}
                  className="min-h-[124px]"
                >
                  <div className="flex flex-col items-center justify-center bg-gradient-to-br from-[#2a1f0b] via-[#171426] to-[#23190c] px-5 py-6 text-center">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[#d4a44c] uppercase">
                      Секретное кодовое слово
                    </div>
                    <div className="font-fantasy text-gold-gradient mt-1 text-2xl sm:text-4xl font-bold">
                      {GIFT_DATA.codeWord}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[#f4d284]/50 bg-[#141726] px-4 py-1.5 text-xs font-semibold text-[#fde68a] hover:bg-[#1f233a] cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#34d399]" />
                          <span className="text-[#86efac]">Скопировано!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Скопировать слово</span>
                        </>
                      )}
                    </button>
                  </div>
                </ScratchReveal>
              </div>
            </div>

            {/* RUNIC CRYPTOGRAPH LOCK — WHERE & HOW TO USE THE CODE */}
            <div className="fantasy-card rounded-3xl p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold tracking-[0.2em] text-[#f4d284] uppercase">
                    {lockSolved ? <Unlock className="h-4 w-4 text-[#34d399]" /> : <Lock className="h-4 w-4" />}
                    <span>Шаг 2 · Рунический Криптограф</span>
                  </div>
                  <h3 className="font-fantasy mt-1 text-2xl font-bold text-[#fff4d6]">
                    {lockSolved ? 'Тайна артефакта раскрыта!' : 'Загадка: где и как применить слово?'}
                  </h3>
                </div>
              </div>

              {!lockSolved ? (
                <>
                  <p className="mb-5 text-sm text-[#cfc3aa]">
                    Поверни три рунических кольца так, чтобы собрать ответ на загадку — и замок
                    откроет координаты твоего подарка!
                  </p>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {CRYPTOGRAPH_DIALS.map((dial, i) => {
                      const idx = i as 0 | 1 | 2;
                      const currentOpt = dial.options[dials[idx]];
                      const isMatched = dials[idx] === dial.correctIdx;

                      return (
                        <div
                          key={dial.clue}
                          className={`flex flex-col justify-between rounded-2xl border p-4 text-center transition-colors ${
                            isMatched
                              ? 'border-[#f4d284]/70 bg-[#231d12]/80'
                              : 'border-[#d4a44c]/25 bg-[#0d0f1b]/85'
                          }`}
                        >
                          <p className="min-h-[2.6rem] text-xs leading-snug text-[#d4c8b4]">
                            {dial.clue}
                          </p>
                          <div className="my-3 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => rotateDial(idx, -1)}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d4a44c]/40 bg-[#171b2e] text-[#f4d284] hover:bg-[#242a46] cursor-pointer"
                              aria-label="Предыдущий символ"
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </button>
                            <div className="flex flex-col items-center">
                              <span className="text-3xl">{currentOpt.icon}</span>
                              <span className="mt-1 text-xs font-bold text-[#fff4d6]">
                                {currentOpt.label}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => rotateDial(idx, 1)}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d4a44c]/40 bg-[#171b2e] text-[#f4d284] hover:bg-[#242a46] cursor-pointer"
                              aria-label="Следующий символ"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                /* REVEALED VIP D&D GIFT CARD */
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-2xl border-2 border-[#f4d284]/75 bg-gradient-to-br from-[#291e0c] via-[#15172b] to-[#1a1326] p-5 sm:p-6 shadow-[0_0_40px_rgba(244,210,132,0.22)]"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f4d284] text-[#171004] text-2xl shadow-lg">
                      <Gift className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="text-xs font-bold tracking-[0.18em] text-[#fde68a] uppercase">
                        Твой подарок · Dungeons & Dragons
                      </div>
                      <h4 className="font-fantasy text-2xl sm:text-3xl font-bold text-[#fff7e2] leading-tight mt-0.5">
                        {GIFT_DATA.rewardTitle}
                      </h4>
                      <p className="mt-1 text-sm text-[#e3d7c0]">{GIFT_DATA.rewardSubtitle}</p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-[#d4a44c]/35 bg-[#0b0d17]/80 p-4 space-y-2 text-sm text-[#ece1cc]">
                    <div className="font-semibold text-[#f4d284]">Как активировать сертификат:</div>
                    <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm">
                      {GIFT_DATA.activationSteps.map((st, idx) => (
                        <li key={idx}>{st}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="mt-4 flex flex-col sm:flex-row gap-3">
                    <a
                      href={GIFT_DATA.clubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gold flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm sm:text-base"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Перейти в клуб VK (dm_club_spb)</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="btn-obsidian inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold cursor-pointer"
                    >
                      {copied ? <Check className="h-4 w-4 text-[#34d399]" /> : <Copy className="h-4 w-4 text-[#f4d284]" />}
                      <span>{copied ? 'Код скопирован!' : GIFT_DATA.codeWord}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </div>

            {/* HEARTFELT BIRTHDAY WISH + CHARACTER SHEET DOWNLOAD + EASTER EGG */}
            <div className="fantasy-card rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#fb7185] uppercase">
                <Heart className="h-4 w-4 fill-current" />
                <span>Без игровых масок · Личное поздравление</span>
              </div>
              <h3 className="font-fantasy text-gold-gradient mt-2 text-3xl font-bold">
                {GIFT_DATA.birthdayMessageTitle}
              </h3>

              <div className="mt-4 space-y-3.5 font-serif-lore text-lg sm:text-xl leading-relaxed text-[#f2e8d4]">
                {GIFT_DATA.birthdayMessageParagraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <div className="mt-5 font-fantasy text-lg font-bold text-[#fde68a]">
                {GIFT_DATA.birthdaySignature}
              </div>
              <p className="mt-3 text-sm italic text-[#b8ac96]">
                {GIFT_DATA.birthdayPostscript}
              </p>

              {/* Character Sheet Download + Fun Sibling Easter Egg */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3 border-t border-[#d4a44c]/20 pt-5">
                <button
                  type="button"
                  disabled={downloadingSheet}
                  onClick={handleDownloadSheet}
                  className="btn-gold flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm sm:text-base cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {downloadingSheet
                      ? 'Создаём свиток…'
                      : 'Скачать Лист Персонажа на память (PNG)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowEasterEgg((v) => !v);
                  }}
                  className="btn-obsidian inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-medium cursor-pointer"
                >
                  <span>🤫</span>
                  <span>{showEasterEgg ? 'Спрятать компромат' : 'Секретный архив брата'}</span>
                </button>
              </div>

              <AnimatePresence>
                {showEasterEgg && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 flex flex-col items-center gap-4 rounded-2xl border border-[#d4a44c]/35 bg-[#0b0d17]/90 p-4 sm:p-5">
                      <div className="relative w-full max-w-sm sm:max-w-md">
                        <img
                          src="./media/bonus/siblings_call.jpg"
                          alt="Секретный созвон брата и сестры"
                          onClick={() => {
                            soundEngine.playClick();
                            setEasterEggFullscreen(true);
                          }}
                          className="w-full max-h-[70dvh] rounded-2xl border border-[#f4d284]/45 bg-black object-contain shadow-[0_12px_36px_rgba(0,0,0,0.65)] cursor-zoom-in"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setEasterEggFullscreen(true);
                          }}
                          className="absolute top-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-xl border border-[#f4d284]/60 bg-black/75 text-[#fde68a] shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-black cursor-pointer"
                          title="Открыть на весь экран"
                          aria-label="Открыть фото на весь экран"
                        >
                          <Maximize2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="text-center">
                        <div className="font-fantasy text-xl font-bold text-[#fde68a]">
                          Редчайший артефакт: «Совет Двух Мудрецов»
                        </div>
                        <p className="mt-1.5 text-sm sm:text-base text-[#cfc3aa]">
                          Когда нужно принять максимально серьёзное стратегическое решение...
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Fullscreen Lightbox for Easter Egg Photo */}
              <AnimatePresence>
                {easterEggFullscreen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setEasterEggFullscreen(false)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-3 sm:p-6 backdrop-blur-md"
                  >
                    <button
                      type="button"
                      onClick={() => setEasterEggFullscreen(false)}
                      className="fixed top-4 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-[#f4d284]/60 bg-[#141726]/90 text-[#fde68a] shadow-xl hover:bg-[#232842] cursor-pointer"
                      aria-label="Закрыть полноэкранный просмотр"
                    >
                      <X className="h-5 w-5" />
                    </button>
                    <motion.img
                      initial={{ scale: 0.92, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.92, opacity: 0 }}
                      src="./media/bonus/siblings_call.jpg"
                      alt="Редчайший артефакт: Совет Двух Мудрецов"
                      onClick={(e) => e.stopPropagation()}
                      className="max-h-[92dvh] max-w-[95vw] rounded-2xl border border-[#f4d284]/50 object-contain shadow-[0_0_50px_rgba(0,0,0,0.9)]"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onRestart();
                  }}
                  className="text-xs text-[#8f8370] hover:text-[#f4d284] underline underline-offset-4 cursor-pointer"
                >
                  Пройти приключение ещё раз (попробовать другой образ!)
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
