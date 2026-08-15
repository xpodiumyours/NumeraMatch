/**
 * NumeraMatch Algorithm v2.1 — Calibration Script
 * 
 * Generates synthetic pairs and computes compatibility scores.
 * Run: npx tsx tools/algorithm-analysis/calibration.ts
 * 
 * NO production code is modified. This is analysis-only.
 */

// ============================================================
// NUMEROLOGY ENGINE (standalone copy for calibration)
// ============================================================

const PISAGOR: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8, i: 9, j: 1, k: 2, l: 3, m: 4,
  n: 5, o: 6, p: 7, q: 8, r: 9, s: 1, t: 2, u: 3, v: 4, w: 5, x: 6, y: 7, z: 8,
};

const KELDANI: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 8, g: 3, h: 5, i: 1, j: 1, k: 2, l: 3, m: 4,
  n: 5, o: 7, p: 8, q: 1, r: 2, s: 3, t: 4, u: 6, v: 6, w: 6, x: 5, y: 1, z: 7,
};

const VOWELS = "aeiou";

function normalize(text: string): string {
  return (text || "")
    .toLowerCase()
    .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i")
    .replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
    .replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u")
    .replace(/[^a-z]/g, "");
}

function reduceNumber(n: number): number {
  let num = n;
  while (num > 9 && num !== 11 && num !== 22) {
    num = String(num).split("").reduce((s, d) => s + Number(d), 0);
  }
  return num;
}

function reduce3Cycle(day: number, month: number, year: number): number {
  const mRed = reduceNumber(month);
  const dRed = reduceNumber(day);
  const yRed = reduceNumber(year);
  return reduceNumber(mRed + dRed + yRed);
}

function sumLetters(text: string, chart: Record<string, number>): number {
  return normalize(text)
    .split("")
    .reduce((sum, ch) => sum + (chart[ch] || 0), 0);
}

function vowelsOnly(text: string): string {
  return normalize(text).split("").filter((c) => VOWELS.includes(c)).join("");
}

function consonantsOnly(text: string): string {
  return normalize(text).split("").filter((c) => !VOWELS.includes(c)).join("");
}

// Pythagorean Profile
interface PythProfile {
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
}

function calcPythagorean(name: string, surname: string, birth: { day: number; month: number; year: number }): PythProfile {
  const full = name + surname;
  return {
    lifePath: reduce3Cycle(birth.day, birth.month, birth.year),
    expression: reduceNumber(sumLetters(full, PISAGOR)),
    soulUrge: reduceNumber(sumLetters(vowelsOnly(full), PISAGOR)),
    personality: reduceNumber(sumLetters(consonantsOnly(full), PISAGOR)),
  };
}

// Chaldean
interface ChaldProfile {
  compound: number;
  root: number;
}

function calcChaldean(name: string, surname: string): ChaldProfile {
  const full = name + surname;
  const compound = sumLetters(full, KELDANI);
  return { compound, root: reduceNumber(compound) };
}

// Zodiac
const ZODIAC_DATES: Array<{ sign: string; start: [number, number]; end: [number, number] }> = [
  { sign: "Koç", start: [3, 21], end: [4, 19] },
  { sign: "Boğa", start: [4, 20], end: [5, 20] },
  { sign: "İkizler", start: [5, 21], end: [6, 20] },
  { sign: "Yengeç", start: [6, 21], end: [7, 22] },
  { sign: "Aslan", start: [7, 23], end: [8, 22] },
  { sign: "Başak", start: [8, 23], end: [9, 22] },
  { sign: "Terazi", start: [9, 23], end: [10, 22] },
  { sign: "Akrep", start: [10, 23], end: [11, 21] },
  { sign: "Yay", start: [11, 22], end: [12, 21] },
  { sign: "Oğlak", start: [12, 22], end: [1, 19] },
  { sign: "Kova", start: [1, 20], end: [2, 18] },
  { sign: "Balık", start: [2, 19], end: [3, 20] },
];

function getZodiacSign(birth: { day: number; month: number }): string {
  const { day, month } = birth;
  for (const z of ZODIAC_DATES) {
    const [sm, sd] = z.start;
    const [em, ed] = z.end;
    if (sm <= em) {
      if ((month === sm && day >= sd) || (month === em && day <= ed) || (month > sm && month < em)) return z.sign;
    } else {
      if ((month === sm && day >= sd) || (month === em && day <= ed) || month > sm || month < em) return z.sign;
    }
  }
  return "Koç";
}

const ELEMENTS: Record<string, string> = {
  "Koç": "fire", "Boğa": "earth", "İkizler": "air", "Yengeç": "water",
  "Aslan": "fire", "Başak": "earth", "Terazi": "air", "Akrep": "water",
  "Yay": "fire", "Oğlak": "earth", "Kova": "air", "Balık": "water",
};

const MODALITIES: Record<string, string> = {
  "Koç": "cardinal", "Boğa": "fixed", "İkizler": "mutable", "Yengeç": "cardinal",
  "Aslan": "fixed", "Başak": "mutable", "Terazi": "cardinal", "Akrep": "fixed",
  "Yay": "mutable", "Oğlak": "cardinal", "Kova": "fixed", "Balık": "mutable",
};

const ELEMENT_MATRIX: Record<string, number> = {
  "fire-fire": 5, "fire-earth": 2, "fire-air": 4, "fire-water": 2,
  "earth-fire": 2, "earth-earth": 5, "earth-air": 2, "earth-water": 4,
  "air-fire": 4, "air-earth": 2, "air-air": 5, "air-water": 2,
  "water-fire": 2, "water-earth": 4, "water-air": 2, "water-water": 5,
};

const MODALITY_MATRIX: Record<string, number> = {
  "cardinal-cardinal": 3, "cardinal-fixed": 3, "cardinal-mutable": 4,
  "fixed-cardinal": 3, "fixed-fixed": 3, "fixed-mutable": 2,
  "mutable-cardinal": 4, "mutable-fixed": 2, "mutable-mutable": 3,
};

// Chaldean Affinity
const CHALDEAN_FRIENDS: Record<number, number[]> = {
  1: [1, 2, 3, 4, 9], 2: [1, 2, 4, 7, 8], 3: [1, 3, 6, 9],
  4: [1, 2, 4, 6, 8], 5: [1, 3, 5, 6, 9], 6: [3, 4, 5, 6, 9],
  7: [1, 2, 7], 8: [2, 4, 6, 8], 9: [1, 3, 5, 6, 9],
};

// ============================================================
// SCORING ALGORITHM v2.1
// ============================================================

function pythagoreanAlignment(a: PythProfile, b: PythProfile): number {
  const features = ["lifePath", "expression", "soulUrge", "personality"] as const;
  let total = 0;
  for (const f of features) {
    const va = a[f];
    const vb = b[f];
    if (va === vb) total += 1.0;
    else if (CHALDEAN_FRIENDS[va]?.includes(vb) || CHALDEAN_FRIENDS[vb]?.includes(va)) total += 0.8;
    else if (ELEMENTS_BY_NUMBER[va] === ELEMENTS_BY_NUMBER[vb]) total += 0.6;
    else total += 0.4;
  }
  return total / 4;
}

const ELEMENTS_BY_NUMBER: Record<number, string> = {
  1: "fire", 2: "water", 3: "air", 4: "earth", 5: "air",
  6: "earth", 7: "water", 8: "earth", 9: "fire",
  11: "water", 22: "earth",
};

function chaldeanAlignment(a: ChaldProfile, b: ChaldProfile): number {
  const friendsA = CHALDEAN_FRIENDS[a.root] || [];
  const friendsB = CHALDEAN_FRIENDS[b.root] || [];
  const mutualAffinity = (friendsA.includes(b.root) && friendsB.includes(a.root)) ? 1.0 :
    (friendsA.includes(b.root) || friendsB.includes(a.root)) ? 0.7 : 0.4;
  return mutualAffinity;
}

function astrologyAlignment(signA: string, signB: string): number {
  const eA = ELEMENTS[signA], eB = ELEMENTS[signB];
  const mA = MODALITIES[signA], mB = MODALITIES[signB];
  const elemScore = (ELEMENT_MATRIX[`${eA}-${eB}`] || 3) / 5;
  const modScore = (MODALITY_MATRIX[`${mA}-${mB}`] || 3) / 4;
  return elemScore * 0.7 + modScore * 0.3;
}

function overallScore(pyth: number, chald: number, ast: number): number {
  return Math.round((0.4 * pyth + 0.3 * chald + 0.3 * ast) * 100);
}

// ============================================================
// SYNTHETIC DATA GENERATION
// ============================================================

const FIRST_NAMES = [
  "Elif", "Zeynep", "Mert", "Deniz", "Selim", "Ece", "Kaan", "Leyla",
  "Baran", "Selin", "Emre", "Nil", "Ozan", "Derya", "Kerem", "Aylin",
  "Arda", "Buse", "Can", "Defne", "Emir", "Filiz", "Gökhan", "Hasan",
  "İrem", "Jale", "Kemal", "Lale", "Murat", "Neslihan", "Onur", "Pınar",
  "Recep", "Seda", "Tuncay", "Uğur", "Volkan", "Yasemin", "Zeki", "Aslı",
];

const LAST_NAMES = [
  "Yılmaz", "Kaya", "Demir", "Şahin", "Çelik", "Arslan", "Doğan", "Aydın",
  "Kurt", "Öztürk", "Aksoy", "Polat", "Bozkurt", "Korkmaz", "Tekin", "Erdem",
];

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function generatePair(index: number) {
  const rand = seededRandom(index * 137 + 42);
  const name1 = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
  const surname1 = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
  const name2 = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
  const surname2 = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
  
  const birth1 = {
    day: 1 + Math.floor(rand() * 28),
    month: 1 + Math.floor(rand() * 12),
    year: 1970 + Math.floor(rand() * 30),
  };
  const birth2 = {
    day: 1 + Math.floor(rand() * 28),
    month: 1 + Math.floor(rand() * 12),
    year: 1970 + Math.floor(rand() * 30),
  };

  const pyth1 = calcPythagorean(name1, surname1, birth1);
  const pyth2 = calcPythagorean(name2, surname2, birth2);
  const chald1 = calcChaldean(name1, surname1);
  const chald2 = calcChaldean(name2, surname2);
  const sign1 = getZodiacSign(birth1);
  const sign2 = getZodiacSign(birth2);

  const pythAlign = pythagoreanAlignment(pyth1, pyth2);
  const chaldAlign = chaldeanAlignment(chald1, chald2);
  const astAlign = astrologyAlignment(sign1, sign2);
  const score = overallScore(pythAlign, chaldAlign, astAlign);

  return { score, pythAlign, chaldAlign, astAlign, sign1, sign2 };
}

// ============================================================
// CALIBRATION RUN
// ============================================================

const SAMPLE_COUNT = 100000;
console.log(`NumeraMatch Algorithm v2.1 — Calibration Simulation`);
console.log(`Sample count: ${SAMPLE_COUNT.toLocaleString()}`);
console.log(`Starting...\n`);

const scores: number[] = [];
const pythAligns: number[] = [];
const chaldAligns: number[] = [];
const astAligns: number[] = [];
const bucketCounts: Record<string, number> = {};

for (let i = 0; i < SAMPLE_COUNT; i++) {
  const r = generatePair(i);
  scores.push(r.score);
  pythAligns.push(r.pythAlign);
  chaldAligns.push(r.chaldAlign);
  astAligns.push(r.astAlign);
  
  const bucket = Math.floor(r.score / 10) * 10;
  const bucketKey = `${bucket}-${bucket + 9}`;
  bucketCounts[bucketKey] = (bucketCounts[bucketKey] || 0) + 1;
}

// Sort for percentile calculations
scores.sort((a, b) => a - b);

// Statistics
const mean = scores.reduce((s, v) => s + v, 0) / scores.length;
const median = scores[Math.floor(scores.length / 2)];
const variance = scores.reduce((s, v) => s + (v - mean) ** 2, 0) / scores.length;
const std = Math.sqrt(variance);
const min = scores[0];
const max = scores[scores.length - 1];

function percentile(p: number): number {
  const idx = Math.floor(scores.length * p / 100);
  return scores[Math.min(idx, scores.length - 1)];
}

console.log(`=== OVERALL SCORE DISTRIBUTION ===`);
console.log(`Mean: ${mean.toFixed(2)}`);
console.log(`Median: ${median}`);
console.log(`Std Dev: ${std.toFixed(2)}`);
console.log(`Min: ${min}`);
console.log(`Max: ${max}`);
console.log();
console.log(`Percentiles:`);
console.log(`  P01: ${percentile(1)}`);
console.log(`  P05: ${percentile(5)}`);
console.log(`  P10: ${percentile(10)}`);
console.log(`  P25: ${percentile(25)}`);
console.log(`  P50: ${percentile(50)}`);
console.log(`  P75: ${percentile(75)}`);
console.log(`  P90: ${percentile(90)}`);
console.log(`  P95: ${percentile(95)}`);
console.log(`  P99: ${percentile(99)}`);
console.log();

console.log(`=== BUCKET DISTRIBUTION ===`);
const bucketKeys = Object.keys(bucketCounts).sort((a, b) => parseInt(a) - parseInt(b));
for (const key of bucketKeys) {
  const count = bucketCounts[key];
  const pct = ((count / SAMPLE_COUNT) * 100).toFixed(1);
  const bar = "█".repeat(Math.round(count / SAMPLE_COUNT * 50));
  console.log(`  ${key.padEnd(8)} ${String(count).padStart(7)} (${pct.padStart(5)}%) ${bar}`);
}
console.log();

console.log(`=== SATURATION CHECK ===`);
const above90 = scores.filter(s => s >= 90).length;
const above80 = scores.filter(s => s >= 80).length;
const above70 = scores.filter(s => s >= 70).length;
const above50 = scores.filter(s => s < 50).length;
const above30 = scores.filter(s => s < 30).length;
console.log(`  >= 90: ${((above90 / SAMPLE_COUNT) * 100).toFixed(1)}%`);
console.log(`  >= 80: ${((above80 / SAMPLE_COUNT) * 100).toFixed(1)}%`);
console.log(`  >= 70: ${((above70 / SAMPLE_COUNT) * 100).toFixed(1)}%`);
console.log(`  < 50:  ${((above50 / SAMPLE_COUNT) * 100).toFixed(1)}%`);
console.log(`  < 30:  ${((above30 / SAMPLE_COUNT) * 100).toFixed(1)}%`);
console.log();

// Sensitivity analysis
console.log(`=== SENSITIVITY ANALYSIS ===`);
const pythMean = pythAligns.reduce((s, v) => s + v, 0) / pythAligns.length;
const chaldMean = chaldAligns.reduce((s, v) => s + v, 0) / chaldAligns.length;
const astMean = astAligns.reduce((s, v) => s + v, 0) / astAligns.length;

console.log(`  Pythagorean alignment: mean=${pythMean.toFixed(4)}, weight=40%, contribution=${(pythMean * 40).toFixed(1)}`);
console.log(`  Chaldean alignment:    mean=${chaldMean.toFixed(4)}, weight=30%, contribution=${(chaldMean * 30).toFixed(1)}`);
console.log(`  Astrology alignment:   mean=${astMean.toFixed(4)}, weight=30%, contribution=${(astMean * 30).toFixed(1)}`);
console.log();

// Double count analysis
console.log(`=== DOUBLE COUNT ANALYSIS ===`);
console.log(`  Expression = f(fullName, PISAGOR)`);
console.log(`  Soul Urge  = f(vowels, PISAGOR) — subset of Expression`);
console.log(`  Personality = f(consonants, PISAGOR) — subset of Expression`);
console.log(`  Dependency: expression = soulUrge + personality (mathematically)`);
console.log(`  Risk: Medium — but semantic meanings differ (total vs vowel vs consonant)`);
console.log(`  Resolution: Equal weight within Pythagorean domain (25% each) is defensible`);
console.log();

// Distribution CSV
console.log(`=== DISTRIBUTION CSV (first 20 rows) ===`);
console.log(`bucket,count,percentage`);
for (const key of bucketKeys) {
  const count = bucketCounts[key];
  const pct = ((count / SAMPLE_COUNT) * 100).toFixed(1);
  console.log(`${key},${count},${pct}`);
}
console.log();

console.log(`=== CALIBRATION COMPLETE ===`);
console.log(`Sample count: ${SAMPLE_COUNT.toLocaleString()}`);
console.log(`All statistics computed from real simulation.`);
