import { ACHIEVEMENTS, HeroClass, PotionIngredient } from '../data/questData';

export async function downloadCharacterSheet(
  hero: HeroClass,
  unlockedIds: string[],
  potionIngredients: PotionIngredient[]
): Promise<void> {
  const width = 900;
  const height = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep obsidian background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#0a0c16');
  bg.addColorStop(0.5, '#131628');
  bg.addColorStop(1, '#090a12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle golden glow behind portrait
  const rad = ctx.createRadialGradient(width / 2, 340, 40, width / 2, 340, 380);
  rad.addColorStop(0, 'rgba(212, 164, 76, 0.25)');
  rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, width, height);

  // Ornate double gold frame
  ctx.strokeStyle = '#d4a44c';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, width - 56, height - 56);
  ctx.strokeStyle = 'rgba(244, 210, 132, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(40, 40, width - 80, height - 80);

  // Header
  ctx.fillStyle = '#f4d284';
  ctx.textAlign = 'center';
  ctx.font = '600 20px Georgia, serif';
  ctx.fillText('✦  ЛИСТ ПЕРСОНАЖА • DUNGEONS & DRAGONS  ✦', width / 2, 86);

  ctx.fillStyle = '#fff5dc';
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText('КРИСТИНА', width / 2, 148);

  ctx.fillStyle = '#d4a44c';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText(`${hero.name} — Уровень 29 (на вид 17)`, width / 2, 186);

  // Load portrait image
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = hero.portrait;
    });
    const px = width / 2 - 175;
    const py = 215;
    const pw = 350;
    const ph = 445;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 20);
    ctx.clip();
    // Cover-crop
    const scale = Math.max(pw / img.width, ph / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
    ctx.restore();

    ctx.strokeStyle = '#e5b85c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 20);
    ctx.stroke();
  } catch {
    // Continue gracefully if portrait fails
  }

  // Stats grid
  const statsY = 695;
  const cardW = 185;
  const gap = 18;
  const startX = (width - (cardW * 4 + gap * 3)) / 2;

  hero.stats.forEach((st, i) => {
    const x = startX + i * (cardW + gap);
    ctx.fillStyle = 'rgba(20, 24, 42, 0.92)';
    ctx.strokeStyle = 'rgba(212, 164, 76, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, statsY, cardW, 108, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f4d284';
    ctx.font = '700 38px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.value, x + cardW / 2, statsY + 54);

    ctx.fillStyle = '#cfc3aa';
    ctx.font = '500 15px sans-serif';
    ctx.fillText(st.label, x + cardW / 2, statsY + 86);
  });

  // Potion buff
  ctx.textAlign = 'left';
  const buffY = 845;
  ctx.fillStyle = '#f4d284';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('ФИРМЕННОЕ ЗЕЛЬЕ НАСТРОЕНИЯ', 72, buffY);

  const potionLine =
    potionIngredients.length > 0
      ? potionIngredients.map((p) => `${p.emoji} ${p.name}`).join('  +  ')
      : '🍵 Матча  +  🕯️ Свеча  +  ✈️ Штамп страны';
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '500 19px sans-serif';
  ctx.fillText(potionLine, 72, buffY + 34);

  // Achievements section
  const achY = 930;
  ctx.fillStyle = '#f4d284';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText(`ОТКРЫТЫЕ ДОСТИЖЕНИЯ (${unlockedIds.length})`, 72, achY);

  const shown = unlockedIds.slice(0, 8);
  shown.forEach((id, idx) => {
    const def = ACHIEVEMENTS[id];
    if (!def) return;
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 72 + col * 388;
    const by = achY + 22 + row * 56;

    ctx.fillStyle = 'rgba(25, 28, 48, 0.88)';
    ctx.strokeStyle = 'rgba(212, 164, 76, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, 370, 46, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff3d4';
    ctx.font = '600 16px sans-serif';
    ctx.fillText(`${def.icon}  ${def.title}`, bx + 14, by + 28);
  });

  // Footer emblem
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(244, 210, 132, 0.75)';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('«Мандаринный Дракон» • День рождения Кристины • 2026', width / 2, height - 62);

  const link = document.createElement('a');
  link.download = 'kristina-dnd-character-sheet.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}
