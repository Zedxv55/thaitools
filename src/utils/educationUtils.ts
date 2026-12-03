export interface CourseInput {
  credits: number;
  gradePoint: number;
}

export interface GpaResult {
  semesterCredits: number;
  semesterPoints: number;
  semesterGpa: number;
  cumulativeCredits: number;
  cumulativeGpax: number;
}

export function calculateGpaAndGpax(
  courses: CourseInput[],
  prevCredits = 0,
  prevGpax = 0,
): GpaResult {
  const validCourses = courses.filter(
    (c) => Number.isFinite(c.credits) && c.credits > 0 && Number.isFinite(c.gradePoint) && c.gradePoint >= 0,
  );
  const semesterCredits = validCourses.reduce((acc, c) => acc + c.credits, 0);
  const semesterPoints =
    Math.round(validCourses.reduce((acc, c) => acc + c.credits * c.gradePoint, 0) * 1000) / 1000;
  const semesterGpa = semesterCredits > 0 ? Math.round((semesterPoints / semesterCredits) * 100) / 100 : 0;

  const safePrevCredits = Math.max(0, prevCredits || 0);
  const safePrevGpax = Math.max(0, Math.min(4, prevGpax || 0));
  const cumulativeCredits = semesterCredits + safePrevCredits;
  const totalPoints = semesterPoints + safePrevCredits * safePrevGpax;
  const cumulativeGpax =
    cumulativeCredits > 0 ? Math.round((totalPoints / cumulativeCredits) * 100) / 100 : 0;

  return {
    semesterCredits,
    semesterPoints,
    semesterGpa,
    cumulativeCredits,
    cumulativeGpax,
  };
}

export interface GradeThreshold {
  min: number;
  grade: string;
  point: number;
  label: string;
}

export const THAI_STANDARD_GRADES: GradeThreshold[] = [
  { min: 80, grade: 'A', point: 4.0, label: 'ดีเยี่ยม (4.0)' },
  { min: 75, grade: 'B+', point: 3.5, label: 'ดีมาก (3.5)' },
  { min: 70, grade: 'B', point: 3.0, label: 'ดี (3.0)' },
  { min: 65, grade: 'C+', point: 2.5, label: 'ค่อนข้างดี (2.5)' },
  { min: 60, grade: 'C', point: 2.0, label: 'พอใช้ (2.0)' },
  { min: 55, grade: 'D+', point: 1.5, label: 'อ่อน (1.5)' },
  { min: 50, grade: 'D', point: 1.0, label: 'ผ่านเกณฑ์ขั้นต่ำ (1.0)' },
  { min: 0, grade: 'F', point: 0.0, label: 'ไม่ผ่าน (0.0)' },
];

export function scoreToThaiGrade(
  score: number,
  thresholds: GradeThreshold[] = THAI_STANDARD_GRADES,
): GradeThreshold {
  const safe = Math.max(0, Math.min(100, score));
  const sorted = [...thresholds].sort((a, b) => b.min - a.min);
  for (const row of sorted) {
    if (safe >= row.min) return row;
  }
  return sorted[sorted.length - 1];
}

export interface StatsSummary {
  count: number;
  sum: number;
  min: number;
  max: number;
  range: number;
  mean: number;
  median: number;
  modes: number[];
  populationVariance: number;
  populationStdDev: number;
  sampleVariance: number;
  sampleStdDev: number;
  q1: number;
  q3: number;
  iqr: number;
}

function medianSorted(sorted: number[]): number {
  const n = sorted.length;
  if (n === 0) return 0;
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function calculateStatistics(numbers: number[]): StatsSummary {
  const valid = numbers.filter((n) => Number.isFinite(n));
  if (valid.length === 0) {
    throw new Error('กรุณากรอกตัวเลขอย่างน้อย 1 ค่า');
  }
  const sorted = [...valid].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((a, b) => a + b, 0);
  const min = sorted[0];
  const max = sorted[count - 1];
  const range = max - min;
  const mean = sum / count;
  const median = medianSorted(sorted);

  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const v of sorted) {
    const f = (freq.get(v) ?? 0) + 1;
    freq.set(v, f);
    if (f > maxFreq) maxFreq = f;
  }
  const modes =
    maxFreq > 1
      ? Array.from(freq.entries())
          .filter(([, f]) => f === maxFreq)
          .map(([v]) => v)
      : [];

  const sqDiffSum = sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  const populationVariance = sqDiffSum / count;
  const populationStdDev = Math.sqrt(populationVariance);
  const sampleVariance = count > 1 ? sqDiffSum / (count - 1) : 0;
  const sampleStdDev = Math.sqrt(sampleVariance);

  const lowerHalf = sorted.slice(0, Math.floor(count / 2));
  const upperHalf = sorted.slice(Math.ceil(count / 2));
  const q1 = count > 1 ? medianSorted(lowerHalf) : sorted[0];
  const q3 = count > 1 ? medianSorted(upperHalf) : sorted[0];

  return {
    count,
    sum,
    min,
    max,
    range,
    mean,
    median,
    modes,
    populationVariance,
    populationStdDev,
    sampleVariance,
    sampleStdDev,
    q1,
    q3,
    iqr: q3 - q1,
  };
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function lcm(a: number, b: number): number {
  const x = Math.abs(Math.trunc(a));
  const y = Math.abs(Math.trunc(b));
  if (x === 0 || y === 0) return 0;
  return (x / gcd(x, y)) * y;
}

export function gcdMany(nums: number[]): number {
  const cleaned = nums.map((n) => Math.abs(Math.trunc(n))).filter((n) => n > 0);
  if (cleaned.length === 0) throw new Error('กรุณากรอกจำนวนเต็มบวกอย่างน้อย 2 ค่า');
  return cleaned.reduce((acc, n) => gcd(acc, n));
}

export function lcmMany(nums: number[]): number {
  const cleaned = nums.map((n) => Math.abs(Math.trunc(n))).filter((n) => n > 0);
  if (cleaned.length === 0) throw new Error('กรุณากรอกจำนวนเต็มบวกอย่างน้อย 2 ค่า');
  return cleaned.reduce((acc, n) => lcm(acc, n));
}

export function factorizePrime(n: number): {
  factors: number[];
  powers: Array<{ prime: number; power: number }>;
  isPrime: boolean;
  formatted: string;
} {
  const num = Math.trunc(n);
  if (!Number.isFinite(num) || num < 2 || num > 10_000_000_000) {
    throw new Error('กรุณากรอกจำนวนเต็มระหว่าง 2 ถึง 10,000,000,000');
  }
  let rem = num;
  const factors: number[] = [];
  const powerMap = new Map<number, number>();

  while (rem % 2 === 0) {
    factors.push(2);
    powerMap.set(2, (powerMap.get(2) ?? 0) + 1);
    rem /= 2;
  }

  let d = 3;
  while (d * d <= rem) {
    while (rem % d === 0) {
      factors.push(d);
      powerMap.set(d, (powerMap.get(d) ?? 0) + 1);
      rem /= d;
    }
    d += 2;
  }

  if (rem > 1) {
    factors.push(rem);
    powerMap.set(rem, (powerMap.get(rem) ?? 0) + 1);
  }

  const powers = Array.from(powerMap.entries()).map(([prime, power]) => ({ prime, power }));
  const formatted = powers
    .map((p) => (p.power > 1 ? `${p.prime}^${p.power}` : `${p.prime}`))
    .join(' × ');

  return {
    factors,
    powers,
    isPrime: factors.length === 1,
    formatted,
  };
}

export interface QuadraticSolution {
  kind: 'linear' | 'two-real' | 'one-real' | 'complex' | 'degenerate';
  discriminant: number;
  rootsText: string[];
  realRoots: number[];
  vertex: { x: number; y: number } | null;
  steps: string[];
}

function roundNice(n: number): number {
  return Math.round(n * 1_000_000) / 1_000_000;
}

export function solveQuadratic(a: number, b: number, c: number): QuadraticSolution {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) {
    throw new Error('กรุณากรอกสัมประสิทธิ์เป็นตัวเลขที่ถูกต้อง');
  }

  if (a === 0) {
    if (b === 0) {
      return {
        kind: 'degenerate',
        discriminant: 0,
        rootsText: [c === 0 ? 'เป็นจริงทุกค่า x (0 = 0)' : 'ไม่มีคำตอบ'],
        realRoots: [],
        vertex: null,
        steps: ['เนื่องจาก a = 0 และ b = 0 สมการจึงไม่เป็นสมการกำลังสอง'],
      };
    }
    const x = roundNice(-c / b);
    return {
      kind: 'linear',
      discriminant: b * b,
      rootsText: [`x = ${x}`],
      realRoots: [x],
      vertex: null,
      steps: [
        `เนื่องจาก a = 0 สมการลดรูปเป็นสมการเชิงเส้น: ${b}x + (${c}) = 0`,
        `x = -(${c}) / ${b} = ${x}`,
      ],
    };
  }

  const disc = b * b - 4 * a * c;
  const vx = roundNice(-b / (2 * a));
  const vy = roundNice(a * vx * vx + b * vx + c);

  if (disc > 0) {
    const sqrtD = Math.sqrt(disc);
    const x1 = roundNice((-b + sqrtD) / (2 * a));
    const x2 = roundNice((-b - sqrtD) / (2 * a));
    return {
      kind: 'two-real',
      discriminant: roundNice(disc),
      rootsText: [`x₁ = ${x1}`, `x₂ = ${x2}`],
      realRoots: [x1, x2],
      vertex: { x: vx, y: vy },
      steps: [
        `คำนวณ Discriminant Δ = b² - 4ac = (${b})² - 4(${a})(${c}) = ${roundNice(disc)}`,
        `เนื่องจาก Δ > 0 จึงมีคำตอบจำนวนจริง 2 ค่า`,
        `x = (-b ± √Δ) / 2a = (${-b} ± ${roundNice(sqrtD)}) / ${2 * a}`,
        `x₁ = ${x1}, x₂ = ${x2}`,
      ],
    };
  }

  if (disc === 0) {
    const x = roundNice(-b / (2 * a));
    return {
      kind: 'one-real',
      discriminant: 0,
      rootsText: [`x = ${x}`],
      realRoots: [x],
      vertex: { x: vx, y: vy },
      steps: [
        `คำนวณ Discriminant Δ = b² - 4ac = 0`,
        `เนื่องจาก Δ = 0 จึงมีคำตอบจำนวนจริงซ้ำ 1 ค่า`,
        `x = -b / 2a = ${-b} / ${2 * a} = ${x}`,
      ],
    };
  }

  const realPart = roundNice(-b / (2 * a));
  const imagPart = roundNice(Math.sqrt(-disc) / Math.abs(2 * a));
  return {
    kind: 'complex',
    discriminant: roundNice(disc),
    rootsText: [`x₁ = ${realPart} + ${imagPart}i`, `x₂ = ${realPart} - ${imagPart}i`],
    realRoots: [],
    vertex: { x: vx, y: vy },
    steps: [
      `คำนวณ Discriminant Δ = b² - 4ac = ${roundNice(disc)} (< 0)`,
      `เนื่องจาก Δ < 0 จึงมีคำตอบเป็นจำนวนเชิงซ้อน 2 ค่า`,
      `x = ${realPart} ± ${imagPart}i`,
    ],
  };
}

const ROMAN_TABLE: Array<[number, string]> = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

export function toRomanNumeral(num: number): string {
  const n = Math.trunc(num);
  if (!Number.isFinite(n) || n < 1 || n > 3999) {
    throw new Error('ตัวเลขโรมันรองรับเฉพาะจำนวนเต็ม 1 ถึง 3,999');
  }
  let rem = n;
  let out = '';
  for (const [val, sym] of ROMAN_TABLE) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

const ROMAN_VAL: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
};

export function fromRomanNumeral(raw: string): number {
  const str = raw.trim().toUpperCase();
  if (!str || !/^[IVXLCDM]+$/.test(str)) {
    throw new Error('กรุณากรอกอักษรโรมันเฉพาะ I, V, X, L, C, D, M');
  }
  let total = 0;
  for (let i = 0; i < str.length; i++) {
    const cur = ROMAN_VAL[str[i]];
    const next = i + 1 < str.length ? ROMAN_VAL[str[i + 1]] : 0;
    if (cur < next) {
      total -= cur;
    } else {
      total += cur;
    }
  }
  if (total < 1 || total > 3999 || toRomanNumeral(total) !== str) {
    throw new Error('รูปแบบเลขโรมันไม่ถูกต้องตามหลักสากล (เช่น IV แทน IIII)');
  }
  return total;
}

export function convertNumberBase(
  rawValue: string,
  fromBase: 2 | 8 | 10 | 16,
): { bin: string; oct: string; dec: string; hex: string } {
  const trimmed = rawValue.trim().replace(/[\s_]/g, '');
  if (!trimmed) throw new Error('กรุณากรอกตัวเลขที่ต้องการแปลง');

  const negative = trimmed.startsWith('-');
  const unsigned = negative ? trimmed.slice(1) : trimmed;
  if (!unsigned) throw new Error('กรุณากรอกตัวเลขให้สมบูรณ์');

  const patterns: Record<2 | 8 | 10 | 16, RegExp> = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^[0-9]+$/,
    16: /^[0-9a-fA-F]+$/,
  };

  if (!patterns[fromBase].test(unsigned)) {
    throw new Error(`ตัวเลข "${rawValue}" ไม่ถูกต้องสำหรับฐาน ${fromBase}`);
  }

  let prefix = '';
  if (fromBase === 2) prefix = '0b';
  else if (fromBase === 8) prefix = '0o';
  else if (fromBase === 16) prefix = '0x';

  const big = BigInt(prefix + unsigned) * (negative ? -1n : 1n);
  const sign = big < 0n ? '-' : '';
  const absBig = big < 0n ? -big : big;

  return {
    bin: sign + absBig.toString(2),
    oct: sign + absBig.toString(8),
    dec: big.toString(10),
    hex: sign + absBig.toString(16).toUpperCase(),
  };
}

/**
 * Pure recursive-descent mathematical expression evaluator (NO eval / NO Function).
 */
export function evaluateScientificExpression(
  expression: string,
  angleUnit: 'deg' | 'rad' = 'deg',
): number {
  const src = expression.trim();
  if (!src) throw new Error('กรุณากรอกนิพจน์คณิตศาสตร์');

  type Token =
    | { type: 'num'; value: number }
    | { type: 'id'; value: string }
    | { type: 'op'; value: string }
    | { type: 'lparen' }
    | { type: 'rparen' };

  const tokens: Token[] = [];
  let i = 0;

  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < src.length && /[0-9.]/.test(src[i])) {
        if (src[i] === '.') dotCount++;
        if (dotCount > 1) throw new Error('รูปแบบทศนิยมไม่ถูกต้อง');
        numStr += src[i++];
      }
      const val = Number(numStr);
      if (!Number.isFinite(val)) throw new Error('ตัวเลขไม่ถูกต้อง');
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if (ch === 'π') {
      tokens.push({ type: 'id', value: 'pi' });
      i++;
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let id = '';
      while (i < src.length && /[a-zA-Z0-9]/.test(src[i])) {
        id += src[i++];
      }
      tokens.push({ type: 'id', value: id.toLowerCase() });
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    if (ch === '×') {
      tokens.push({ type: 'op', value: '*' });
      i++;
      continue;
    }
    if (ch === '÷') {
      tokens.push({ type: 'op', value: '/' });
      i++;
      continue;
    }
    if ('+-*/%^!'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    throw new Error(`พบอักขระที่ไม่รองรับ: "${ch}"`);
  }

  // Insert implicit multiplication (e.g. 2pi, 2(3+4), (2)(3), pi(2))
  const expanded: Token[] = [];
  for (let k = 0; k < tokens.length; k++) {
    const cur = tokens[k];
    const prev = expanded[expanded.length - 1];
    if (prev) {
      const prevEndsValue =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        (prev.type === 'id' && (prev.value === 'pi' || prev.value === 'e')) ||
        (prev.type === 'op' && prev.value === '!');
      const curStartsValue = cur.type === 'num' || cur.type === 'lparen' || cur.type === 'id';
      if (prevEndsValue && curStartsValue) {
        expanded.push({ type: 'op', value: '*' });
      }
    }
    expanded.push(cur);
  }

  let pos = 0;
  const peek = () => expanded[pos];
  const consume = () => expanded[pos++];

  const toRad = (v: number) => (angleUnit === 'deg' ? (v * Math.PI) / 180 : v);
  const fromRad = (v: number) => (angleUnit === 'deg' ? (v * 180) / Math.PI : v);

  const factorial = (n: number): number => {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
      throw new Error('แฟกทอเรียล (!) รองรับเฉพาะจำนวนเต็ม 0–170');
    }
    let res = 1;
    for (let j = 2; j <= n; j++) res *= j;
    return res;
  };

  function parseExpression(): number {
    let left = parseTerm();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value.match(/^[+-]$/)) {
      const op = (consume() as { type: 'op'; value: string }).value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek()?.type === 'op' && '*/%'.includes((peek() as { type: 'op'; value: string }).value)) {
      const op = (consume() as { type: 'op'; value: string }).value;
      const right = parsePower();
      if (op === '*') left *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('ไม่สามารถหารด้วยศูนย์ (0) ได้');
        left /= right;
      } else {
        if (right === 0) throw new Error('ไม่สามารถหารเอาเศษด้วยศูนย์ (0) ได้');
        left %= right;
      }
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value === '^') {
      consume();
      const exp = parsePower(); // right-associative
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek()?.type === 'op' && ((peek() as { type: 'op'; value: string }).value === '+' || (peek() as { type: 'op'; value: string }).value === '-')) {
      const op = (consume() as { type: 'op'; value: string }).value;
      const val = parseUnary();
      return op === '-' ? -val : val;
    }
    return parsePostfix();
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value === '!') {
      consume();
      val = factorial(val);
    }
    return val;
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error('นิพจน์ไม่สมบูรณ์');

    if (tok.type === 'num') {
      consume();
      return tok.value;
    }

    if (tok.type === 'lparen') {
      consume();
      const val = parseExpression();
      if (peek()?.type !== 'rparen') {
        throw new Error('วงเล็บปิด ) ไม่ครบ');
      }
      consume();
      return val;
    }

    if (tok.type === 'id') {
      consume();
      if (tok.value === 'pi') return Math.PI;
      if (tok.value === 'e') return Math.E;

      if (peek()?.type !== 'lparen') {
        throw new Error(`ฟังก์ชัน "${tok.value}" ต้องตามด้วยวงเล็บ ( )`);
      }
      consume();
      const arg = parseExpression();
      if (peek()?.type !== 'rparen') {
        throw new Error('วงเล็บปิดฟังก์ชัน ) ไม่ครบ');
      }
      consume();

      switch (tok.value) {
        case 'sin':
          return Math.sin(toRad(arg));
        case 'cos':
          return Math.cos(toRad(arg));
        case 'tan':
          return Math.tan(toRad(arg));
        case 'asin':
          return fromRad(Math.asin(arg));
        case 'acos':
          return fromRad(Math.acos(arg));
        case 'atan':
          return fromRad(Math.atan(arg));
        case 'sqrt':
          if (arg < 0) throw new Error('ไม่สามารถถอดรากที่สองของจำนวนติดลบได้');
          return Math.sqrt(arg);
        case 'abs':
          return Math.abs(arg);
        case 'log':
          if (arg <= 0) throw new Error('log รับค่าได้เฉพาะจำนวนมากกว่า 0');
          return Math.log10(arg);
        case 'ln':
          if (arg <= 0) throw new Error('ln รับค่าได้เฉพาะจำนวนมากกว่า 0');
          return Math.log(arg);
        case 'exp':
          return Math.exp(arg);
        case 'floor':
          return Math.floor(arg);
        case 'ceil':
          return Math.ceil(arg);
        case 'round':
          return Math.round(arg);
        default:
          throw new Error(`ไม่รู้จักฟังก์ชัน "${tok.value}"`);
      }
    }

    throw new Error('ไวยากรณ์สมการไม่ถูกต้อง');
  }

  const result = parseExpression();
  if (pos < expanded.length) {
    throw new Error('พบสัญลักษณ์เกินหรือวงเล็บไม่สมดุล');
  }
  if (!Number.isFinite(result)) {
    throw new Error('ผลลัพธ์เกินขอบเขตจำนวนจริง (Infinity / NaN)');
  }
  return Math.round(result * 1e12) / 1e12;
}

const THAI_ID_PREFIX_DESC: Record<string, string> = {
  '1': 'บุคคลสัญชาติไทยที่แจ้งเกิดภายในกำหนด (หลัง 1 ม.ค. 2527)',
  '2': 'บุคคลสัญชาติไทยที่แจ้งเกิดเกินกำหนด (หลัง 1 ม.ค. 2527)',
  '3': 'บุคคลสัญชาติไทยหรือคนต่างด้าวที่มีชื่ออยู่ในทะเบียนบ้านก่อน 1 ม.ค. 2527',
  '4': 'บุคคลสัญชาติไทยหรือคนต่างด้าวที่ย้ายเข้า/เพิ่มชื่อตกหล่นก่อนกำหนด',
  '5': 'บุคคลสัญชาติไทยที่ได้รับอนุมัติเพิ่มชื่อกรณีตกสำรวจ',
  '6': 'ผู้ที่เข้าเมืองโดยไม่ชอบด้วยกฎหมาย หรือเข้าเมืองชั่วคราว',
  '7': 'บุตรของบุคคลประเภท 6 ที่เกิดในประเทศไทย',
  '8': 'คนต่างด้าวที่ได้รับสัญชาติไทย หรือได้รับอนุญาตให้อยู่ในไทยถาวร',
};

export interface ThaiIdValidationResult {
  cleaned: string;
  formatted: string;
  validFormat: boolean;
  validChecksum: boolean;
  expectedCheckDigit: number | null;
  actualCheckDigit: number | null;
  personTypeLabel: string;
  message: string;
}

export function validateThaiNationalId(raw: string): ThaiIdValidationResult {
  const cleaned = raw.replace(/[\s-]/g, '');
  if (!/^\d{13}$/.test(cleaned)) {
    return {
      cleaned,
      formatted: cleaned,
      validFormat: false,
      validChecksum: false,
      expectedCheckDigit: null,
      actualCheckDigit: null,
      personTypeLabel: '-',
      message: 'กรุณากรอกตัวเลขให้ครบ 13 หลัก',
    };
  }

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(cleaned[i]) * (13 - i);
  }
  const expected = (11 - (sum % 11)) % 10;
  const actual = Number(cleaned[12]);
  const validChecksum = expected === actual;
  const formatted = `${cleaned[0]}-${cleaned.slice(1, 5)}-${cleaned.slice(5, 10)}-${cleaned.slice(10, 12)}-${cleaned[12]}`;
  const personTypeLabel = THAI_ID_PREFIX_DESC[cleaned[0]] ?? 'รหัสประเภทบุคคล (0 หรือ 9 สำหรับกรณีเฉพาะ/ชั่วคราว)';

  return {
    cleaned,
    formatted,
    validFormat: true,
    validChecksum,
    expectedCheckDigit: expected,
    actualCheckDigit: actual,
    personTypeLabel,
    message: validChecksum
      ? 'เลขบัตรประชาชนถูกต้องตามสูตรตรวจสอบหลักที่ 13 (Mod-11)'
      : `เลขตรวจสอบหลักที่ 13 ไม่ตรง (ควรเป็น ${expected} แต่กรอก ${actual})`,
  };
}

export interface ThaiTaxIdValidationResult {
  cleaned: string;
  formatted: string;
  validFormat: boolean;
  validChecksum: boolean;
  entityTypeLabel: string;
  message: string;
}

export function validateThaiTaxId(raw: string): ThaiTaxIdValidationResult {
  const cleaned = raw.replace(/[\s-]/g, '');
  if (!/^\d{13}$/.test(cleaned)) {
    return {
      cleaned,
      formatted: cleaned,
      validFormat: false,
      validChecksum: false,
      entityTypeLabel: '-',
      message: 'เลขประจำตัวผู้เสียภาษี 13 หลักต้องเป็นตัวเลขครบ 13 หลัก',
    };
  }

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(cleaned[i]) * (13 - i);
  }
  const expected = (11 - (sum % 11)) % 10;
  const actual = Number(cleaned[12]);
  const validChecksum = expected === actual;

  let entityTypeLabel = 'บุคคลธรรมดา / ผู้เสียภาษีใช้เลขบัตรประชาชน 13 หลัก';
  if (cleaned.startsWith('01055')) {
    entityTypeLabel = 'บริษัทจำกัด (จดทะเบียนกรมพัฒนาธุรกิจการค้า)';
  } else if (cleaned.startsWith('01075')) {
    entityTypeLabel = 'บริษัทมหาชนจำกัด (บมจ.)';
  } else if (cleaned.startsWith('01035')) {
    entityTypeLabel = 'ห้างหุ้นส่วนจำกัด / ห้างหุ้นส่วนสามัญนิติบุคคล';
  } else if (cleaned.startsWith('099')) {
    entityTypeLabel = 'หน่วยงานราชการ มูลนิธิ สมาคม หรือกิจการร่วมค้า';
  } else if (cleaned.startsWith('0')) {
    entityTypeLabel = 'นิติบุคคล / ผู้เสียภาษีที่ออกเลขโดยกรมพัฒนาธุรกิจการค้าหรือกรมสรรพากร';
  }

  const formatted = `${cleaned[0]}-${cleaned.slice(1, 5)}-${cleaned.slice(5, 10)}-${cleaned.slice(10, 12)}-${cleaned[12]}`;

  return {
    cleaned,
    formatted,
    validFormat: true,
    validChecksum,
    entityTypeLabel,
    message: validChecksum
      ? 'เลขประจำตัวผู้เสียภาษีถูกต้องตามสูตร Check Digit 13 หลัก'
      : `หลักตรวจสอบที่ 13 ไม่ถูกต้อง (ควรเป็น ${expected} แต่กรอก ${actual})`,
  };
}

export function cryptoRandomInt(minInclusive: number, maxInclusive: number): number {
  const min = Math.ceil(minInclusive);
  const max = Math.floor(maxInclusive);
  if (max < min) throw new Error('ค่าสูงสุดต้องมากกว่าหรือเท่ากับค่าต่ำสุด');
  const range = max - min + 1;
  if (range === 1) return min;

  // Rejection sampling with crypto.getRandomValues for unbiased uniform integer
  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - (maxUint32 % range);
  const buf = new Uint32Array(1);
  let rand = 0;
  do {
    crypto.getRandomValues(buf);
    rand = buf[0];
  } while (rand >= limit);
  return min + (rand % range);
}

export function cryptoShuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = cryptoRandomInt(0, i);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}
