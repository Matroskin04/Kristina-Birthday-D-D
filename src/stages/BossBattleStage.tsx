import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Flame,
  Volume2,
  Sparkles,
  Swords,
  Skull,
  Zap,
} from 'lucide-react';
import { D20Handle, D20Scene } from '../components/D20Scene';
import { BossIntroCutscene } from '../components/BossIntroCutscene';
import { BrotherSummonCutscene } from '../components/BrotherSummonCutscene';
import {
  ActiveBattleVfx,
  BattleVfxCanvas,
  BattleVfxKind,
} from '../components/BattleVfxCanvas';
import {
  HELP_VIDEO_CONFIG,
  HeroAbility,
  HeroClass,
  PotionIngredient,
} from '../data/questData';
import { soundEngine } from '../utils/soundEngine';

interface Props {
  hero: HeroClass;
  potionIngredients: PotionIngredient[];
  onComplete: () => void;
  onBackToMap: () => void;
  onUnlockAchievement: (id: string) => void;
}

type BattlePhase =
  | 'boss_intro'
  | 'fight'
  | 'defeated_need_help'
  | 'help_video'
  | 'brother_cutscene'
  | 'brother_ready'
  | 'brother_attacking'
  | 'victory';

type FighterAnim =
  | 'idle'
  | 'lunge'
  | 'cast'
  | 'hurt'
  | 'dodge'
  | 'down'
  | 'enrage'
  | 'defeated'
  | 'drop_in'
  | 'windup'
  | 'mega_leap';

interface DamagePopup {
  id: number;
  side: 'hero' | 'boss';
  text: string;
  color: string;
  big?: boolean;
}

interface ArenaBanner {
  text: string;
  tone: 'gold' | 'crimson' | 'cyan';
}

const MAX_BOSS_HP = 1200;

export const BossBattleStage: React.FC<Props> = ({
  hero,
  potionIngredients,
  onComplete,
  onBackToMap,
  onUnlockAchievement,
}) => {
  const d20Ref = useRef<D20Handle | null>(null);
  const vfxCounterRef = useRef(1);

  const [phase, setPhase] = useState<BattlePhase>('boss_intro');
  const [turn, setTurn] = useState(1);
  const [bossEnraged, setBossEnraged] = useState(false);

  const [bossHp, setBossHp] = useState(MAX_BOSS_HP);
  const [heroHp, setHeroHp] = useState(100);
  const [hasShield, setHasShield] = useState(false);

  const [busy, setBusy] = useState(false);
  const [heroAnim, setHeroAnim] = useState<FighterAnim>('idle');
  const [bossAnim, setBossAnim] = useState<FighterAnim>('idle');
  const [brotherAnim, setBrotherAnim] = useState<FighterAnim>('idle');

  const [activeVfx, setActiveVfx] = useState<ActiveBattleVfx | null>(null);
  const [arenaBanner, setArenaBanner] = useState<ArenaBanner | null>(null);
  const [popups, setPopups] = useState<DamagePopup[]>([]);
  const [shake, setShake] = useState(false);
  const [screenFlash, setScreenFlash] = useState<'none' | 'crimson' | 'gold' | 'cyan'>('none');

  const [battleLog, setBattleLog] = useState<string>(
    '«ГАВ-МУУУ!! Помнишь тот самый парк в Батуми?! Я с вами ещё не закончил!» — перед тобой исполинский Собык!'
  );
  const [diceStatus, setDiceStatus] = useState<string>(
    'Выбери приём — твой персонаж атакует прямо на поле боя!'
  );

  useEffect(() => {
    soundEngine.setMood('boss');
    return () => {
      soundEngine.setMood('ambient');
    };
  }, []);

  const wait = (ms: number) => new Promise((res) => window.setTimeout(res, ms));

  const triggerShake = (flash: 'crimson' | 'gold' | 'cyan', heavy = false) => {
    setShake(true);
    setScreenFlash(flash);
    if ('vibrate' in navigator) {
      navigator.vibrate(heavy ? [100, 45, 160] : [60, 30, 60]);
    }
    window.setTimeout(() => setShake(false), 620);
    window.setTimeout(() => setScreenFlash('none'), 520);
  };

  const spawnPopup = (side: 'hero' | 'boss', text: string, color: string, big = false) => {
    const id = vfxCounterRef.current++;
    setPopups((prev) => [...prev, { id, side, text, color, big }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1900);
  };

  const showBanner = (text: string, tone: ArenaBanner['tone'], durationMs = 1800) => {
    setArenaBanner({ text, tone });
    if (durationMs > 0) {
      window.setTimeout(() => {
        setArenaBanner((cur) => (cur?.text === text ? null : cur));
      }, durationMs);
    }
  };

  const triggerVfx = (kind: BattleVfxKind, color: string, label: string, durationMs = 1450) => {
    const id = vfxCounterRef.current++;
    setActiveVfx({ id, kind, color, label, durationMs });
    window.setTimeout(() => {
      setActiveVfx((cur) => (cur?.id === id ? null : cur));
    }, durationMs + 50);
  };

  const runBossCounterAttack = async (
    kind: 'boss_claw' | 'boss_bark' | 'boss_curse',
    moveTitle: string,
    damage: number,
    taunt: string,
    setFinal1Hp = false
  ) => {
    setBattleLog(`⚠️ Исполинский Собык готовит приём «${moveTitle}»…`);
    showBanner(`🐺 ${moveTitle}!`, 'crimson', 1600);
    await wait(750);

    setBossAnim('lunge');
    soundEngine.playBossHit(false);
    triggerVfx(kind, '#f43f5e', moveTitle, 1350);
    await wait(450);

    const actualDamage = hasShield && !setFinal1Hp ? Math.round(damage * 0.55) : damage;
    if (hasShield) setHasShield(false);

    triggerShake('crimson', setFinal1Hp);
    setHeroAnim(setFinal1Hp ? 'down' : 'hurt');

    if (setFinal1Hp) {
      setHeroHp(1);
      spawnPopup('hero', `-${actualDamage} HP!`, '#fb7185', true);
    } else {
      setHeroHp((hp) => Math.max(18, hp - actualDamage));
      spawnPopup('hero', `-${actualDamage} HP`, '#fb7185');
    }

    setBattleLog(taunt);
    await wait(1150);
    setBossAnim('idle');
    if (!setFinal1Hp) setHeroAnim('idle');
  };

  const handleUseAbility = async (ability: HeroAbility) => {
    if (busy || phase !== 'fight') return;
    setBusy(true);
    soundEngine.playDiceClatter();

    // TURNS 1 & 2: Honest high D20 rolls + rich, slow-and-clear bespoke spell animations!
    if (turn <= 2) {
      const targetRoll = turn === 1 ? 16 : 19;
      setDiceStatus(`Ты применяешь «${ability.name}»… Кубик D20 катится!`);
      showBanner(`${ability.icon} ${ability.name}`, 'cyan', 1700);

      await new Promise<void>((resolve) => {
        d20Ref.current?.rollNumber(targetRoll, resolve);
      });

      setDiceStatus(`✨ Выпало ${targetRoll}! Отличный бросок!`);
      await wait(650);

      if (ability.isDefense) {
        setHeroAnim('cast');
        soundEngine.playSuccess();
        triggerVfx('potion_shield', '#34d399', ability.name, 1550);
        setHasShield(true);
        setHeroHp((hp) => Math.min(100, hp + 26));
        spawnPopup('hero', '+26 HP 🛡️', '#6ee7b7', true);
        await wait(700);
        const dmg = 175;
        setBossHp((hp) => Math.max(250, hp - dmg));
        setBossAnim('hurt');
        spawnPopup('boss', `-${dmg}!`, '#34d399', true);
        setBattleLog(`«${ability.name}» окутывает тебя защитным куполом и обжигает Собыка ответной волной!`);
      } else {
        setHeroAnim(ability.vfx === 'shadow_slash' ? 'lunge' : 'cast');
        soundEngine.playSuccess();
        triggerVfx(ability.vfx, ability.color, ability.name, 1550);
        await wait(620);

        const dmg = turn === 1 ? 245 : 325;
        triggerShake('cyan', turn === 2);
        setBossAnim('hurt');
        setBossHp((hp) => Math.max(250, hp - dmg));
        spawnPopup('boss', turn === 2 ? `-${dmg} КРИТ!` : `-${dmg}!`, ability.color, true);
        setBattleLog(
          turn === 1
            ? `Мощное попадание! «${ability.name}» отбрасывает огромного Собыка назад по брусчатке!`
            : `СОКРУШИТЕЛЬНО! «${ability.name}» пробивает броню Собыка — он теряет почти половину здоровья!`
        );
      }

      await wait(1250);
      setHeroAnim('idle');
      setBossAnim('idle');

      if (turn === 1) {
        await runBossCounterAttack(
          'boss_claw',
          'Когтистый Выпад Батуми',
          24,
          'Собык рычит «ГАВ-МУУУ!» и полосует гигантскими когтями! Но ты уверенно держишься — атакуй снова!'
        );
        setTurn(2);
        setDiceStatus('Ход 2: Собык ранен! Выбери следующий приём!');
        setBusy(false);
      } else {
        // Phase 2 Enrage!
        setBossEnraged(true);
        setBossAnim('enrage');
        soundEngine.playBossHit(false);
        triggerShake('crimson', true);
        showBanner('🔥 СОБЫК ВПАДАЕТ В ЯРОСТЬ БАТУМИ!', 'crimson', 2800);
        spawnPopup('boss', '🔥 ЯРОСТЬ!', '#f43f5e', true);
        setBattleLog(
          '🔥 СОБЫК ВПАДАЕТ В ЯРОСТЬ! «ГАВ-МУУУ!! Хватит! Включаю режим безумной батумской ловкости — теперь по мне не попасть!»'
        );
        await wait(2400);
        setBossAnim('idle');

        await runBossCounterAttack(
          'boss_bark',
          'Огненный Лай-Таран',
          32,
          'Огненный рёв и удар рогами сбивают дыхание! Собык носится по арене с пугающей скоростью…'
        );
        setTurn(3);
        setDiceStatus('⚠️ Ход 3: Собык в ярости! Попробуй поймать его критом!');
        setBusy(false);
      }
      return;
    }

    // TURNS 3 & 4: HONEST NAT 20 ROLL + FULL ANIMATED SPELL STRIKE -> SOBYK DRAMATICALLY DODGES IT!
    setDiceStatus(`Ты вкладываешь все силы в «${ability.name}»… Кубик летит!`);
    showBanner(`${ability.icon} ${ability.name}`, 'cyan', 1600);

    await new Promise<void>((resolve) => {
      d20Ref.current?.rollNumber(20, resolve);
    });

    // Generous pause to clearly read & celebrate NAT 20!
    soundEngine.playSuccess();
    setDiceStatus('✨ ОГО!! ВЫПАЛА ДВАДЦАТКА (20)!! КРИТИЧЕСКИЙ УДАР!');
    showBanner('✨ ВЫПАЛО 20!! КРИТИЧЕСКИЙ УДАР!! ✨', 'gold', 2100);
    await wait(1950);

    // Kristina ACTUALLY casts her full detailed animation across the battlefield!
    setHeroAnim(ability.vfx === 'shadow_slash' ? 'lunge' : 'cast');
    soundEngine.playSuccess();
    triggerVfx(ability.vfx, ability.color, ability.name, 1600);
    await wait(550);

    // RIGHT as the spell arrives, Sobyk leaps/sidesteps cleanly out of the way in 3D!
    soundEngine.playError();
    setBossAnim('dodge');
    spawnPopup('boss', '💨 УКЛОНЕНИЕ!', '#fbbf24', true);
    showBanner(
      turn === 3
        ? '💨 СОБЫК УВЕРНУЛСЯ ДАЖЕ ОТ 20!!'
        : '💨 СНОВА УКЛОНЕНИЕ ОТ КРИТА 20!!',
      'crimson',
      2600
    );
    setDiceStatus(
      turn === 3
        ? '💨 НЕВЕРОЯТНО! Удар на 20 прошёл в миллиметре — Собык увернулся!'
        : '💨 ОН СНОВА УВЕРНУЛСЯ ОТ 20! Неуловимый зверь из Батуми!'
    );
    setBattleLog(
      turn === 3
        ? `Твой приём «${ability.name}» на 20 пронёсся через всю арену, но огромный Собык молниеносно увернулся! «ГАВ-МУУУ! Слишком медленно!»`
        : `Даже второй бросок на 20 не достал его — Собык снова отпрыгнул в туман! «ГАВ-МУУУ! В парке Батуми меня никому не поймать!»`
    );

    await wait(1650);
    setHeroAnim('idle');
    setBossAnim('idle');
    await wait(950);

    if (turn === 3) {
      await runBossCounterAttack(
        'boss_claw',
        'Цепной Удар Рогами',
        34,
        'После уклонения Собык сбивает тебя мощным тараном! Осталась последняя попытка — бей изо всех сил!'
      );
      setTurn(4);
      setDiceStatus('⚠️ Ход 4: Последний шанс! Выложись на максимум!');
      setBusy(false);
    } else {
      onUnlockAchievement('cursed_dice');
      await runBossCounterAttack(
        'boss_bark',
        'Адский Батумский Набег',
        48,
        'Собык дважды увернулся от твоих ударов на 20 и зажал тебя в угол (осталось 1 HP)! «ГАВ-МУУУ! Ну что, никто не придёт на помощь?!»',
        true
      );
      setPhase('defeated_need_help');
      setDiceStatus('Собык слишком быстр и огромен! Срочно зови подмогу!');
      setBusy(false);
    }
  };

  const handleCallForHelp = () => {
    soundEngine.playClick();
    if (HELP_VIDEO_CONFIG.enabled) {
      setPhase('help_video');
    } else {
      setPhase('brother_cutscene');
    }
  };

  const handleCutsceneComplete = async () => {
    soundEngine.setMood('hero');
    setPhase('brother_ready');
    setBrotherAnim('drop_in');
    triggerShake('gold', true);
    soundEngine.playBossHit(true);
    setHeroAnim('idle');
    setHeroHp(100);
    showBanner('⚡ ЕГОР ПРИЗЕМЛЯЕТСЯ НА ПОЛЕ БОЯ! ⚡', 'gold', 2400);
    spawnPopup('hero', 'БРАТ ПРИБЫЛ! ⚡', '#fde047', true);
    setBattleLog(
      'Егор с грохотом приземляется прямо на арену перед тобой! «Ну что, опять без меня не справилась? Смотри, как разбираются с Собыками!»'
    );
    setDiceStatus('Выбери легендарный приём Брата и обрушь NAT 20!');
    await wait(900);
    setBrotherAnim('idle');
  };

  const handleBrotherAttack = async (moveName: string) => {
    if (phase !== 'brother_ready') return;
    setPhase('brother_attacking');
    soundEngine.playDiceClatter();
    setDiceStatus(`Егор поднимает руническую секиру («${moveName}»)… Кубик вспыхивает молниями!`);
    showBanner(`⚡ ${moveName}!`, 'gold', 2200);

    await new Promise<void>((resolve) => {
      d20Ref.current?.rollNat20Hero(resolve);
    });

    setDiceStatus('🔥 НАТУРАЛЬНАЯ ДВАДЦАТКА (NAT 20)!! СОБЫК БЕССИЛЕН!');
    showBanner('🔥 NAT 20!! СОКРУШИТЕЛЬНЫЙ УДАР СЕКИРЫ!! 🔥', 'gold', 2600);

    // Slow-mo windup on battlefield before leaping!
    setBrotherAnim('windup');
    await wait(750);

    // Epic airborne leap across the entire arena!
    setBrotherAnim('mega_leap');
    soundEngine.playBossHit(true);
    triggerVfx('brother_axe', '#fde047', moveName, 1850);
    await wait(420);

    // Triple staggered impact crits!
    triggerShake('gold', true);
    setBossAnim('hurt');
    spawnPopup('boss', '-3333 ⚡', '#fef08a', true);
    await wait(360);

    soundEngine.playBossHit(true);
    triggerShake('gold', true);
    spawnPopup('boss', '-7777 🔥', '#fde047', true);
    await wait(360);

    soundEngine.playBossHit(true);
    triggerShake('gold', true);
    spawnPopup('boss', '-99999 КРИТ!!', '#ffffff', true);
    setBossHp(0);
    setBossAnim('defeated');

    await wait(1150);
    setBrotherAnim('idle');
    setPhase('victory');
    onUnlockAchievement('brother_clutch');
    setBattleLog(
      'Громовой удар рунической секирой разносит исполинского Собыка в пепел! «Скули-мууу… ладно, ухожу обратно в Батуми… С днём рождения!»'
    );
  };

  const d20Glow: 'gold' | 'crimson' | 'hero' =
    phase === 'brother_ready' || phase === 'brother_attacking' || phase === 'victory'
      ? 'hero'
      : bossEnraged
      ? 'crimson'
      : 'gold';

  const brotherOnField =
    phase === 'brother_ready' || phase === 'brother_attacking' || phase === 'victory';

  return (
    <div
      className={`relative mx-auto w-full max-w-5xl px-3 sm:px-4 py-3 pb-16 ${
        shake ? 'animate-shake-heavy' : ''
      }`}
    >
      {/* Fullscreen Impact Flash */}
      <AnimatePresence>
        {screenFlash !== 'none' && (
          <motion.div
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className={`pointer-events-none fixed inset-0 z-50 ${
              screenFlash === 'crimson'
                ? 'bg-[radial-gradient(circle,rgba(244,63,94,0.58),rgba(136,19,55,0.42))]'
                : screenFlash === 'cyan'
                ? 'bg-[radial-gradient(circle,rgba(56,189,248,0.42),rgba(124,77,255,0.22))]'
                : 'bg-[radial-gradient(circle,rgba(255,250,200,0.88),rgba(253,224,71,0.45))]'
            }`}
          />
        )}
      </AnimatePresence>

      {/* Fullscreen Fiery Bykobaka Boss Intro Cutscene */}
      <AnimatePresence>
        {phase === 'boss_intro' && (
          <BossIntroCutscene onEnterBattle={() => setPhase('fight')} />
        )}
      </AnimatePresence>

      {/* Epic Extended Transformation Cutscene */}
      <AnimatePresence>
        {phase === 'brother_cutscene' && (
          <BrotherSummonCutscene onComplete={handleCutsceneComplete} />
        )}
      </AnimatePresence>

      {phase === 'fight' && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBackToMap();
          }}
          className="mb-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#cfc3aa] hover:text-[#f4d284] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Вернуться на карту</span>
        </button>
      )}

      {/* ================================================================= */}
      {/* COLOSSAL 3D-PERSPECTIVE RPG BATTLEFIELD ARENA                     */}
      {/* ================================================================= */}
      <div
        className={`relative overflow-hidden rounded-3xl border transition-all duration-500 ${
          phase === 'victory'
            ? 'border-[#34d399]/60 shadow-[0_0_40px_rgba(52,211,153,0.25)]'
            : bossEnraged && !brotherOnField
            ? 'border-[#f43f5e]/80 shadow-[0_0_55px_rgba(244,63,94,0.42)]'
            : 'border-[#d4a44c]/45 shadow-[0_18px_50px_rgba(0,0,0,0.8)]'
        }`}
      >
        <div
          className="relative min-h-[340px] sm:min-h-[450px] w-full bg-cover bg-center px-3 sm:px-6 pt-3 pb-4 flex flex-col justify-between overflow-hidden"
          style={{ backgroundImage: `url('./art/arena-batumi.jpg')`, perspective: '1200px' }}
        >
          {/* Dynamic Storm Atmosphere Overlay */}
          <div
            className={`pointer-events-none absolute inset-0 transition-colors duration-700 ${
              bossEnraged && !brotherOnField
                ? 'bg-gradient-to-b from-[#2e0712]/72 via-[#140712]/42 to-[#07080e]/92'
                : 'bg-gradient-to-b from-[#080a16]/62 via-[#090b16]/32 to-[#07080e]/90'
            }`}
          />

          {/* Top Arena HUD Bars */}
          <div className="relative z-20 grid grid-cols-2 gap-2.5 sm:gap-8 items-start">
            {/* Hero HP Bar */}
            <div className="rounded-2xl border border-[#d4a44c]/40 bg-[#0b0e1a]/85 p-2.5 sm:p-3 backdrop-blur-md">
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-bold">
                <span className="truncate text-[#fff4d6]">
                  {brotherOnField ? '⚡ Егор + Кристина' : `Кристина · ${hero.name}`}
                </span>
                <span className={heroHp <= 15 ? 'text-[#fb7185] animate-pulse' : 'text-[#6ee7b7]'}>
                  {heroHp}/100 HP
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#151a2e] border border-white/10">
                <motion.div
                  animate={{ width: `${heroHp}%` }}
                  transition={{ duration: 0.55 }}
                  className={`h-full ${
                    heroHp <= 20
                      ? 'bg-gradient-to-r from-[#be123c] to-[#fb7185]'
                      : 'bg-gradient-to-r from-[#059669] to-[#34d399]'
                  }`}
                />
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px] text-[#b9ad97]">
                <span>
                  {hasShield
                    ? '🛡️ Щит активен'
                    : potionIngredients.length > 0
                    ? `Бафф: ${potionIngredients.map((p) => p.emoji).join(' ')}`
                    : 'Ур. 29'}
                </span>
                <span className="font-semibold text-[#f4d284]">
                  {brotherOnField ? 'ФИНАЛ' : `Ход ${turn}/4`}
                </span>
              </div>
            </div>

            {/* Boss HP Bar */}
            <div className="rounded-2xl border border-[#f43f5e]/55 bg-[#180a12]/88 p-2.5 sm:p-3 backdrop-blur-md">
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-bold">
                <span className="truncate text-[#ffe4e6] flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5 text-[#fb7185] shrink-0" />
                  <span>Исполинский Собык</span>
                </span>
                <span className="font-mono text-[#fda4af] shrink-0">
                  {bossHp}/{MAX_BOSS_HP}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#240a12] border border-[#f43f5e]/40">
                <motion.div
                  animate={{ width: `${(bossHp / MAX_BOSS_HP) * 100}%` }}
                  transition={{ duration: 0.6 }}
                  className="h-full bg-gradient-to-r from-[#9f1239] via-[#f43f5e] to-[#fb923c]"
                />
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px]">
                <span className={bossEnraged ? 'text-[#fbbf24] font-bold animate-pulse' : 'text-[#fda4af]/80'}>
                  {bossHp === 0
                    ? '💀 Повержен'
                    : bossEnraged
                    ? '🔥 ЯРОСТЬ: Безумное уклонение!'
                    : 'Ур. 99 · Кошмар Батуми'}
                </span>
              </div>
            </div>
          </div>

          {/* Big Readable Event Banner (so player ALWAYS has time to read 20 -> 1!) */}
          <AnimatePresence>
            {arenaBanner && (
              <motion.div
                key={arenaBanner.text}
                initial={{ opacity: 0, y: -14, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12 }}
                className="pointer-events-none absolute top-22 sm:top-24 inset-x-0 z-40 flex justify-center px-3"
              >
                <div
                  className={`rounded-2xl border-2 px-4 sm:px-6 py-2 font-fantasy text-sm sm:text-lg font-extrabold tracking-wide shadow-2xl backdrop-blur-md text-center ${
                    arenaBanner.tone === 'crimson'
                      ? 'border-[#fb7185] bg-[#3b0a17]/92 text-[#ffe4e6] shadow-[0_0_32px_rgba(244,63,94,0.65)]'
                      : arenaBanner.tone === 'gold'
                      ? 'border-[#fde047] bg-[#362608]/94 text-[#fef08a] shadow-[0_0_34px_rgba(253,224,71,0.65)]'
                      : 'border-[#38bdf8] bg-[#0b1f33]/92 text-[#e0f2fe] shadow-[0_0_28px_rgba(56,189,248,0.5)]'
                  }`}
                >
                  {arenaBanner.text}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ========================================================== */}
          {/* CENTER STAGE: SMALL HERO (LEFT) vs MASSIVE 3D BOSS (RIGHT) */}
          {/* ========================================================== */}
          <div className="relative z-10 my-2 sm:my-3 flex items-end justify-between gap-2 px-1 sm:px-4">
            {/* LEFT SIDE: KRISTINA (+ BROTHER EGOR) */}
            <div className="relative flex items-end gap-1.5 sm:gap-2 pb-1">
              {/* Kristina — intentionally compact so Bykobaka towers over her! */}
              <motion.div
                animate={
                  heroAnim === 'lunge'
                    ? { x: [0, 120, 0], y: [0, -18, 0], scale: [1, 1.15, 1], rotate: [0, 8, 0] }
                    : heroAnim === 'cast'
                    ? { y: [0, -18, 0], scale: [1, 1.12, 1] }
                    : heroAnim === 'hurt'
                    ? { x: [0, -28, 10, -14, 0], filter: ['brightness(1)', 'brightness(2.2) saturate(2)', 'brightness(1)'] }
                    : heroAnim === 'down'
                    ? { y: 14, rotate: -10, filter: 'brightness(0.62) saturate(0.65)' }
                    : { y: [0, -5, 0] }
                }
                transition={
                  heroAnim === 'idle'
                    ? { duration: 2.9, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
                }
                className={`relative z-10 ${brotherOnField ? 'opacity-80 scale-90 -mr-7 sm:-mr-5' : ''}`}
              >
                {hasShield && (
                  <motion.div
                    animate={{ scale: [1, 1.09, 1], opacity: [0.55, 1, 0.55] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="pointer-events-none absolute -inset-2.5 rounded-2xl border-2 border-[#34d399] bg-[#34d399]/15 shadow-[0_0_28px_rgba(52,211,153,0.7)]"
                  />
                )}

                <div className="relative h-32 w-24 sm:h-42 sm:w-32 overflow-hidden rounded-2xl border-2 border-[#f4d284]/85 bg-[#0b0d17] shadow-[0_14px_34px_rgba(0,0,0,0.9)]">
                  <img
                    src={hero.portrait}
                    alt={hero.name}
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent px-1.5 py-1 text-center">
                    <div className="font-fantasy text-[11px] sm:text-xs font-bold text-[#fff4d6]">
                      Кристина
                    </div>
                  </div>
                </div>
                <div className="mx-auto mt-1 h-2.5 w-20 sm:w-28 rounded-full bg-black/80 blur-sm" />
              </motion.div>

              {/* Brother Egor — drops onto battlefield in golden lightning! */}
              <AnimatePresence>
                {brotherOnField && (
                  <motion.div
                    initial={{ y: -260, scale: 1.4, opacity: 0 }}
                    animate={
                      brotherAnim === 'windup'
                        ? { x: -16, y: -14, scale: 1.12, rotate: -10, filter: 'brightness(1.5)', opacity: 1 }
                        : brotherAnim === 'mega_leap'
                        ? {
                            x: [0, 210, 260, 0],
                            y: [0, -85, -18, 0],
                            scale: [1.1, 1.32, 1.38, 1],
                            rotate: [0, 14, -10, 0],
                            opacity: 1,
                          }
                        : { y: [0, -7, 0], scale: 1, opacity: 1 }
                    }
                    transition={
                      brotherAnim === 'mega_leap'
                        ? { duration: 1.25, ease: [0.22, 1, 0.36, 1] }
                        : brotherAnim === 'drop_in'
                        ? { type: 'spring', stiffness: 240, damping: 18 }
                        : brotherAnim === 'windup'
                        ? { duration: 0.65 }
                        : { duration: 2.3, repeat: Infinity, ease: 'easeInOut' }
                    }
                    className="relative z-20"
                  >
                    <div className="pointer-events-none absolute -inset-2.5 rounded-3xl bg-[#fde047]/28 blur-md animate-pulse" />
                    <div className="relative h-40 w-28 sm:h-52 sm:w-38 overflow-hidden rounded-2xl border-2 border-[#fde047] bg-black shadow-[0_0_45px_rgba(253,224,71,0.68)]">
                      <img
                        src="./art/hero-egor.jpg"
                        alt="Егор Повелитель Секиры"
                        className="h-full w-full object-cover object-top"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent px-2 py-1 text-center">
                        <div className="font-fantasy text-xs sm:text-sm font-bold text-[#fef08a]">
                          ⚡ Егор (999)
                        </div>
                      </div>
                    </div>
                    <div className="mx-auto mt-1 h-3 w-26 sm:w-34 rounded-full bg-[#fde047]/40 blur-sm" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Hero Damage/Heal Popups */}
              <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-1">
                <AnimatePresence>
                  {popups
                    .filter((p) => p.side === 'hero')
                    .map((p) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, y: 16, scale: 0.6 }}
                        animate={{ opacity: 1, y: -28, scale: p.big ? 1.22 : 1 }}
                        exit={{ opacity: 0, y: -52 }}
                        transition={{ duration: 1.2 }}
                        style={{ color: p.color }}
                        className="whitespace-nowrap font-fantasy text-lg sm:text-2xl font-extrabold drop-shadow-[0_3px_10px_rgba(0,0,0,0.98)]"
                      >
                        {p.text}
                      </motion.div>
                    ))}
                </AnimatePresence>
              </div>
            </div>

            {/* RIGHT SIDE: COLOSSAL, TOWERING 3D-PERSPECTIVE BYKOBAKA!! */}
            <div className="relative" style={{ transformStyle: 'preserve-3d' }}>
              <motion.div
                animate={
                  bossAnim === 'lunge'
                    ? {
                        x: [0, -130, 0],
                        y: [0, -22, 0],
                        scale: [1, 1.18, 1],
                        rotateY: [-10, -24, -10],
                        rotateZ: [0, -5, 0],
                      }
                    : bossAnim === 'hurt'
                    ? {
                        x: [0, 36, -12, 20, 0],
                        rotateY: [-10, 12, -10],
                        filter: ['brightness(1)', 'brightness(2.4)', 'brightness(1)'],
                      }
                    : bossAnim === 'dodge'
                    ? {
                        x: [0, 88, 96, 0],
                        y: [0, -78, -64, 0],
                        scale: [1, 0.92, 0.94, 1],
                        rotateY: [-10, 34, 28, -10],
                        rotateZ: [0, 12, 8, 0],
                        opacity: [1, 0.42, 0.55, 1],
                      }
                    : bossAnim === 'enrage'
                    ? {
                        scale: [1, 1.16, 1.07],
                        rotateY: [-10, -2, -12],
                        filter: ['brightness(1)', 'brightness(1.7) saturate(1.9)', 'brightness(1.12)'],
                      }
                    : bossAnim === 'defeated'
                    ? {
                        x: 60,
                        y: 26,
                        rotateZ: 18,
                        rotateY: 32,
                        scale: 0.84,
                        opacity: 0.32,
                        filter: 'grayscale(1) brightness(0.4)',
                      }
                    : {
                        y: [0, -8, 0],
                        rotateY: [-12, -5, -12],
                        rotateX: [2, -2, 2],
                        scale: bossEnraged ? [1.04, 1.09, 1.04] : [1, 1.03, 1],
                      }
                }
                transition={
                  bossAnim === 'idle'
                    ? { duration: bossEnraged ? 1.8 : 2.9, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.78, ease: [0.22, 1, 0.36, 1] }
                }
                className="relative"
              >
                {/* Towering Fiery Magma Aura Behind Colossal Bykobaka */}
                {bossHp > 0 && (
                  <motion.div
                    animate={{
                      opacity: bossEnraged ? [0.65, 1, 0.65] : [0.35, 0.65, 0.35],
                      scale: [0.98, 1.08, 0.98],
                    }}
                    transition={{ duration: bossEnraged ? 1.1 : 2.4, repeat: Infinity }}
                    className="pointer-events-none absolute -inset-5 rounded-[36px] bg-[radial-gradient(circle,rgba(244,63,94,0.68)_0%,rgba(251,146,60,0.3)_45%,transparent_72%)] blur-xl"
                  />
                )}

                {/* GIANT 3D-Shaded Boss Container (2.3x larger than Kristina!) */}
                <div
                  className={`relative h-52 w-56 sm:h-76 sm:w-[375px] overflow-hidden rounded-3xl border-2 bg-black shadow-[-18px_24px_55px_rgba(0,0,0,0.95)] ${
                    bossEnraged ? 'border-[#f43f5e]' : 'border-[#fb923c]/75'
                  }`}
                >
                  <img
                    src="./art/boss-bykobaka.jpg"
                    alt="Исполинский Собык из Батуми"
                    className="h-full w-full object-cover scale-105"
                  />
                  {/* Volumetric 3D edge lighting & depth vignette */}
                  <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_45px_rgba(0,0,0,0.85)]" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/55 via-transparent to-[#fb923c]/15" />

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent px-3 py-2 text-center">
                    <div className="font-fantasy text-sm sm:text-xl font-extrabold tracking-wide text-[#ffe4e6] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                      СОБЫК ИЗ БАТУМИ
                    </div>
                  </div>
                </div>

                {phase === 'victory' && (
                  <motion.div
                    initial={{ scale: 2.6, opacity: 0, rotate: -18 }}
                    animate={{ scale: 1, opacity: 1, rotate: -10 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="rounded-2xl border-2 border-[#fde047] bg-black/88 px-6 py-2.5 font-fantasy text-2xl sm:text-3xl font-extrabold text-[#fef08a] shadow-2xl">
                      ПОВЕРЖЕН!
                    </div>
                  </motion.div>
                )}

                {/* Cracked fiery ground shadow under massive paws */}
                <div className="mx-auto mt-1 h-4 w-48 sm:w-80 rounded-full bg-[radial-gradient(ellipse,rgba(244,63,94,0.45),rgba(0,0,0,0.92)_65%)] blur-sm" />
              </motion.div>

              {/* Floating Boss Damage Popups */}
              <div className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-1">
                <AnimatePresence>
                  {popups
                    .filter((p) => p.side === 'boss')
                    .map((p) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, y: 18, scale: 0.5 }}
                        animate={{ opacity: 1, y: -38, scale: p.big ? 1.35 : 1 }}
                        exit={{ opacity: 0, y: -64 }}
                        transition={{ duration: 1.25 }}
                        style={{ color: p.color }}
                        className="whitespace-nowrap font-fantasy text-2xl sm:text-4xl font-extrabold drop-shadow-[0_4px_14px_rgba(0,0,0,0.98)]"
                      >
                        {p.text}
                      </motion.div>
                    ))}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* HIGH-DETAIL BESPOKE CANVAS SPELL VFX OVERLAY! */}
          <BattleVfxCanvas vfx={activeVfx} />

          {/* Bottom Battle Announcer Strip */}
          <div className="relative z-20 rounded-2xl border border-[#d4a44c]/35 bg-[#080a13]/90 px-4 py-3 text-center text-xs sm:text-sm leading-relaxed text-[#f5ebd6] backdrop-blur-md">
            {battleLog}
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* BOTTOM COMMAND DECK: 3D D20 + 4 CLASS ABILITIES / CALL BROTHER!   */}
      {/* ================================================================= */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 3D D20 Stage */}
        <div className="fantasy-card fantasy-card-glow flex flex-col items-center justify-center rounded-3xl p-3.5 lg:col-span-4">
          <div className="text-[10px] font-bold tracking-[0.22em] text-[#f4d284] uppercase">
            3D-Кубик Судьбы (D20)
          </div>
          <D20Scene ref={d20Ref} size={190} glowMode={d20Glow} />
          <p className="mt-1 min-h-[2.6rem] text-center text-xs sm:text-[13px] font-semibold leading-snug text-[#fde68a]">
            {diceStatus}
          </p>
        </div>

        {/* Tactical Command Panel */}
        <div className="fantasy-card rounded-3xl p-4 sm:p-5 lg:col-span-8 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {phase === 'fight' && (
              <motion.div
                key="abilities-deck"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold tracking-[0.18em] text-[#f4d284] uppercase">
                    <Swords className="h-4 w-4" />
                    <span>Приёмы класса «{hero.name}»</span>
                  </div>
                  <span className="text-[11px] text-[#a99d88]">
                    {turn <= 2 ? 'Каждый приём — своя анимация!' : 'Собык в ярости!'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {hero.abilities.map((ab) => (
                    <motion.button
                      key={ab.id}
                      type="button"
                      disabled={busy}
                      whileHover={!busy ? { scale: 1.02 } : undefined}
                      whileTap={!busy ? { scale: 0.97 } : undefined}
                      onClick={() => handleUseAbility(ab)}
                      className="btn-obsidian flex items-center gap-3 rounded-2xl px-3.5 py-3 text-left disabled:opacity-45 cursor-pointer"
                    >
                      <span
                        style={{ borderColor: `${ab.color}66` }}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-black/45 text-2xl"
                      >
                        {ab.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-fantasy text-base font-bold text-[#fff4d6] leading-tight">
                          {ab.name}
                        </div>
                        <div className="text-[11px] text-[#b3a792] leading-snug mt-0.5">
                          {ab.desc}
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {phase === 'defeated_need_help' && (
              <motion.div
                key="need-help-panel"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl border-2 border-[#f4d284] bg-gradient-to-br from-[#35230a] via-[#201420] to-[#2e1019] p-5 text-center shadow-[0_0_36px_rgba(244,210,132,0.4)]"
              >
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#4a1220] px-3 py-1 text-xs font-bold text-[#fda4af] mb-2">
                  <Skull className="h-3.5 w-3.5" />
                  <span>Осталось 1 HP · Собык увернулся даже от 20!</span>
                </div>
                <h3 className="font-fantasy text-2xl font-bold text-[#fff5dc]">
                  Одной этого гиганта не победить!
                </h3>
                <p className="mt-1 text-sm text-[#e5d9c3]">
                  Но у тебя есть легендарный козырь из семейного архива…
                </p>
                <motion.button
                  animate={{ scale: [1, 1.04, 1] }}
                  transition={{ duration: 1.3, repeat: Infinity }}
                  type="button"
                  onClick={handleCallForHelp}
                  className="btn-gold mt-4 w-full rounded-2xl py-4 text-base sm:text-lg font-extrabold tracking-wide cursor-pointer"
                >
                  🆘 ПОЗВАТЬ НА ПОМОЩЬ!
                </motion.button>
              </motion.div>
            )}

            {(phase === 'brother_ready' || phase === 'brother_attacking') && (
              <motion.div
                key="brother-deck"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.18em] text-[#fde047] uppercase">
                      <Zap className="h-4 w-4 fill-current" />
                      <span>Ход Легендарного Брата · Егор на арене!</span>
                    </div>
                    <p className="text-xs text-[#e5d9c3] mt-0.5">
                      Сила 999 · Пафос 999 · Скромность 0 · Урон секирой ∞
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => soundEngine.playEgorVoice()}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#fde047]/45 bg-[#241c0d] px-3 py-1.5 text-xs text-[#fef08a] hover:bg-[#332711] cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Голос брата</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    disabled={phase === 'brother_attacking'}
                    type="button"
                    onClick={() => handleBrotherAttack('Секира Справедливости')}
                    className="btn-gold rounded-2xl px-4 py-4 text-sm sm:text-base font-extrabold cursor-pointer disabled:opacity-50"
                  >
                    🪓 Секира Справедливости
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    disabled={phase === 'brother_attacking'}
                    type="button"
                    onClick={() => handleBrotherAttack('Братская Защита')}
                    className="btn-gold rounded-2xl px-4 py-4 text-sm sm:text-base font-extrabold cursor-pointer disabled:opacity-50"
                  >
                    ⚡ Братская Защита (NAT 20!)
                  </motion.button>
                </div>
              </motion.div>
            )}

            {phase === 'victory' && (
              <motion.div
                key="victory-deck"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-[#34d399]/60 bg-[#0d271e]/90 p-5 text-center"
              >
                <div className="font-fantasy text-2xl font-bold text-[#a7f3d0]">
                  ПОБЕДА! Исполинский Собык повержен!
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[#d1fae5]">
                  Все 6 рунических печатей ключа собраны — пора открыть Золотую Сокровищницу!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onComplete();
                  }}
                  className="btn-gold mt-4 inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl px-8 py-3.5 text-base cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Открыть врата Сокровищницы →</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
