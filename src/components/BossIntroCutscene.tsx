import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Swords, Volume2 } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface Props {
  onEnterBattle: () => void;
}

const APPROACH_DURATION_MS = 15000;

export const BossIntroCutscene: React.FC<Props> = ({ onEnterBattle }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [step, setStep] = useState<'approach' | 'roar'>('approach');
  const [roarShake, setRoarShake] = useState(false);
  const [readyToFight, setReadyToFight] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(15);
  const timersRef = useRef<number[]>([]);
  const roarTriggeredRef = useRef(false);

  const triggerRoar = () => {
    if (roarTriggeredRef.current) return;
    roarTriggeredRef.current = true;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    soundEngine.playMonsterRoar();
    setStep('roar');
    setRoarShake(true);
    if ('vibrate' in navigator) {
      navigator.vibrate([120, 40, 180, 40, 120]);
    }

    const tShakeEnd = window.setTimeout(() => {
      setRoarShake(false);
    }, 900);

    const tReady = window.setTimeout(() => {
      setReadyToFight(true);
    }, 1500);

    timersRef.current.push(tShakeEnd, tReady);
  };

  useEffect(() => {
    roarTriggeredRef.current = false;
    soundEngine.setMood('boss');

    const startTime = Date.now();
    const tickId = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remain = Math.max(0, Math.ceil((APPROACH_DURATION_MS - elapsed) / 1000));
      setSecondsLeft(remain);
      if (elapsed >= APPROACH_DURATION_MS) {
        window.clearInterval(tickId);
        triggerRoar();
      }
    }, 200);

    return () => {
      window.clearInterval(tickId);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Roaring fullscreen Canvas fire tongues + 150 blazing flying embers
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

    interface FireP {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      life: number;
      maxLife: number;
      kind: 'flame' | 'ember';
      hue: number;
    }

    const spawnFlame = (randomY = false): FireP => ({
      x: Math.random() * canvas.width,
      y: randomY ? canvas.height - Math.random() * 240 : canvas.height + 20,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(2.2 + Math.random() * 4.2),
      r: 22 + Math.random() * 52,
      life: 0,
      maxLife: 55 + Math.random() * 55,
      kind: 'flame',
      hue: 6 + Math.random() * 26,
    });

    const spawnEmber = (randomY = false): FireP => ({
      x: Math.random() * canvas.width,
      y: randomY ? Math.random() * canvas.height : canvas.height + 10 + Math.random() * 50,
      vx: (Math.random() - 0.42) * 2.6,
      vy: -(2.0 + Math.random() * 5.2),
      r: 1.5 + Math.random() * 3.8,
      life: 0,
      maxLife: 90 + Math.random() * 140,
      kind: 'ember',
      hue: 16 + Math.random() * 34,
    });

    const particles: FireP[] = [
      ...Array.from({ length: 58 }, () => spawnFlame(true)),
      ...Array.from({ length: 150 }, () => spawnEmber(true)),
    ];

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life++;
        p.x += p.vx + Math.sin(p.life * 0.08 + i) * (p.kind === 'flame' ? 1.1 : 0.7);
        p.y += p.vy;

        const prog = p.life / p.maxLife;
        const alpha =
          prog < 0.15 ? prog / 0.15 : Math.max(0, 1 - (prog - 0.15) / 0.85);

        if (p.kind === 'flame') {
          const rad = p.r * (1 - prog * 0.45);
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
          grad.addColorStop(0, `hsla(${p.hue + 14}, 100%, 64%, ${alpha * 0.42})`);
          grad.addColorStop(0.5, `hsla(${p.hue}, 96%, 48%, ${alpha * 0.22})`);
          grad.addColorStop(1, `hsla(${p.hue}, 90%, 30%, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
          grad.addColorStop(0, `hsla(${p.hue + 18}, 100%, 82%, ${alpha * 0.95})`);
          grad.addColorStop(0.45, `hsla(${p.hue}, 100%, 58%, ${alpha * 0.55})`);
          grad.addColorStop(1, `hsla(${p.hue}, 100%, 40%, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        if (p.life >= p.maxLife || p.y < -60) {
          particles[i] = p.kind === 'flame' ? spawnFlame(false) : spawnEmber(false);
        }
      }

      ctx.globalCompositeOperation = 'source-over';
      rafId = requestAnimationFrame(loop);
    };

    loop();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const content = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.45 }}
      className={`fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden bg-[#060409] ${
        roarShake ? 'animate-shake-heavy' : ''
      }`}
    >
      {/* BACKGROUND: Shadowy silhouette slowly creeping out of Batumi mist during 15s approach, then full blazing reveal! */}
      {step === 'approach' ? (
        <motion.div
          initial={{ scale: 1.28, opacity: 0.14 }}
          animate={{ scale: 1.12, opacity: 0.36 }}
          transition={{ duration: 15, ease: 'linear' }}
          className="pointer-events-none absolute inset-0 z-0"
        >
          <img
            src="./art/boss-bykobaka.jpg"
            alt=""
            className="h-full w-full object-cover object-center blur-[6px] brightness-50 contrast-125"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(120,10,25,0.22)_0%,rgba(6,4,10,0.86)_65%,rgba(4,3,7,0.97)_100%)]" />
        </motion.div>
      ) : (
        <motion.div
          key="roar-bg"
          initial={{ scale: 1.38, opacity: 0.25, filter: 'brightness(0.3) contrast(1.4)' }}
          animate={{ scale: [1.26, 1.04, 1.08], opacity: 1, filter: 'brightness(1) contrast(1.08)' }}
          transition={{ duration: 3.2, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-0 z-0"
        >
          <img
            src="./art/boss-bykobaka.jpg"
            alt="Исполинский Собык из Батуми"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,transparent_28%,rgba(120,10,20,0.48)_72%,rgba(5,4,8,0.96)_100%)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/55" />
        </motion.div>
      )}

      {/* Crimson shockwave flash right on the roar impact */}
      <AnimatePresence>
        {roarShake && (
          <motion.div
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle,rgba(251,146,60,0.65),rgba(190,18,60,0.55),transparent_80%)]"
          />
        )}
      </AnimatePresence>

      {/* ROARING FIRE & BLAZING EMBERS CANVAS */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-10 h-full w-full" />

      {/* OPENING APPROACH SUBTITLE — ALWAYS DEAD-CENTER OF VIEWPORT FOR 15 SECONDS */}
      {step === 'approach' && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center">
          <motion.div
            initial={{ opacity: 0.2, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1.04 }}
            transition={{ opacity: { duration: 0.6 }, scale: { duration: 15, ease: 'linear' } }}
            className="flex max-w-2xl flex-col items-center"
          >
            <p className="text-xs sm:text-sm font-bold tracking-[0.32em] text-[#fb7185] uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              Земля содрогается под ногами…
            </p>
            <h2 className="font-fantasy mt-3 text-3xl sm:text-5xl font-bold text-[#ffe4e6] drop-shadow-[0_0_28px_rgba(244,63,94,0.85)]">
              Из тумана Батуми выходит КОШМАР…
            </h2>

            {/* Glowing 15s suspense tension bar */}
            <div className="mt-7 h-1.5 w-52 sm:w-72 overflow-hidden rounded-full bg-white/15 shadow-inner">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 15, ease: 'linear' }}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full w-full bg-gradient-to-r from-[#be123c] via-[#fb7185] to-[#fb923c]"
              />
            </div>

            <div className="mt-2.5 text-[11px] font-mono tracking-widest text-[#fda4af]/75">
              {secondsLeft > 0 ? `Приближается… ${secondsLeft} с` : 'Вот он!'}
            </div>

            <button
              type="button"
              onClick={triggerRoar}
              className="mt-5 rounded-full border border-white/15 bg-black/45 px-4 py-1.5 text-xs text-white/60 hover:border-[#fb7185]/60 hover:text-[#ffe4e6] backdrop-blur-sm transition cursor-pointer"
            >
              Пропустить ожидание →
            </button>
          </motion.div>
        </div>
      )}

      {/* DARK-SOULS STYLE FULLSCREEN BOSS TITLE OVERLAY */}
      {step === 'roar' && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-end px-5 pb-10 sm:pb-14 text-center">
          <motion.div
            initial={{ opacity: 0, y: 34 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="w-full max-w-3xl"
          >
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#fb7185]/65 bg-[#380915]/85 px-4 py-1 text-xs font-extrabold tracking-[0.26em] text-[#fda4af] uppercase shadow-[0_0_28px_rgba(244,63,94,0.55)] backdrop-blur-md">
              <Flame className="h-3.5 w-3.5 text-[#fb923c]" />
              <span>Финальный Босс · Уровень 99</span>
            </div>

            <h1 className="font-fantasy text-4xl sm:text-6xl font-black tracking-[0.12em] text-transparent bg-clip-text bg-gradient-to-b from-[#fff1f2] via-[#fb7185] to-[#ea580c] drop-shadow-[0_6px_24px_rgba(225,29,72,0.85)]">
              СОБЫК ИЗ БАТУМИ
            </h1>

            {/* Glowing molten divider bar */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.85, delay: 0.3 }}
              className="mx-auto my-3 h-[2px] w-64 sm:w-96 bg-gradient-to-r from-transparent via-[#fb923c] to-transparent shadow-[0_0_18px_#f43f5e]"
            />

            <p className="mx-auto max-w-xl font-serif-lore text-xl sm:text-2xl italic font-semibold text-[#ffe4e6] drop-shadow-[0_3px_12px_rgba(0,0,0,0.95)]">
              «ГАВ-МУУУ!! Помнишь тот самый парк в Батуми?! Я с вами ещё не закончил!»
            </p>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              {readyToFight && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: [1, 1.04, 1] }}
                  transition={{ scale: { duration: 1.5, repeat: Infinity } }}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onEnterBattle();
                  }}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl border-2 border-[#fb923c] bg-gradient-to-r from-[#be123c] via-[#e11d48] to-[#ea580c] px-9 py-4 text-base sm:text-lg font-extrabold tracking-wider text-[#fff7ed] shadow-[0_0_38px_rgba(244,63,94,0.7)] hover:brightness-110 cursor-pointer"
                >
                  <Swords className="h-5 w-5" />
                  <span>ВСТУПИТЬ В БОЙ!</span>
                </motion.button>
              )}

              <button
                type="button"
                onClick={() => soundEngine.playMonsterRoar()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-black/60 px-3.5 py-2.5 text-xs text-[#fda4af] hover:border-[#fb7185]/60 backdrop-blur-sm cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Повторить рёв</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );

  if (typeof document === 'undefined') return content;
  return createPortal(content, document.body);
};
