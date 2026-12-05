import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Eye, Play, RotateCcw, Send, Sparkles, Volume2 } from 'lucide-react';
import { HeroClass, ORACLE_VIDEO_CONFIG } from '../data/questData';
import { isFuzzyMatch } from '../utils/fuzzyMatch';
import { soundEngine } from '../utils/soundEngine';

interface Props {
  hero: HeroClass;
  onComplete: () => void;
  onBackToMap: () => void;
  onUnlockAchievement: (id: string) => void;
}

export const OracleStage: React.FC<Props> = ({
  hero,
  onComplete,
  onBackToMap,
  onUnlockAchievement,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing_intro' | 'paused_guess' | 'revealed'>(
    ORACLE_VIDEO_CONFIG.enabled ? 'ready' : 'paused_guess'
  );
  const [guess, setGuess] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Duck background synth music while childhood video plays so voice is crystal clear
  useEffect(() => {
    soundEngine.setDucking(phase === 'playing_intro' || phase === 'revealed');
    return () => {
      soundEngine.setDucking(false);
    };
  }, [phase]);

  useEffect(() => {
    const onDevSolve = () => {
      setGuess('Всё дело я придумала!');
      soundEngine.playOracleWin();
      setFeedback('Точно в цель! «Всё дело я придумала!» — смотри оригинальное продолжение!');
      setPhase('revealed');
      onUnlockAchievement('oracle_voice');
      if (ORACLE_VIDEO_CONFIG.enabled && videoRef.current) {
        videoRef.current.currentTime = ORACLE_VIDEO_CONFIG.pauseAtSeconds;
        videoRef.current.play().catch(() => {});
      }
    };
    window.addEventListener('dev-auto-solve', onDevSolve);
    return () => window.removeEventListener('dev-auto-solve', onDevSolve);
  }, [onUnlockAchievement]);

  // Fallback crystal riddle when childhood video isn't dropped into public/media/videos/ yet
  const fallbackAccepted = ['дракон', 'магия', 'кубик', 'приключение', 'путешествие', 'игра', 'матча', 'батуми', 'брат'];

  const handleStartVideo = () => {
    soundEngine.playClick();
    setPhase('playing_intro');
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || phase !== 'playing_intro') return;
    if (vid.currentTime >= ORACLE_VIDEO_CONFIG.pauseAtSeconds) {
      vid.pause();
      vid.currentTime = ORACLE_VIDEO_CONFIG.pauseAtSeconds;
      soundEngine.playOraclePause();
      setPhase('paused_guess');
    }
  };

  const revealContinuation = (customMessage?: string) => {
    soundEngine.playOracleWin();
    setFeedback(customMessage || ORACLE_VIDEO_CONFIG.revealCaption);
    setPhase('revealed');
    onUnlockAchievement('oracle_voice');

    if (ORACLE_VIDEO_CONFIG.enabled && videoRef.current) {
      videoRef.current.currentTime = ORACLE_VIDEO_CONFIG.pauseAtSeconds;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleSubmitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guess.trim()) return;

    const accepted = ORACLE_VIDEO_CONFIG.enabled
      ? ORACLE_VIDEO_CONFIG.acceptedAnswers
      : fallbackAccepted;

    if (isFuzzyMatch(guess, accepted)) {
      revealContinuation('Точно в цель! «Всё дело я придумала!» — смотри оригинальное продолжение!');
    } else {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      if (nextAttempts >= 2) {
        revealContinuation(
          ORACLE_VIDEO_CONFIG.enabled
            ? 'Почти угадала! Оракул открывает продолжение в честь дня рождения — слушай свою реплику!'
            : 'Оракул улыбнулся твоей версии и решил открыть кристалл в честь дня рождения!'
        );
      } else {
        soundEngine.playError();
        setFeedback(
          ORACLE_VIDEO_CONFIG.enabled
            ? `Почти! ${ORACLE_VIDEO_CONFIG.hintText}`
            : 'Оракул шепчет подсказку: это то, без чего не обходится ни одно твоё путешествие или вечер (попробуй слово «путешествие», «матча» или «приключение» — или просто назови своё!).'
        );
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-5 pb-16">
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
        <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#a78bfa] uppercase">
          <Eye className="h-4 w-4" />
          <span>Испытание 5 · Пещера Оракула</span>
        </div>
        <h2 className="font-fantasy text-gold-gradient mt-1 text-2xl sm:text-3xl font-bold">
          Пророчество из Прошлого
        </h2>
        <p className="mt-1.5 font-serif-lore text-base sm:text-lg italic text-[#e5d9c3]">
          «{hero.narratorQuips.oracle}»
        </p>
      </div>

      <div className="fantasy-card fantasy-card-glow overflow-hidden rounded-3xl p-5 sm:p-6">
        {ORACLE_VIDEO_CONFIG.enabled ? (
          <>
            <div className="relative overflow-hidden rounded-2xl border border-[#a78bfa]/40 bg-black aspect-video">
              <video
                ref={videoRef}
                src={ORACLE_VIDEO_CONFIG.src}
                playsInline
                preload="auto"
                onTimeUpdate={handleTimeUpdate}
                onEnded={() => soundEngine.setDucking(false)}
                controls={phase === 'revealed'}
                className="h-full w-full object-contain"
              />

              {phase === 'ready' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#090a14]/80 p-4 text-center backdrop-blur-sm">
                  <button
                    type="button"
                    onClick={handleStartVideo}
                    className="btn-gold inline-flex items-center gap-2.5 rounded-2xl px-7 py-4 text-base cursor-pointer"
                  >
                    <Play className="h-5 w-5 fill-current" />
                    <span>Пробудить видение Оракула</span>
                  </button>
                  <p className="mt-3 text-xs text-[#cfc3aa] flex items-center gap-1">
                    <Volume2 className="h-3.5 w-3.5 text-[#f4d284]" />
                    <span>Видение остановится на 15-й секунде прямо перед твоей фразой</span>
                  </p>
                </div>
              )}

              {phase === 'paused_guess' && (
                <div className="pointer-events-none absolute top-3 left-3 rounded-full border border-[#a78bfa]/60 bg-[#1a1333]/90 px-3 py-1 text-xs font-bold text-[#ddd6fe]">
                  ⏸ Пауза Оракула (0:15)
                </div>
              )}
            </div>
          </>
        ) : (
          /* Gorgeous interactive Crystal Oracle scene ready for video drop-in */
          <div className="relative mb-5 overflow-hidden rounded-2xl border border-[#a78bfa]/40 bg-gradient-to-br from-[#131026] via-[#0d1122] to-[#1a1430] p-6 text-center">
            <motion.div
              animate={{ y: [0, -6, 0], filter: ['drop-shadow(0 0 12px #8b5cf6)', 'drop-shadow(0 0 26px #f4d284)', 'drop-shadow(0 0 12px #8b5cf6)'] }}
              transition={{ duration: 3.4, repeat: Infinity }}
              className="mx-auto mb-3 text-5xl"
            >
              🔮
            </motion.div>
            <div className="font-fantasy text-lg font-bold text-[#ddd6fe]">
              Кристалл Хроник Вибрирует
            </div>
            <p className="mt-2 font-serif-lore text-lg italic text-[#e9dec8]">
              «Здесь запечатано слово, с которого начинается каждая великая глава твоей жизни.
              Назови, что зовёт тебя вперёд снова и снова — Оракул примет твой ответ!»
            </p>
          </div>
        )}

        <AnimatePresence mode="wait">
          {phase === 'paused_guess' && (
            <motion.form
              key="oracle-form"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleSubmitGuess}
              className="mt-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-sm font-medium text-[#f4d284]">
                  {ORACLE_VIDEO_CONFIG.enabled
                    ? ORACLE_VIDEO_CONFIG.promptQuestion
                    : 'Впиши слово-пророчество (или главную страсть, которая ведёт тебя по миру):'}
                </label>
                {ORACLE_VIDEO_CONFIG.enabled && (
                  <button
                    type="button"
                    onClick={handleStartVideo}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#a78bfa]/40 bg-[#1a1530] px-2.5 py-1 text-xs text-[#ddd6fe] hover:bg-[#261f45] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Пересмотреть до 0:15</span>
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  placeholder="Впиши свою реплику..."
                  className="flex-1 rounded-xl border border-[#d4a44c]/45 bg-[#0b0d17] px-4 py-3 text-base text-[#fff5dc] placeholder:text-[#786e60] focus:border-[#f4d284] focus:outline-none"
                />
                <button
                  type="submit"
                  className="btn-gold inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm sm:text-base cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>Ответить Оракулу</span>
                </button>
              </div>

              {feedback && (
                <p className="rounded-xl border border-[#a78bfa]/35 bg-[#1b1433]/75 px-3.5 py-2.5 text-sm text-[#e9d5ff]">
                  {feedback}
                </p>
              )}
            </motion.form>
          )}

          {phase === 'revealed' && (
            <motion.div
              key="oracle-revealed"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 rounded-2xl border border-[#34d399]/50 bg-[#0d241c]/85 p-5 text-center"
            >
              <div className="text-2xl mb-1">🔮✨</div>
              <p className="text-sm sm:text-base text-[#d1fae5]">{feedback}</p>
              <p className="mt-1 text-xs text-[#a7f3d0]/80">
                Пятая печать ключа твоя! Впереди — грозовые тучи над Цитаделью старого врага…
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
                <span>Забрать печать и выйти к Цитадели</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
