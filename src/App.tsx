import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trophy, Volume2, VolumeX, Map as MapIcon, X, Zap } from 'lucide-react';
import {
  ACHIEVEMENTS,
  AchievementDef,
  HERO_CLASSES,
  HeroClassId,
  MAP_NODES,
  PotionIngredient,
  StageId,
} from './data/questData';
import { soundEngine } from './utils/soundEngine';
import { EmberCanvas } from './components/EmberCanvas';
import { AchievementToast } from './components/AchievementToast';
import { WorldMap } from './components/WorldMap';
import { PrologueStage } from './stages/PrologueStage';
import { ClassSelectStage } from './stages/ClassSelectStage';
import { CartographerStage } from './stages/CartographerStage';
import { TimekeeperStage } from './stages/TimekeeperStage';
import { TavernStage } from './stages/TavernStage';
import { PotionStage } from './stages/PotionStage';
import { OracleStage } from './stages/OracleStage';
import { BossBattleStage } from './stages/BossBattleStage';
import { VaultStage } from './stages/VaultStage';

export function App() {
  const [stage, setStage] = useState<StageId>('prologue');
  const [heroClassId, setHeroClassId] = useState<HeroClassId>('archmage');
  const [completedStages, setCompletedStages] = useState<Set<StageId>>(() => new Set());
  const [potionIngredients, setPotionIngredients] = useState<PotionIngredient[]>([]);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [activeToast, setActiveToast] = useState<AchievementDef | null>(null);
  const [muted, setMuted] = useState(false);
  const [showTrophies, setShowTrophies] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const hero = HERO_CLASSES.find((c) => c.id === heroClassId) || HERO_CLASSES[0];
  const isLocalDev =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const handleDevAutoSolve = () => {
    soundEngine.init();
    soundEngine.playClick();
    if (stage === 'prologue') {
      unlockAchievement('first_step');
      setStage('class_select');
    } else if (stage === 'class_select') {
      setStage('map');
    } else if (stage === 'map') {
      const all = new Set<StageId>(MAP_NODES.slice(0, 6).map((n) => n.id));
      setCompletedStages(all);
    } else {
      window.dispatchEvent(new CustomEvent('dev-auto-solve'));
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [stage]);

  // Start ambient sound immediately on mount (and unlock on very first user gesture if browser blocks autoplay)
  useEffect(() => {
    soundEngine.setMood('ambient');
    soundEngine.init();

    const unlockAudio = () => {
      soundEngine.init();
      soundEngine.setMood('ambient');
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };

    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  // Adjust adaptive dark-fantasy soundtrack per location!
  useEffect(() => {
    if (stage === 'cartographer' || stage === 'timekeeper') {
      soundEngine.setMood('travel');
    } else if (stage === 'tavern') {
      soundEngine.setMood('tavern');
    } else if (stage === 'potion') {
      soundEngine.setMood('alchemy');
    } else if (stage === 'oracle') {
      soundEngine.setMood('oracle');
    } else if (stage === 'boss') {
      soundEngine.setMood('boss');
    } else if (stage === 'vault') {
      soundEngine.setMood('finale');
    } else {
      soundEngine.setMood('ambient');
    }
  }, [stage]);

  const unlockAchievement = useCallback((id: string) => {
    const def = ACHIEVEMENTS[id];
    if (!def) return;
    setUnlockedAchievements((prev) => {
      if (prev.includes(id)) return prev;
      soundEngine.playAchievement();
      setActiveToast(def);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setActiveToast(null), 4200);
      return [...prev, id];
    });
  }, []);

  const markCompleteAndGoMap = (doneStage: StageId) => {
    setCompletedStages((prev) => {
      const next = new Set(prev);
      next.add(doneStage);
      return next;
    });
    setStage('map');
  };

  const handleRestart = () => {
    setCompletedStages(new Set());
    setPotionIngredients([]);
    setStage('class_select');
  };

  const emberIntensity =
    stage === 'boss' ? 'intense' : stage === 'vault' ? 'gold' : 'calm';

  return (
    <div className="relative min-h-[100dvh] bg-[#08090f] text-[#f3e9d2] overflow-x-hidden">
      {/* Deep dark-fantasy backdrop gradients */}
      <div
        className="pointer-events-none fixed inset-0 -z-20"
        style={{
          background:
            stage === 'boss'
              ? 'radial-gradient(ellipse at 50% 10%, rgba(159, 18, 57, 0.28), rgba(8, 9, 15, 0.98) 65%)'
              : stage === 'vault'
              ? 'radial-gradient(ellipse at 50% 12%, rgba(212, 164, 76, 0.24), rgba(8, 9, 15, 0.98) 65%)'
              : 'radial-gradient(ellipse at 50% 0%, rgba(56, 42, 92, 0.34), rgba(8, 9, 15, 0.98) 68%)',
        }}
      />

      <EmberCanvas intensity={emberIntensity} />
      <AchievementToast achievement={activeToast} />

      {/* Persistent Compact Fantasy Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#d4a44c]/20 bg-[#08090f]/82 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-3 sm:px-4">
          <div className="flex items-center gap-2.5">
            <span className="text-lg">🐉</span>
            <span className="font-fantasy text-gold-gradient text-sm sm:text-base font-bold tracking-wider">
              Таинственное приключение
            </span>
          </div>

          <div className="flex items-center gap-2">
            {stage !== 'prologue' && stage !== 'class_select' && stage !== 'map' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setStage('map');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4a44c]/35 bg-[#121526] px-2.5 py-1.5 text-xs font-medium text-[#f4d284] hover:border-[#f4d284] cursor-pointer"
              >
                <MapIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Карта</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowTrophies(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4a44c]/35 bg-[#121526] px-2.5 py-1.5 text-xs font-semibold text-[#fde68a] hover:border-[#f4d284] cursor-pointer"
              title="Открытые достижения"
            >
              <Trophy className="h-3.5 w-3.5 text-[#f4d284]" />
              <span>{unlockedAchievements.length}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.init();
                const nowMuted = soundEngine.toggleMute();
                setMuted(nowMuted);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d4a44c]/35 bg-[#121526] text-[#f4d284] hover:border-[#f4d284] cursor-pointer"
              aria-label={muted ? 'Включить звук' : 'Выключить звук'}
              title={muted ? 'Включить звук' : 'Выключить звук'}
            >
              {muted ? <VolumeX className="h-4 w-4 text-[#9a8e7c]" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Stage Router */}
      <main className="relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.32 }}
          >
            {stage === 'prologue' && (
              <PrologueStage
                onStart={() => {
                  unlockAchievement('first_step');
                  setStage('class_select');
                }}
              />
            )}

            {stage === 'class_select' && (
              <ClassSelectStage
                onSelectClass={(id) => {
                  setHeroClassId(id);
                  setStage('map');
                }}
              />
            )}

            {stage === 'map' && (
              <WorldMap
                hero={hero}
                completedStages={completedStages}
                onOpenStage={(next) => setStage(next)}
              />
            )}

            {stage === 'cartographer' && (
              <CartographerStage
                hero={hero}
                onComplete={() => markCompleteAndGoMap('cartographer')}
                onBackToMap={() => setStage('map')}
                onUnlockAchievement={unlockAchievement}
              />
            )}

            {stage === 'timekeeper' && (
              <TimekeeperStage
                hero={hero}
                onComplete={() => markCompleteAndGoMap('timekeeper')}
                onBackToMap={() => setStage('map')}
                onUnlockAchievement={unlockAchievement}
              />
            )}

            {stage === 'tavern' && (
              <TavernStage
                hero={hero}
                onComplete={() => markCompleteAndGoMap('tavern')}
                onBackToMap={() => setStage('map')}
                onUnlockAchievement={unlockAchievement}
              />
            )}

            {stage === 'potion' && (
              <PotionStage
                hero={hero}
                onComplete={(chosen) => {
                  setPotionIngredients(chosen);
                  markCompleteAndGoMap('potion');
                }}
                onBackToMap={() => setStage('map')}
                onUnlockAchievement={unlockAchievement}
              />
            )}

            {stage === 'oracle' && (
              <OracleStage
                hero={hero}
                onComplete={() => markCompleteAndGoMap('oracle')}
                onBackToMap={() => setStage('map')}
                onUnlockAchievement={unlockAchievement}
              />
            )}

            {stage === 'boss' && (
              <BossBattleStage
                hero={hero}
                potionIngredients={potionIngredients}
                onComplete={() => {
                  setCompletedStages((prev) => {
                    const next = new Set(prev);
                    next.add('boss');
                    return next;
                  });
                  setStage('vault');
                }}
                onBackToMap={() => setStage('map')}
                onUnlockAchievement={unlockAchievement}
              />
            )}

            {stage === 'vault' && (
              <VaultStage
                hero={hero}
                unlockedAchievements={unlockedAchievements}
                potionIngredients={potionIngredients}
                onUnlockAchievement={unlockAchievement}
                onRestart={handleRestart}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Localhost-only DEV quick-solve button (never rendered on public domains) */}
      {isLocalDev && (
        <button
          type="button"
          onClick={handleDevAutoSolve}
          className="fixed right-3 bottom-3 z-50 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/60 bg-[#0b1f18]/92 px-3.5 py-2 text-xs font-bold text-emerald-300 shadow-[0_6px_24px_rgba(16,185,129,0.35)] backdrop-blur-md transition hover:scale-105 hover:bg-[#113126] cursor-pointer"
          title="Только для локальной dev-версии (localhost)"
        >
          <Zap className="h-3.5 w-3.5 fill-current" />
          <span>{stage === 'map' ? 'DEV: Открыть всю карту' : 'DEV: Выполнить задание'}</span>
        </button>
      )}

      {/* Achievements Modal */}
      <AnimatePresence>
        {showTrophies && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowTrophies(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="fantasy-card w-full max-w-md max-h-[82dvh] overflow-y-auto rounded-3xl p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-[#f4d284]" />
                  <h3 className="font-fantasy text-xl font-bold text-[#fff4d6]">
                    Достижения ({unlockedAchievements.length}/{Object.keys(ACHIEVEMENTS).length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTrophies(false)}
                  className="rounded-lg p-1 text-[#b3a792] hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-2.5">
                {Object.values(ACHIEVEMENTS).map((ach) => {
                  const unlocked = unlockedAchievements.includes(ach.id);
                  return (
                    <div
                      key={ach.id}
                      className={`flex items-center gap-3 rounded-2xl border p-3 ${
                        unlocked
                          ? 'border-[#f4d284]/45 bg-[#1b1929]'
                          : 'border-white/10 bg-[#0d0f18]/70 opacity-50'
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black/40 text-xl">
                        {unlocked ? ach.icon : '🔒'}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#fff4d6]">
                          {unlocked ? ach.title : 'Секретное достижение'}
                        </div>
                        <div className="text-xs text-[#b3a792]">
                          {unlocked ? ach.description : 'Пройди квест, чтобы открыть!'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
