import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ScrollText, Volume2, Headphones } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface Props {
  onStart: () => void;
}

export const PrologueStage: React.FC<Props> = ({ onStart }) => {
  const [audioActive, setAudioActive] = useState(false);

  useEffect(() => {
    const check = () => setAudioActive(soundEngine.isRunning());
    check();
    const timer = window.setInterval(check, 500);
    return () => window.clearInterval(timer);
  }, []);

  const handleEnableSoundNow = () => {
    soundEngine.init();
    soundEngine.setMood('ambient');
    soundEngine.playClick();
    setAudioActive(true);
  };

  const handleAccept = () => {
    soundEngine.init();
    soundEngine.setMood('ambient');
    soundEngine.playWaxSealBreak();
    onStart();
  };

  return (
    <div className="relative flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center px-4 py-4">
      {/* Radial ambient halo */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,164,76,0.16)_0%,rgba(124,77,255,0.06)_45%,transparent_72%)] blur-2xl" />

      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="fantasy-card fantasy-card-glow relative w-full max-w-lg overflow-hidden rounded-3xl p-5 sm:p-7 text-center"
      >
        {/* Top ornamental hairline */}
        <div className="mx-auto mb-3.5 flex items-center justify-center gap-3 text-xs tracking-[0.28em] text-[#f4d284]/80 uppercase">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#d4a44c]/70" />
          <span>Срочный свиток</span>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#d4a44c]/70" />
        </div>

        {/* Wax seal emblem */}
        <motion.div
          animate={{ rotate: [0, 3, -3, 0], scale: [1, 1.04, 1] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#f4d284]/70 bg-gradient-to-br from-[#8c1d35] via-[#5c1022] to-[#2e0710] shadow-[0_0_32px_rgba(200,51,73,0.45),inset_0_2px_6px_rgba(255,220,160,0.4)]"
        >
          <ScrollText className="h-8 w-8 text-[#fce3a2]" />
        </motion.div>

        <h1 className="font-fantasy text-gold-gradient text-3xl sm:text-4xl font-bold leading-tight">
          Таинственное Приключение
        </h1>
        <p className="mt-1.5 font-serif-lore text-lg italic text-[#d4a44c]">
          Предназначено исключительно для Кристины · 29 лет
        </p>

        <div className="my-4 space-y-2.5 text-left font-serif-lore text-[17px] leading-relaxed text-[#e9dec8]">
          <p>
            Сегодня, в день твоего рождения, за пеленой тумана войны пробудился{' '}
            <span className="text-[#fce3a2] font-semibold">древний артефакт</span>, способный открыть
            дверь в совершенно другую реальность.
          </p>
          <p>
            Но путь к Сокровищнице перекрыт: воспоминания о дальних землях перемешались, в тавернах
            шепчутся о странных слухах, а у врат финала затаился{' '}
            <span className="text-[#fb7185] font-semibold">разъярённый враг из прошлого</span>,
            который поклялся взять реванш.
          </p>
          <p className="text-[#cfc3aa]">
            Пройди шесть испытаний, собери рунические печати и узнай, что скрыто внутри сундука.
            Времени понадобится около 7 минут — и лучше включить звук!
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleAccept}
          className="btn-gold group relative mt-2 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl px-7 py-4 text-base sm:text-lg tracking-wide cursor-pointer"
        >
          <Sparkles className="h-5 w-5 transition-transform group-hover:rotate-12" />
          <span>Сломать печать и начать путь</span>
        </motion.button>

        <div className="mt-4 flex flex-col items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleEnableSoundNow}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition cursor-pointer ${
              audioActive
                ? 'border border-[#34d399]/40 bg-[#0d241c]/70 text-[#86efac]'
                : 'border border-[#d4a44c]/45 bg-[#1b1729]/85 text-[#fde68a] hover:border-[#f4d284]'
            }`}
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>
              {audioActive
                ? 'Музыка уже играет — погружайся в историю'
                : 'Нажми здесь (или на экран), чтобы включить музыку прямо сейчас'}
            </span>
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#f4d284]/45 bg-[#241b0d]/85 px-4 py-1.5 text-xs sm:text-sm font-bold tracking-wide text-[#fde68a] shadow-[0_0_18px_rgba(244,210,132,0.18)]">
            <Headphones className="h-4 w-4 text-[#f4d284]" />
            <span>Проходить в наушниках!</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
