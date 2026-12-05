import React, { useEffect, useRef } from 'react';
import { AbilityVfx } from '../data/questData';

export type BattleVfxKind =
  | AbilityVfx
  | 'boss_claw'
  | 'boss_bark'
  | 'boss_curse'
  | 'brother_axe';

export interface ActiveBattleVfx {
  id: number;
  kind: BattleVfxKind;
  color: string;
  label: string;
  durationMs: number;
}

interface Props {
  vfx: ActiveBattleVfx | null;
}

function drawLightning(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  displace: number
) {
  if (displace < 6) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    return;
  }
  const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
  const my = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
  drawLightning(ctx, x1, y1, mx, my, displace / 2);
  drawLightning(ctx, mx, my, x2, y2, displace / 2);
}

function drawRosePetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  tilt: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(1, Math.max(0.28, Math.abs(Math.cos(tilt))));
  ctx.globalAlpha = alpha;

  const grad = ctx.createRadialGradient(-size * 0.2, -size * 0.2, 1, 0, 0, size);
  grad.addColorStop(0, '#ffe4e6');
  grad.addColorStop(0.35, color);
  grad.addColorStop(1, '#881337');

  ctx.fillStyle = grad;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.95, -size * 0.65, size * 0.85, size * 0.75, 0, size);
  ctx.bezierCurveTo(-size * 0.85, size * 0.75, -size * 0.95, -size * 0.65, 0, -size);
  ctx.fill();
  ctx.restore();
}

function drawCompassStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.shadowColor = '#fde047';
  ctx.shadowBlur = 22;

  // Outer brass ring
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
  ctx.stroke();

  // 8-point compass rose star
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const rad = i % 2 === 0 ? (i % 4 === 0 ? r * 1.25 : r * 0.9) : r * 0.32;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const BattleVfxCanvas: React.FC<Props> = ({ vfx }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !vfx) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = parent ? parent.clientWidth : 800;
    const h = parent ? parent.clientHeight : 380;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const heroX = w * 0.2;
    const heroY = h * 0.56;
    const bossX = w * 0.74;
    const bossY = h * 0.5;

    // Pre-seed deterministic-feel particles for this cast
    const petals = Array.from({ length: 64 }, (_, i) => ({
      delay: (i / 64) * 0.42,
      spreadY: (Math.random() - 0.5) * h * 0.42,
      freq: 3 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2,
      size: 7 + Math.random() * 9,
      spin: (Math.random() - 0.5) * 9,
      color: i % 3 === 0 ? '#fb7185' : i % 5 === 0 ? '#fda4af' : '#e11d48',
    }));

    const notes = ['♪', '♫', '♬', '♩'];
    const musicParticles = Array.from({ length: 24 }, (_, i) => ({
      sym: notes[i % notes.length],
      delay: (i / 24) * 0.4,
      offsetY: (Math.random() - 0.5) * h * 0.48,
      size: 18 + Math.random() * 18,
      hue: i % 2 === 0 ? '#f43f5e' : '#fde047',
    }));

    const sparks = Array.from({ length: 130 }, () => {
      const ang = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 290;
      return {
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 1.8 + Math.random() * 3.8,
        hue: 35 + Math.random() * 25,
      };
    });

    const meteors = Array.from({ length: 14 }, (_, i) => ({
      delay: (i / 14) * 0.48,
      startX: bossX - 180 + (Math.random() - 0.5) * 260,
      endX: bossX + (Math.random() - 0.5) * 180,
      endY: bossY + (Math.random() - 0.5) * 140,
      size: 5 + Math.random() * 6,
    }));

    const startTime = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / vfx.durationMs);
      ctx.clearRect(0, 0, w, h);

      if (vfx.kind === 'rose_petals') {
        // Swirling crimson rose-petal vortex from Kristina -> Bykobaka + blooming impact storm!
        petals.forEach((pt) => {
          const lp = Math.max(0, Math.min(1, (p - pt.delay) / 0.58));
          if (lp <= 0 || lp >= 1) return;
          const ease = 1 - Math.pow(1 - lp, 2);
          const x = heroX + (bossX - heroX) * ease + Math.cos(lp * 10 + pt.phase) * 26;
          const y =
            heroY +
            (bossY - heroY) * ease +
            Math.sin(lp * pt.freq * Math.PI + pt.phase) * (34 + Math.abs(pt.spreadY) * (lp > 0.65 ? 1.4 : 0.7));
          const alpha = lp < 0.15 ? lp / 0.15 : lp > 0.8 ? (1 - lp) / 0.2 : 1;
          drawRosePetal(ctx, x, y, pt.size, lp * pt.spin, lp * 8 + pt.phase, pt.color, alpha);
        });

        // Glowing crimson floral vortex ring at Boss on impact
        if (p > 0.35) {
          const ip = Math.min(1, (p - 0.35) / 0.55);
          ctx.save();
          ctx.strokeStyle = `rgba(251, 113, 133, ${1 - ip})`;
          ctx.lineWidth = 4;
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.arc(bossX, bossY, 24 + ip * 125, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (vfx.kind === 'turquoise_beam') {
        // Charging crystal diamond sigil -> Blazing concentrated turquoise energy beam!
        const chargeP = Math.min(1, p / 0.28);
        const fireP = Math.max(0, (p - 0.24) / 0.76);

        // Diamond sigil at hero
        ctx.save();
        ctx.translate(heroX + 30, heroY);
        ctx.rotate(p * 5);
        ctx.strokeStyle = '#5eead4';
        ctx.shadowColor = '#2dd4bf';
        ctx.shadowBlur = 24;
        ctx.lineWidth = 3;
        const sr = 20 + chargeP * 22;
        ctx.strokeRect(-sr / 2, -sr / 2, sr, sr);
        ctx.restore();

        if (fireP > 0) {
          const fade = fireP < 0.7 ? 1 : (1 - fireP) / 0.3;
          const beamEndX = heroX + 35 + (bossX - heroX - 35) * Math.min(1, fireP * 3.5);
          const beamW = (18 + Math.sin(p * 45) * 6) * fade;

          ctx.save();
          ctx.globalAlpha = fade;
          ctx.shadowColor = '#2dd4bf';
          ctx.shadowBlur = 32;
          ctx.strokeStyle = '#14b8a6';
          ctx.lineWidth = beamW * 2.1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(heroX + 35, heroY);
          ctx.lineTo(beamEndX, bossY);
          ctx.stroke();

          ctx.strokeStyle = '#ccfbf1';
          ctx.lineWidth = beamW * 0.75;
          ctx.beginPath();
          ctx.moveTo(heroX + 35, heroY);
          ctx.lineTo(beamEndX, bossY);
          ctx.stroke();

          // Orbiting crystal motes along beam
          for (let i = 0; i < 16; i++) {
            const t = ((i / 16) + p * 2.5) % 1;
            const bx = heroX + 35 + (beamEndX - heroX - 35) * t;
            const by = heroY + (bossY - heroY) * t + Math.sin(t * 14 + p * 20) * 18;
            ctx.fillStyle = '#99f6e4';
            ctx.beginPath();
            ctx.arc(bx, by, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }

          // Impact blast on boss
          if (fireP > 0.2) {
            const imp = Math.min(1, (fireP - 0.2) / 0.7);
            ctx.strokeStyle = `rgba(94, 234, 212, ${1 - imp})`;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(bossX, bossY, 20 + imp * 130, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }
      } else if (vfx.kind === 'seal_china') {
        // Colossal Eastern Golden-Crimson Rune Seal forming & slamming down onto Bykobaka!
        const grow = Math.min(1, p / 0.45);
        const fade = p > 0.75 ? (1 - p) / 0.25 : 1;
        const r = 35 + grow * 95;

        ctx.save();
        ctx.translate(bossX, bossY);
        ctx.globalAlpha = fade;
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 30;

        // Rotating ornate rings
        ctx.save();
        ctx.rotate(p * 3.2);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([12, 8]);
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Glowing central Chinese Dragon/Power glyph (龍)
        ctx.fillStyle = '#fef08a';
        ctx.font = `700 ${Math.round(r * 0.9)}px Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('龍', 0, 4);

        // Fiery shockwave slam
        if (p > 0.4) {
          const sp = (p - 0.4) / 0.6;
          ctx.strokeStyle = `rgba(251, 191, 36, ${1 - sp})`;
          ctx.lineWidth = 6 * (1 - sp);
          ctx.beginPath();
          ctx.arc(0, 0, r + sp * 120, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (vfx.kind === 'wind_vortex') {
        // Layered azure silk tornado ribbons & razor wind crescents sweeping across the battlefield!
        const fade = p > 0.8 ? (1 - p) / 0.2 : 1;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 22;

        for (let r = 0; r < 6; r++) {
          ctx.beginPath();
          const startX = heroX + (bossX - heroX) * Math.max(0, p * 1.3 - r * 0.08);
          for (let s = 0; s <= 28; s++) {
            const frac = s / 28;
            const x = heroX + (Math.min(bossX + 70, startX + 120) - heroX) * frac;
            const amp = 14 + frac * 55;
            const y = heroY + (bossY - heroY) * frac + Math.sin(frac * 12 - p * 18 + r * 1.1) * amp;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = r % 2 === 0 ? '#38bdf8' : '#e0f2fe';
          ctx.lineWidth = r % 2 === 0 ? 4 : 2;
          ctx.stroke();
        }
        ctx.restore();
      } else if (vfx.kind === 'mountain_lightning') {
        // Dramatic sky-to-boss forked azure-white mountain lightning strikes!
        const fade = p > 0.78 ? (1 - p) / 0.22 : 1;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.shadowColor = '#60a5fa';
        ctx.shadowBlur = 28;

        for (let b = 0; b < 4; b++) {
          const bx = bossX + (b - 1.5) * 42;
          ctx.strokeStyle = '#93c5fd';
          ctx.lineWidth = 5;
          drawLightning(ctx, bx + (Math.random() - 0.5) * 60, 0, bx, bossY + 55, 58);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.2;
          drawLightning(ctx, bx, 0, bx, bossY + 55, 36);
        }

        // Ground electric shockwave ring
        ctx.strokeStyle = `rgba(147, 197, 253, ${1 - p})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(bossX, bossY + 65, 25 + p * 150, 10 + p * 42, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (vfx.kind === 'boombox_bass') {
        // Expanding neon-crimson sonic equalizer rings + flying glowing musical notes!
        for (let i = 0; i < 4; i++) {
          const lp = Math.max(0, Math.min(1, (p - i * 0.12) / 0.65));
          if (lp <= 0 || lp >= 1) continue;
          const cx = heroX + (bossX - heroX) * lp;
          const cy = heroY + (bossY - heroY) * lp;
          ctx.save();
          ctx.strokeStyle = i % 2 === 0 ? '#f43f5e' : '#fde047';
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 22;
          ctx.globalAlpha = 1 - lp;
          ctx.lineWidth = 6 * (1 - lp * 0.5);
          ctx.beginPath();
          ctx.ellipse(cx, cy, 18 + lp * 48, 38 + lp * 96, 0, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
          ctx.restore();
        }

        musicParticles.forEach((m) => {
          const lp = Math.max(0, Math.min(1, (p - m.delay) / 0.58));
          if (lp <= 0 || lp >= 1) return;
          const x = heroX + (bossX - heroX) * lp;
          const y = heroY + (bossY - heroY) * lp + Math.sin(lp * 9 + m.size) * 32 + m.offsetY * lp;
          ctx.save();
          ctx.globalAlpha = lp < 0.2 ? lp / 0.2 : 1 - lp;
          ctx.fillStyle = m.hue;
          ctx.shadowColor = m.hue;
          ctx.shadowBlur = 14;
          ctx.font = `700 ${Math.round(m.size)}px Georgia, serif`;
          ctx.fillText(m.sym, x, y);
          ctx.restore();
        });
      } else if (vfx.kind === 'shadow_slash') {
        // Twin razor-sharp golden-violet crescent blade slashes carving an X across Bykobaka!
        const drawCrescent = (prog: number, flip: boolean) => {
          if (prog <= 0 || prog >= 1) return;
          ctx.save();
          ctx.translate(bossX, bossY);
          ctx.rotate(flip ? -0.75 : 0.75);
          ctx.globalAlpha = prog < 0.25 ? prog / 0.25 : 1 - prog;
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 26;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 11 * (1 - prog * 0.5);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, 105, -1.2, -1.2 + Math.min(1, prog * 2.4) * 2.4);
          ctx.stroke();
          ctx.restore();
        };
        drawCrescent(Math.min(1, p / 0.58), false);
        drawCrescent(Math.max(0, (p - 0.22) / 0.65), true);
      } else if (vfx.kind === 'compass_boomerang') {
        // Spinning golden 8-point compass star flying in a curved boomerang arc -> hits boss -> returns!
        const arcP = Math.sin(p * Math.PI); // 0 -> 1 (at boss) -> 0 (back to hero)
        const x = heroX + (bossX - heroX) * arcP;
        const y = heroY + (bossY - heroY) * arcP - Math.sin(p * Math.PI * 2) * 55;
        const alpha = p > 0.9 ? (1 - p) / 0.1 : 1;

        // Golden trail
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(x, y, 36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        drawCompassStar(ctx, x, y, 34, p * 22, alpha);

        // Spark burst right at apex on Boss
        if (p > 0.42 && p < 0.78) {
          const bp = (p - 0.42) / 0.36;
          ctx.save();
          ctx.strokeStyle = `rgba(253, 224, 71, ${1 - bp})`;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(bossX, bossY, 20 + bp * 110, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (vfx.kind === 'potion_shield') {
        // Shimmering emerald-gold protective dome + rising healing motes around Kristina + rebound pulse!
        const fade = p > 0.8 ? (1 - p) / 0.2 : 1;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = 28;
        ctx.strokeStyle = '#6ee7b7';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(heroX, heroY, 72 + Math.sin(p * 12) * 6, 0, Math.PI * 2);
        ctx.stroke();

        // Rising emerald healing motes
        for (let i = 0; i < 20; i++) {
          const mx = heroX + Math.sin(i * 2.1 + p * 6) * 65;
          const my = heroY + 65 - ((p * 1.4 + i * 0.08) % 1) * 140;
          ctx.fillStyle = i % 2 === 0 ? '#6ee7b7' : '#fde047';
          ctx.beginPath();
          ctx.arc(mx, my, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Rebound emerald wave hitting boss
        if (p > 0.35) {
          const rp = (p - 0.35) / 0.65;
          const rx = heroX + (bossX - heroX) * rp;
          ctx.strokeStyle = `rgba(52, 211, 153, ${1 - rp})`;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(rx, heroY + (bossY - heroY) * rp, 25 + rp * 55, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (vfx.kind === 'ultimate_storm') {
        // Multi-wave glowing arcane meteors & starbursts crashing down onto Bykobaka!
        meteors.forEach((m) => {
          const lp = Math.max(0, Math.min(1, (p - m.delay) / 0.45));
          if (lp <= 0 || lp >= 1) return;
          const curX = m.startX + (m.endX - m.startX) * lp;
          const curY = -20 + (m.endY + 20) * lp;
          ctx.save();
          ctx.shadowColor = vfx.color;
          ctx.shadowBlur = 22;
          ctx.strokeStyle = vfx.color;
          ctx.lineWidth = m.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(curX - 36, curY - 48);
          ctx.lineTo(curX, curY);
          ctx.stroke();

          if (lp > 0.7) {
            const ep = (lp - 0.7) / 0.3;
            ctx.strokeStyle = `rgba(255, 255, 255, ${1 - ep})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(m.endX, m.endY, 10 + ep * 55, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        });
      } else if (vfx.kind === 'boss_claw') {
        // 4 massive glowing molten-crimson hellhound claw gashes across Kristina!
        const drawP = Math.min(1, p / 0.45);
        const fade = p > 0.65 ? (1 - p) / 0.35 : 1;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 24;
        ctx.lineCap = 'round';

        for (let c = 0; c < 4; c++) {
          const sx = heroX - 65 + c * 32;
          const sy = heroY - 75 + c * 8;
          const ex = sx + 85 * drawP;
          const ey = sy + 145 * drawP;
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(sx + 55 * drawP, sy + 65 * drawP, ex, ey);
          ctx.stroke();
          ctx.strokeStyle = '#fff1f2';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
        ctx.restore();
      } else if (vfx.kind === 'boss_bark') {
        // Fiery roaring magma rings & embers blasting right -> left from Bykobaka's jaws!
        for (let i = 0; i < 4; i++) {
          const lp = Math.max(0, Math.min(1, (p - i * 0.1) / 0.65));
          if (lp <= 0 || lp >= 1) continue;
          const rx = bossX - (bossX - heroX) * lp;
          const ry = bossY + (heroY - bossY) * lp;
          ctx.save();
          ctx.strokeStyle = i % 2 === 0 ? '#fb923c' : '#f43f5e';
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 28;
          ctx.globalAlpha = 1 - lp;
          ctx.lineWidth = 8 * (1 - lp * 0.5);
          ctx.beginPath();
          ctx.arc(rx, ry, 28 + lp * 110, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (vfx.kind === 'boss_curse') {
        // Dark-crimson cursed chains erupting from Bykobaka!
        const fade = p > 0.7 ? (1 - p) / 0.3 : 1;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.shadowColor = '#e11d48';
        ctx.shadowBlur = 24;
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 4;
        for (let i = 0; i < 5; i++) {
          drawLightning(
            ctx,
            bossX - 20,
            bossY,
            w * 0.5 + (i - 2) * 70,
            h,
            45
          );
        }
        ctx.restore();
      } else if (vfx.kind === 'brother_axe') {
        // COLOSSAL GOLDEN LIGHTNING GREATAXE CLEAVE + 130 EXPLODING EMBERS!
        const fade = p > 0.82 ? (1 - p) / 0.18 : 1;
        ctx.save();
        ctx.globalAlpha = fade;

        // Sky-to-boss thunderbolts
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 32;
        if (p < 0.75) {
          for (let b = 0; b < 3; b++) {
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 5;
            drawLightning(ctx, bossX + (b - 1) * 55, 0, bossX, bossY, 65);
          }
        }

        // Triple colossal golden axe slash beams
        const slashes = [
          { x1: bossX - 160, y1: bossY - 120, x2: bossX + 160, y2: bossY + 120, delay: 0.06 },
          { x1: bossX + 160, y1: bossY - 125, x2: bossX - 155, y2: bossY + 125, delay: 0.22 },
          { x1: bossX, y1: 10, x2: bossX, y2: h - 10, delay: 0.36 },
        ];
        slashes.forEach((sl) => {
          const sp = Math.max(0, Math.min(1, (p - sl.delay) / 0.45));
          if (sp <= 0) return;
          const a = sp < 0.35 ? 1 : 1 - (sp - 0.35) / 0.65;
          ctx.save();
          ctx.globalAlpha = a;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 18 * a;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sl.x1, sl.y1);
          ctx.lineTo(sl.x1 + (sl.x2 - sl.x1) * Math.min(1, sp * 2.6), sl.y1 + (sl.y2 - sl.y1) * Math.min(1, sp * 2.6));
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 6 * a;
          ctx.stroke();
          ctx.restore();
        });

        // 130 exploding golden sparks from boss center
        if (p > 0.16) {
          const ep = (p - 0.16) / 0.84;
          sparks.forEach((sp) => {
            const sx = bossX + sp.vx * ep * 1.1;
            const sy = bossY + sp.vy * ep * 1.1 + 140 * ep * ep;
            ctx.fillStyle = `hsla(${sp.hue}, 100%, 72%, ${Math.max(0, 1 - ep)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, sp.size * (1 - ep * 0.4), 0, Math.PI * 2);
            ctx.fill();
          });

          // Giant expanding golden shockwave rings
          [0, 0.14].forEach((off) => {
            const rp = Math.max(0, Math.min(1, (ep - off) / 0.75));
            if (rp <= 0 || rp >= 1) return;
            ctx.strokeStyle = `rgba(253, 224, 71, ${1 - rp})`;
            ctx.lineWidth = 8 * (1 - rp);
            ctx.beginPath();
            ctx.arc(bossX, bossY, 30 + rp * 260, 0, Math.PI * 2);
            ctx.stroke();
          });
        }
        ctx.restore();
      }

      if (p < 1) {
        rafId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [vfx]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-30 h-full w-full"
    />
  );
};
