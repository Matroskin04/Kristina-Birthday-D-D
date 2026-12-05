function normalizeRu(text: string): string {
  return text
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

/**
 * Checks if user input is close enough to any accepted Russian answer/phrase.
 */
export function isFuzzyMatch(input: string, acceptedList: string[]): boolean {
  const normIn = normalizeRu(input);
  if (!normIn || normIn.length < 2) return false;

  const inWords = normIn.split(' ').filter((w) => w.length >= 2);

  for (const rawTarget of acceptedList) {
    const target = normalizeRu(rawTarget);
    if (!target) continue;

    // Exact or substring match
    if (normIn === target || normIn.includes(target) || target.includes(normIn)) {
      if (normIn.length >= Math.min(3, target.length)) return true;
    }

    // Whole-string Levenshtein similarity >= 0.62
    const maxLen = Math.max(normIn.length, target.length);
    const dist = levenshtein(normIn, target);
    if (1 - dist / maxLen >= 0.62) return true;

    // Word-level overlap (any meaningful target word matched closely)
    const targetWords = target.split(' ').filter((w) => w.length >= 3);
    if (targetWords.length > 0) {
      let matched = 0;
      for (const tw of targetWords) {
        const hit = inWords.some((iw) => {
          if (iw.includes(tw) || tw.includes(iw)) return true;
          const d = levenshtein(iw, tw);
          return 1 - d / Math.max(iw.length, tw.length) >= 0.65;
        });
        if (hit) matched++;
      }
      if (matched >= Math.ceil(targetWords.length * 0.5)) return true;
    }
  }

  return false;
}
