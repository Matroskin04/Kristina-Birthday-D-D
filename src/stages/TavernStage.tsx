import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Beer, Sparkles, CheckCircle2, XCircle } from 'lucide-react';
import { HeroClass, TAVERN_QUESTIONS } from '../data/questData';
import { soundEngine } from '../utils/soundEngine';

interface Props {
  hero: HeroClass;
  onComplete: () => void;
  onBackToMap: () => void;
  onUnlockAchievement: (id: string) => void;
}

export const TavernStage: React.FC<Props> = ({
  hero,
  onComplete,
  onBackToMap,
  onUnlockAchievement,
}) => {
  const [step, setStep] = useState(0);
  const [answeredChoice, setAnsweredChoice] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const onDevSolve = () => {
      setScore(TAVERN_QUESTIONS.length);
      setFinished(true);
      soundEngine.playTavernWin();
      onUnlockAchievement('tavern_truth');
    };
    window.addEventListener('dev-auto-solve', onDevSolve);
    return () => window.removeEventListener('dev-auto-solve', onDevSolve);
  }, [onUnlockAchievement]);

  const current = TAVERN_QUESTIONS[step];
  const isCorrect = answeredChoice !== null && answeredChoice === current.isTrue;

  const handleAnswer = (choice: boolean) => {
    if (answeredChoice !== null) return;
    setAnsweredChoice(choice);
    if (choice === current.isTrue) {
      soundEngine.playTavernCorrect();
      setScore((s) => s + 1);
    } else {
      soundEngine.playError();
    }
  };

  const handleNext = () => {
    if (step + 1 < TAVERN_QUESTIONS.length) {
      soundEngine.playClick();
      setStep((s) => s + 1);
      setAnsweredChoice(null);
    } else {
      soundEngine.playTavernWin();
      setFinished(true);
      onUnlockAchievement('tavern_truth');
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
        <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#f4d284] uppercase">
          <Beer className="h-4 w-4" />
          <span>Испытание 3 · Таверна Слухов</span>
        </div>
        <h2 className="font-fantasy text-gold-gradient mt-1 text-2xl sm:text-3xl font-bold">
          Байки Старого Трактирщика
        </h2>
        <p className="mt-1.5 font-serif-lore text-base sm:text-lg italic text-[#e5d9c3]">
          «{hero.narratorQuips.tavern}»
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!finished ? (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            className="fantasy-card fantasy-card-glow rounded-3xl p-6"
          >
            <div className="mb-4 flex items-center justify-between text-xs text-[#b3a792]">
              <span className="font-semibold text-[#f4d284]">
                Слух {step + 1} из {TAVERN_QUESTIONS.length}
              </span>
              <div className="flex gap-1.5">
                {TAVERN_QUESTIONS.map((q, idx) => (
                  <span
                    key={q.id}
                    className={`h-2 w-6 rounded-full transition-colors ${
                      idx < step
                        ? 'bg-[#34d399]'
                        : idx === step
                        ? 'bg-[#f4d284]'
                        : 'bg-white/15'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="mb-6 rounded-2xl border border-[#d4a44c]/25 bg-[#0b0d17]/80 p-5">
              <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#d4a44c]">
                Трактирщик понижает голос:
              </div>
              <p className="font-serif-lore text-xl sm:text-2xl leading-relaxed text-[#fff4d6]">
                «{current.statement}»
              </p>
            </div>

            {answeredChoice === null ? (
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => handleAnswer(true)}
                  className="btn-obsidian flex flex-col items-center justify-center gap-1 rounded-2xl py-4 px-4 hover:border-[#34d399]/70 cursor-pointer"
                >
                  <span className="text-2xl">✨</span>
                  <span className="font-fantasy text-lg font-bold text-[#a7f3d0]">Чистая правда</span>
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => handleAnswer(false)}
                  className="btn-obsidian flex flex-col items-center justify-center gap-1 rounded-2xl py-4 px-4 hover:border-[#fb7185]/70 cursor-pointer"
                >
                  <span className="text-2xl">🎭</span>
                  <span className="font-fantasy text-lg font-bold text-[#fda4af]">Чистый вымысел</span>
                </motion.button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl border p-4 ${
                  isCorrect
                    ? 'border-[#34d399]/55 bg-[#0d261d]/90'
                    : 'border-[#f59e0b]/55 bg-[#291e0d]/90'
                }`}
              >
                <div className="flex items-center gap-2 font-fantasy text-lg font-bold">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-[#34d399]" />
                      <span className="text-[#86efac]">Верно!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-[#fbbf24]" />
                      <span className="text-[#fde68a]">А вот и нет!</span>
                    </>
                  )}
                </div>
                <p className="mt-1.5 text-sm sm:text-base text-[#efe5cf] leading-relaxed">
                  {isCorrect ? current.reactionCorrect : current.reactionWrong}
                </p>

                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-gold mt-4 w-full rounded-xl py-3 text-sm sm:text-base cursor-pointer"
                >
                  {step + 1 < TAVERN_QUESTIONS.length ? 'Следующий слух →' : 'Забрать третью печать'}
                </button>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="tavern-done"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fantasy-card fantasy-card-glow rounded-3xl border-[#34d399]/50 p-6 text-center"
          >
            <div className="text-4xl mb-2">🍺✨</div>
            <h3 className="font-fantasy text-2xl font-bold text-[#a7f3d0]">
              Трактирщик в восторге!
            </h3>
            <p className="mt-2 text-sm sm:text-base text-[#e6dac3]">
              Угадано {score} из {TAVERN_QUESTIONS.length} слухов. Трактирщик вручает тебе третью
              печать ключа и намекает: впереди Алхимический Котёл! (А эль всё равно не продал —
              забыл, что тебе уже 29.)
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onComplete();
              }}
              className="btn-gold mt-5 inline-flex items-center gap-2 rounded-2xl px-8 py-3.5 text-base cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Вернуться на карту</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
