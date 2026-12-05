import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Swords, Volume2, Sparkles } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface Props {
  onComplete: () => void;
}

type CutscenePhase =
  | 'storm_call'       // 0.0s - 1.8s: Storm opens, arcane circle forms
  | 'real_photo_rise'  // 1.8s - 4.1s: Real photo of Egor with axe rises dramatically
  | 'charging_power'   // 4.1s - 5.9s: Lightning surges inward, transformation charge 0->100%!
  | 'flash_transform'  // 5.9s - 6.3s: Blinding golden thunder flash!
  | 'awakened';        // 6.3s+: Awakened Dark Fantasy Axe Legend + FULL deep echoing voice + stats!

export const BrotherSummonCutscene: React.FC<Props> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<CutscenePhase>('storm_call');
  const [chargePct, setChargePct] = useState(0);
  const [canProceed, setCanProceed] = useState(false);

  // Extra-slow, super-readable ~23s cinematic transformation sequence synced with Egor's 7.9s reverberating voice!
  useEffect(() => {
    soundEngine.setMood('hero');
    soundEngine.playDoomHorn(73.42, 2.4, 0.38); // Spine-chilling apocalyptic opening horn!

    const t1 = window.setTimeout(() => {
      setPhase('real_photo_rise');
      soundEngine.playDoomHorn(65.41, 1.9, 0.32);
    }, 7500);

    const t2 = window.setTimeout(() => {
      setPhase('charging_power');
      soundEngine.playDarkSummonCharge();
    }, 13500);

    const t3 = window.setTimeout(() => {
      setPhase('flash_transform');
      soundEngine.playBossHit(true);
      if ('vibrate' in navigator) navigator.vibrate([120, 40, 180]);
    }, 19000);

    const t4 = window.setTimeout(() => {
      setPhase('awakened');
      soundEngine.playEgorVoice();
    }, 19900);

    const t5 = window.setTimeout(() => {
      setCanProceed(true);
    }, 23500);

    return () => {
      [t1, t2, t3, t4, t5].forEach(window.clearTimeout);
    };
  }, []);

  // Smooth slow charge counter during 5.5s charging_power phase
  useEffect(() => {
    if (phase !== 'charging_power') return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / 5200) * 100));
      setChargePct(pct);
      if (pct < 100) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // Procedural Canvas: swirling summoning vortex, converging lightning bolts, golden storm sparks!
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const sparks = Array.from({ length: 85 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      angle: Math.random() * Math.PI * 2,
      dist: 120 + Math.random() * 340,
      speed: 0.015 + Math.random() * 0.03,
      vy: -(1.4 + Math.random() * 3.0),
      r: 1.4 + Math.random() * 3.2,
      a: 0.35 + Math.random() * 0.65,
    }));

    const drawBolt = (x1: number, y1: number, x2: number, y2: number, disp: number) => {
      if (disp < 8) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return;
      }
      const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * disp;
      const my = (y1 + y2) / 2 + (Math.random() - 0.5) * disp;
      drawBolt(x1, y1, mx, my, disp / 2);
      drawBolt(mx, my, x2, y2, disp / 2);
    };

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height * 0.44;

      // Particles: spiral inward during charge, burst/rise during other phases!
      for (const s of sparks) {
        if (phase === 'charging_power') {
          s.angle += s.speed * 3.4;
          s.dist = Math.max(20, s.dist - 5.5);
          if (s.dist <= 24) s.dist = 240 + Math.random() * 240;
          s.x = cx + Math.cos(s.angle) * s.dist;
          s.y = cy + Math.sin(s.angle) * s.dist;
        } else {
          s.y += s.vy;
          s.x += Math.sin(s.y * 0.02) * 0.9;
          if (s.y < -10) {
            s.y = canvas.height + 10;
            s.x = Math.random() * canvas.width;
          }
        }
        ctx.fillStyle =
          phase === 'charging_power'
            ? `rgba(255, 250, 205, ${s.a})`
            : `rgba(253, 224, 71, ${s.a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dramatic Lightning Bolts
      const boltChance =
        phase === 'flash_transform'
          ? 1
          : phase === 'charging_power'
          ? 0.48
          : phase === 'awakened'
          ? 0.16
          : 0.1;

      if (Math.random() < boltChance) {
        ctx.save();
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 26;
        ctx.strokeStyle = 'rgba(255, 249, 200, 0.95)';
        ctx.lineWidth = phase === 'charging_power' || phase === 'flash_transform' ? 3.2 : 2;

        if (phase === 'charging_power') {
          // Bolts converge FROM screen edges directly INTO Egor!
          const a = Math.random() * Math.PI * 2;
          drawBolt(cx + Math.cos(a) * 420, cy + Math.sin(a) * 380, cx, cy, 90);
        } else {
          const sx = Math.random() * canvas.width;
          drawBolt(sx, 0, cx + (Math.random() - 0.5) * 320, canvas.height * 0.85, 130);
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    };

    loop();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [phase]);

  const isFantasyForm = phase === 'flash_transform' || phase === 'awakened';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#05060b]/97 px-4 py-6 backdrop-blur-xl"
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-0" />

      {/* Blinding Golden Transformation Flash */}
      <AnimatePresence>
        {phase === 'flash_transform' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="pointer-events-none fixed inset-0 z-40 bg-[radial-gradient(circle,#ffffff_0%,#fef08a_38%,#d97706_85%,#451a03_100%)]"
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        {/* PHASE 1: STORM CALL OPENING */}
        <AnimatePresence mode="wait">
          {phase === 'storm_call' ? (
            <motion.div
              key="storm-intro"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.25 }}
              transition={{ duration: 0.65 }}
              className="flex flex-col items-center py-12"
            >
              <motion.div
                animate={{ rotate: 360, scale: [0.95, 1.08, 0.95] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                className="mb-6 flex h-36 w-36 items-center justify-center rounded-full border-2 border-dashed border-[#fde047]/80 bg-[#2a1f08]/40 shadow-[0_0_65px_rgba(253,224,71,0.45)]"
              >
                <Zap className="h-14 w-14 text-[#fef08a] drop-shadow-[0_0_20px_#fde047]" />
              </motion.div>
              <div className="text-xs font-extrabold tracking-[0.3em] text-[#fde047] uppercase">
                ✦ Зов Сестры Услышан ✦
              </div>
              <h2 className="font-fantasy text-gold-gradient mt-2 text-3xl sm:text-4xl font-bold">
                Небеса над Батуми разверзаются…
              </h2>
              <p className="mt-2 font-serif-lore text-lg italic text-[#e5d9c3]">
                Сквозь молнии и туман войны на помощь идёт древняя сила!
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="hero-transform-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex w-full flex-col items-center"
            >
              {/* Status Pill */}
              <motion.div
                key={phase}
                initial={{ y: -14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#fde047]/70 bg-[#332509]/92 px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#fef08a] uppercase shadow-[0_0_28px_rgba(253,224,71,0.45)]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {phase === 'real_photo_rise'
                    ? 'Кто-то звал брата?!'
                    : phase === 'charging_power'
                    ? `⚡ ПРОБУЖДЕНИЕ СЕКИРЫ… ${chargePct}%`
                    : '⚡ ЛЕГЕНДАРНЫЙ БРАТ ПРОБУЖДЁН!'}
                </span>
              </motion.div>

              {/* Portrait Transformation Chamber */}
              <div className="relative flex items-center justify-center">
                {/* Dual Spinning Runic Rings */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: phase === 'charging_power' ? 2.2 : 14,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className="pointer-events-none absolute -inset-6 rounded-full border-2 border-dashed border-[#fde047]/60 shadow-[0_0_65px_rgba(253,224,71,0.35)]"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{
                    duration: phase === 'charging_power' ? 3.0 : 20,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className="pointer-events-none absolute -inset-12 rounded-full border border-[#d4a44c]/30"
                />

                <motion.div
                  animate={
                    phase === 'charging_power'
                      ? {
                          x: [-3, 3, -4, 4, -2, 2],
                          scale: [1.04, 1.12],
                          filter: ['brightness(1.1)', 'brightness(2.3)'],
                        }
                      : isFantasyForm
                      ? { scale: [1.16, 1.0, 1.03], filter: 'brightness(1)', x: 0 }
                      : { scale: [0.85, 1.05], filter: 'brightness(1)', x: 0 }
                  }
                  transition={
                    phase === 'charging_power'
                      ? { x: { duration: 0.16, repeat: Infinity }, scale: { duration: 5.2 } }
                      : { duration: 2.2, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="relative h-76 w-58 sm:h-88 sm:w-68 overflow-hidden rounded-3xl border-2 border-[#fde047] bg-black shadow-[0_0_65px_rgba(253,224,71,0.58)]"
                >
                  <motion.img
                    key={isFantasyForm ? 'fantasy-egor' : 'real-egor'}
                    src={isFantasyForm ? './art/hero-egor.jpg' : './media/bonus/egor_real.jpg'}
                    alt="Егор с секирой"
                    initial={{ scale: 1.18, opacity: 0.35 }}
                    animate={
                      isFantasyForm
                        ? { scale: [1.14, 1.02, 1.05], opacity: 1 }
                        : { scale: [1.0, 1.14], opacity: 1 }
                    }
                    transition={{ duration: isFantasyForm ? 6.0 : 5.8, ease: 'easeInOut' }}
                    className="h-full w-full object-cover object-top"
                  />

                  {/* Golden Charge Bar Overlay during Transformation */}
                  {phase === 'charging_power' && (
                    <div className="absolute inset-x-4 bottom-12 z-20">
                      <div className="h-2.5 w-full overflow-hidden rounded-full border border-[#fde047]/80 bg-black/80">
                        <div
                          style={{ width: `${chargePct}%` }}
                          className="h-full bg-gradient-to-r from-[#f59e0b] via-[#fde047] to-[#ffffff]"
                        />
                      </div>
                    </div>
                  )}

                  {/* Twin Diagonal Battleaxe Energy Slash on Awakening */}
                  {phase === 'awakened' && (
                    <>
                      <motion.div
                        initial={{ x: '-140%', y: '-40%', opacity: 1 }}
                        animate={{ x: '160%', y: '40%', opacity: 0 }}
                        transition={{ duration: 0.75, ease: 'easeOut' }}
                        className="pointer-events-none absolute inset-0 -rotate-45 bg-gradient-to-b from-transparent via-[#ffffff] to-transparent h-14 top-1/2 blur-[2px]"
                      />
                      <motion.div
                        initial={{ x: '140%', y: '-40%', opacity: 1 }}
                        animate={{ x: '-160%', y: '40%', opacity: 0 }}
                        transition={{ duration: 0.75, delay: 0.18, ease: 'easeOut' }}
                        className="pointer-events-none absolute inset-0 rotate-45 bg-gradient-to-b from-transparent via-[#fde047] to-transparent h-10 top-1/2 blur-[2px]"
                      />
                    </>
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090f] via-transparent to-transparent" />
                  <div className="absolute right-3 bottom-3 left-3 text-center">
                    <div className="font-fantasy text-xl sm:text-2xl font-bold text-[#fff7d6] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                      {phase === 'real_photo_rise'
                        ? 'Брат вышел из тени…'
                        : phase === 'charging_power'
                        ? 'ПЕРЕВОПЛОЩЕНИЕ!'
                        : 'Егор · Повелитель Секиры'}
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Awakened Voice Subtitle + Slamming Stats + Enter Arena Button */}
              <AnimatePresence>
                {phase === 'awakened' && (
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mt-4 w-full space-y-3"
                  >
                    <div className="rounded-2xl border border-[#fde047]/55 bg-[#1a150b]/92 px-4 py-3 shadow-xl">
                      <p className="font-serif-lore text-lg sm:text-xl italic font-semibold text-[#fef08a]">
                        «Ну что, опять без меня не справилась? ХА-ХА-ХА!»
                      </p>
                      <button
                        type="button"
                        onClick={() => soundEngine.playEgorVoice()}
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#d4a44c] hover:text-[#fef08a] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Прослушать эпичный голос ещё раз</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center">
                      {[
                        { k: 'СИЛА', v: '999', c: 'text-[#fde047]' },
                        { k: 'ПАФОС', v: '999', c: 'text-[#fde047]' },
                        { k: 'СКРОМН.', v: '0', c: 'text-[#fb7185]' },
                        { k: 'СЕКИРА', v: '∞', c: 'text-[#6ee7b7]' },
                      ].map((s, i) => (
                        <motion.div
                          key={s.k}
                          initial={{ scale: 2, opacity: 0, y: -15 }}
                          animate={{ scale: 1, opacity: 1, y: 0 }}
                          transition={{ delay: 0.65 + i * 0.62, type: 'spring', stiffness: 240 }}
                          className="rounded-xl border border-[#f4d284]/45 bg-[#121526]/95 py-2 px-1 shadow-lg"
                        >
                          <div className={`font-fantasy text-lg font-bold ${s.c}`}>{s.v}</div>
                          <div className="text-[10px] font-semibold text-[#b3a792]">{s.k}</div>
                        </motion.div>
                      ))}
                    </div>

                    {canProceed && (
                      <motion.button
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onComplete();
                        }}
                        className="btn-gold mt-1 inline-flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-extrabold cursor-pointer"
                      >
                        <Swords className="h-5 w-5" />
                        <span>ВЫЙТИ НА ПОЛЕ БОЯ И ДОБИТЬ СОБЫКА →</span>
                      </motion.button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
