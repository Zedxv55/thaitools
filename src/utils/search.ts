export interface SearchableTool {
  id: string;
  slug: string;
  title: string;
  titleEn: string;
  description: string;
  keywords: string[];
  category: string;
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

/**
 * ค้นหาเครื่องมือแบบเรียลไทม์ รองรับ 1,000+ รายการ ทนต่อการพิมพ์ผิดเล็กน้อย (typo tolerance)
 */
export function searchTools<T extends SearchableTool>(
  items: readonly T[],
  query: string,
  categoryFilter = 'all',
): T[] {
  const filteredByCategory =
    categoryFilter === 'all' ? items : items.filter((item) => item.category === categoryFilter);

  const q = normalize(query);
  if (!q) {
    return [...filteredByCategory];
  }

  const tokens = q.split(' ').filter(Boolean);
  const scored: Array<{ item: T; score: number }> = [];

  for (const item of filteredByCategory) {
    const title = normalize(item.title);
    const titleEn = normalize(item.titleEn);
    const desc = normalize(item.description);
    const keywords = item.keywords.map(normalize);
    const allText = `${title} ${titleEn} ${keywords.join(' ')} ${desc}`;

    let totalScore = 0;
    let allTokensMatched = true;

    for (const token of tokens) {
      let tokenScore = 0;

      if (title.includes(token)) {
        tokenScore = title.startsWith(token) ? 100 : 70;
      } else if (titleEn.includes(token)) {
        tokenScore = titleEn.startsWith(token) ? 90 : 65;
      } else if (keywords.some((kw) => kw.includes(token))) {
        tokenScore = 55;
      } else if (desc.includes(token)) {
        tokenScore = 30;
      } else if (token.length >= 3) {
        // Typo tolerance: ตรวจ edit distance กับแต่ละคำในชื่อและคีย์เวิร์ด
        const words = allText.split(/[\s,/()-]+/).filter((w) => w.length >= 3);
        const maxDist = token.length >= 6 ? 2 : 1;
        let bestDist = 99;
        for (const w of words) {
          const slice = w.length > token.length + 2 ? w.slice(0, token.length) : w;
          const dist = damerauLevenshtein(token, slice);
          if (dist < bestDist) bestDist = dist;
          if (bestDist === 1) break;
        }
        if (bestDist <= maxDist) {
          tokenScore = 20 - bestDist * 5;
        }
      }

      if (tokenScore === 0) {
        allTokensMatched = false;
        break;
      }
      totalScore += tokenScore;
    }

    if (allTokensMatched) {
      scored.push({ item, score: totalScore });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.item);
}
