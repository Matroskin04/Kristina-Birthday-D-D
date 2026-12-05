import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AchievementDef } from '../data/questData';

interface Props {
  achievement: AchievementDef | null;
}

export const AchievementToast: React.FC<Props> = ({ achievement }) => {
  return (
    <div className="pointer-events-none fixed top-16 left-0 right-0 z-50 flex justify-center px-4">
      <AnimatePresence>
        {achievement && (
          <motion.div
            key={achievement.id}
            initial={{ opacity: 0, y: -32, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="flex max-w-sm items-center gap-3 rounded-2xl border border-[#f4d284]/60 bg-[#121424]/95 px-4 py-3 shadow-[0_12px_40px_rgba(212,164,76,0.32)] backdrop-blur-xl"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#f4d284]/45 bg-gradient-to-br from-[#3a2b12] to-[#1a1529] text-2xl shadow-inner">
              {achievement.icon}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold tracking-[0.2em] text-[#f4d284] uppercase">
                Достижение открыто
              </div>
              <div className="font-fantasy text-base font-bold text-[#fff4d6] leading-tight">
                {achievement.title}
              </div>
              <div className="text-xs text-[#cfc3aa] leading-snug mt-0.5">
                {achievement.description}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
