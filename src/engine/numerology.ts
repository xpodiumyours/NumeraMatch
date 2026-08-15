export const ALGORITHM_VERSION = "2.1.0" as const;

const VOWELS = "aeiou";

// ─── Text Utilities ────────────────────────────────────────────────────────────

export function normalize(text: string): string {
  return (text || "")
    .toLowerCase()
    .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i")
    .replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
    .replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u")
    .replace(/[^a-z]/g, "");
}

export function reduceNumber(n: number): number {
  let num = n;
  while (num > 9 && num !== 11 && num !== 22) {
    num = String(num)
      .split("")
      .reduce((s, d) => s + Number(d), 0);
  }
  return num;
}

// ─── Letter Charts ─────────────────────────────────────────────────────────────

export const PISAGOR: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8, i: 9, j: 1, k: 2, l: 3, m: 4,
  n: 5, o: 6, p: 7, q: 8, r: 9, s: 1, t: 2, u: 3, v: 4, w: 5, x: 6, y: 7, z: 8,
};

export const KELDANI: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 8, g: 3, h: 5, i: 1, j: 1, k: 2, l: 3, m: 4,
  n: 5, o: 7, p: 8, q: 1, r: 2, s: 3, t: 4, u: 6, v: 6, w: 6, x: 5, y: 1, z: 7,
};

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

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface BirthInput {
  day: number;
  month: number;
  year: number;
}

export interface NumerologyProfile {
  pisagor: number;
  pisagorHam: number;
  keldani: number;
  keldaniHam: number;
  yasamYolu: number;
  kader: number;
  ruhDurtusu: number;
  kisilik: number;
  tamUyumSkoru: number;
}

export interface DomainScore {
  raw: number;
  scaled: number;
  evidence: string[];
}

export interface CompatibilityResult {
  score: number;
  pythagorean: DomainScore;
  chaldean: DomainScore;
  astrology: DomainScore;
  explanation: ExplanationResult;
  version: string;
}

export interface ExplanationResult {
  strengths: string[];
  tensions: string[];
  summary: string;
}

// ─── Birth Utilities ───────────────────────────────────────────────────────────

export function birthDigits({ day, month, year }: BirthInput): number[] {
  return (String(day) + String(month) + String(year)).split("").map(Number);
}

export function zodiacSign(birth: BirthInput): string {
  const { day, month } = birth;
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Koç";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Boğa";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "İkizler";
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Yengeç";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Aslan";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Başak";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Terazi";
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "Akrep";
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return "Yay";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "Oğlak";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "Kova";
  return "Balık";
}

// ─── Zodiac Element Map (canonical — Kova = air) ───────────────────────────────

export const ZODIAC_ELEMENTS: Record<string, string> = {
  Koç: "fire", Boğa: "earth", İkizler: "air", Yengeç: "water",
  Aslan: "fire", Başak: "earth", Terazi: "air", Akrep: "water",
  Yay: "fire", Oğlak: "earth", Kova: "air", Balık: "water",
};

export const ZODIAC_MODALITIES: Record<string, string> = {
  Koç: "cardinal", Boğa: "fixed", İkizler: "mutable", Yengeç: "cardinal",
  Aslan: "fixed", Başak: "mutable", Terazi: "cardinal", Akrep: "fixed",
  Yay: "mutable", Oğlak: "cardinal", Kova: "fixed", Balık: "mutable",
};

export const ZODIAC_POLARITIES: Record<string, string> = {
  Koç: "yang", Boğa: "yin", İkizler: "yang", Yengeç: "yin",
  Aslan: "yang", Başak: "yin", Terazi: "yang", Akrep: "yin",
  Yay: "yang", Oğlak: "yin", Kova: "yang", Balık: "yin",
};

// ─── Astrology Matrices (from spec) ────────────────────────────────────────────

export const ELEMENT_MATRIX: Record<string, number> = {
  "fire-fire": 5, "fire-earth": 2, "fire-air": 4, "fire-water": 2,
  "earth-fire": 2, "earth-earth": 5, "earth-air": 2, "earth-water": 4,
  "air-fire": 4, "air-earth": 2, "air-air": 5, "air-water": 2,
  "water-fire": 2, "water-earth": 4, "water-air": 2, "water-water": 5,
};

export const MODALITY_MATRIX: Record<string, number> = {
  "cardinal-cardinal": 3, "cardinal-fixed": 3, "cardinal-mutable": 4,
  "fixed-cardinal": 3, "fixed-fixed": 3, "fixed-mutable": 2,
  "mutable-cardinal": 4, "mutable-fixed": 2, "mutable-mutable": 3,
};

export const POLARITY_BONUS: Record<string, number> = {
  "yang-yang": 0.5, "yin-yin": 0.5, "yang-yin": 0, "yin-yang": 0,
};

// ─── Chaldean Affinity (from spec) ─────────────────────────────────────────────

export const CHALDEAN_AFFINITY: Record<string, number[]> = {
  1: [1, 2, 3, 4, 9],
  2: [1, 2, 4, 7, 8],
  3: [1, 3, 6, 9],
  4: [1, 2, 4, 6, 8],
  5: [1, 3, 5, 6, 9],
  6: [3, 4, 5, 6, 9],
  7: [1, 2, 7],
  8: [2, 4, 6, 8],
  9: [1, 3, 5, 6, 9],
};

// ─── Pythagorean Feature Weights (from spec) ──────────────────────────────────

const PYTHAG_FEATURE_WEIGHTS = {
  lifePath: 0.40,
  expression: 0.25,
  heart: 0.15,
  personality: 0.20,
} as const;

// ─── Pythagorean Engine ────────────────────────────────────────────────────────

function lifePathThreeCycle(birth: BirthInput): number {
  const month = reduceNumber(birth.month);
  const day = reduceNumber(birth.day);
  const year = reduceNumber(birth.year);
  return reduceNumber(month + day + year);
}

function expression(fullName: string): number {
  return reduceNumber(sumLetters(fullName, PISAGOR));
}

function heartDesire(fullName: string): number {
  return reduceNumber(sumLetters(vowelsOnly(fullName), PISAGOR));
}

function personality(fullName: string): number {
  return reduceNumber(sumLetters(consonantsOnly(fullName), PISAGOR));
}

interface PythagoreanFeatures {
  lifePath: number;
  expression: number;
  heart: number;
  personality: number;
}

function computePythagoreanFeatures(
  name: string,
  surname: string,
  birth: BirthInput
): PythagoreanFeatures {
  const fullName = name + surname;
  return {
    lifePath: lifePathThreeCycle(birth),
    expression: expression(fullName),
    heart: heartDesire(fullName),
    personality: personality(fullName),
  };
}

function featureScore(a: number, b: number): number {
  if (a === b) return 10;
  const diff = Math.abs(a - b);
  if (diff === 1) return 9;
  if (diff === 2) return 8;
  if (diff <= 4) return 6;
  if (diff <= 6) return 4;
  return 2;
}

const PYTHAG_EXPLANATIONS: Record<string, string> = {
  lifePath: "Yaşam Yolu",
  expression: "İfade",
  heart: "Kalb Arzusu",
  personality: "Kişilik",
};

export function computePythagorean(
  aName: string,
  aSurname: string,
  aBirth: BirthInput,
  bName: string,
  bSurname: string,
  bBirth: BirthInput
): DomainScore {
  const fa = computePythagoreanFeatures(aName, aSurname, aBirth);
  const fb = computePythagoreanFeatures(bName, bSurname, bBirth);

  const features: (keyof PythagoreanFeatures)[] = ["lifePath", "expression", "heart", "personality"];
  let weightedSum = 0;
  const evidence: string[] = [];

  for (const f of features) {
    const s = featureScore(fa[f], fb[f]);
    weightedSum += s * PYTHAG_FEATURE_WEIGHTS[f];
    evidence.push(
      `${PYTHAG_EXPLANATIONS[f]}: ${fa[f]}↔${fb[f]} → ${s}/10`
    );
  }

  const raw = weightedSum;
  const scaled = Math.round(raw * 10);

  return { raw, scaled, evidence };
}

// ─── Chaldean Engine ───────────────────────────────────────────────────────────

function chaldeanAffinity(a: number, b: number): number {
  const friendsA = CHALDEAN_AFFINITY[a] || [];
  if (friendsA.includes(b)) return 10;
  const friendsB = CHALDEAN_AFFINITY[b] || [];
  if (friendsB.includes(a)) return 8;
  return 4;
}

export function computeChaldean(
  aName: string,
  aSurname: string,
  bName: string,
  bSurname: string
): DomainScore {
  const aFull = aName + aSurname;
  const bFull = bName + bSurname;

  const aRoot = reduceNumber(sumLetters(aFull, KELDANI));
  const bRoot = reduceNumber(sumLetters(bFull, KELDANI));
  const aCompound = sumLetters(aFull, KELDANI);
  const bCompound = sumLetters(bFull, KELDANI);

  const rootScore = featureScore(aRoot, bRoot);
  const affinityScore = chaldeanAffinity(aRoot, bRoot);
  const raw = rootScore * 0.6 + affinityScore * 0.4;
  const scaled = Math.round(raw * 10);

  const evidence = [
    `Kökök: ${aRoot}↔${bRoot} → ${rootScore}/10`,
    `Gezegensel yakınlık: ${aRoot}↔${bRoot} → ${affinityScore === 10 ? "dost" : affinityScore === 8 ? "tarafsız" : "zıt"}`,
    `Karma sayıları: ${aCompound}↔${bCompound}`,
  ];

  return { raw, scaled, evidence };
}

// ─── Astrology Engine ──────────────────────────────────────────────────────────

export function computeAstrology(aBirth: BirthInput, bBirth: BirthInput): DomainScore {
  const aSign = zodiacSign(aBirth);
  const bSign = zodiacSign(bBirth);

  const aEl = ZODIAC_ELEMENTS[aSign];
  const bEl = ZODIAC_ELEMENTS[bSign];
  const aMod = ZODIAC_MODALITIES[aSign];
  const bMod = ZODIAC_MODALITIES[bSign];
  const aPol = ZODIAC_POLARITIES[aSign];
  const bPol = ZODIAC_POLARITIES[bSign];

  const elementKey = `${aEl}-${bEl}` as keyof typeof ELEMENT_MATRIX;
  const modalityKey = `${aMod}-${bMod}` as keyof typeof MODALITY_MATRIX;
  const polarityKey = `${aPol}-${bPol}` as keyof typeof POLARITY_BONUS;

  const elementScore = ELEMENT_MATRIX[elementKey] ?? 3;
  const modalityScore = MODALITY_MATRIX[modalityKey] ?? 3;
  const polarityBonus = POLARITY_BONUS[polarityKey] ?? 0;

  const raw = elementScore * 0.5 + modalityScore * 0.35 + polarityBonus;
  const scaled = Math.round((raw / 4.4) * 100);

  const evidence = [
    `${aSign} (${aEl}/${aMod}/${aPol}) ↔ ${bSign} (${bEl}/${bMod}/${bPol})`,
    `Element: ${elementScore}/5, Modality: ${modalityScore}/5, Polarite: +${polarityBonus}`,
  ];

  return { raw, scaled, evidence };
}

// ─── Compatibility Composer (40/30/30) ─────────────────────────────────────────

const DOMAIN_WEIGHTS = {
  pythagorean: 0.40,
  chaldean: 0.30,
  astrology: 0.30,
} as const;

export function computeCompatibility(
  aName: string,
  aSurname: string,
  aBirth: BirthInput,
  bName: string,
  bSurname: string,
  bBirth: BirthInput
): CompatibilityResult {
  const pythagorean = computePythagorean(aName, aSurname, aBirth, bName, bSurname, bBirth);
  const chaldean = computeChaldean(aName, aSurname, bName, bSurname);
  const astrology = computeAstrology(aBirth, bBirth);

  const score = Math.round(
    pythagorean.scaled * DOMAIN_WEIGHTS.pythagorean +
    chaldean.scaled * DOMAIN_WEIGHTS.chaldean +
    astrology.scaled * DOMAIN_WEIGHTS.astrology
  );

  const explanation = generateExplanation(pythagorean, chaldean, astrology);

  return {
    score,
    pythagorean,
    chaldean,
    astrology,
    explanation,
    version: ALGORITHM_VERSION,
  };
}

// ─── Explanation Engine ────────────────────────────────────────────────────────

function generateExplanation(
  pyth: DomainScore,
  chald: DomainScore,
  ast: DomainScore
): ExplanationResult {
  const strengths: string[] = [];
  const tensions: string[] = [];

  if (pyth.scaled >= 70) {
    strengths.push("Sayısal uyumunuz güçlü — temel titreşimleriniz uyumlu.");
  } else if (pyth.scaled <= 40) {
    tensions.push("Sayısal titreşimleriniz farklı; bu zenginlik de katabilir, çatışma da.");
  }

  if (chald.scaled >= 70) {
    strengths.push("Gezegensel yakınlığınız yüksek — karmik bağlarınız olumlu.");
  } else if (chald.scaled <= 40) {
    tensions.push("Gezegensel alanlarınızda zıtlık var; bu bir ders enerjisi taşıyor.");
  }

  if (ast.scaled >= 70) {
    strengths.push("Burç uyumunuz güçlü — element ve modalityochenriniz destekleyici.");
  } else if (ast.scaled <= 40) {
    tensions.push("Burç elementleriniz farklı; bu hem büyüme hem de uyum gerektirir.");
  }

  if (strengths.length === 0) strengths.push("Dengeli bir potansiyeliniz var.");
  if (tensions.length === 0) tensions.push("Belirgin bir gerilim alanı görünmüyor.");

  const avg = (pyth.scaled + chald.scaled + ast.scaled) / 3;
  let summary: string;
  if (avg >= 75) {
    summary = "Güçlü uyum: Sayılarınız ve burçlarınız birbirini destekliyor.";
  } else if (avg >= 50) {
    summary = "Dengeli uyum: Ortak noktalarınız var, büyüme alanlarınız da mevcut.";
  } else {
    summary = "Farklı enerjiler: Bu ilişki zorlayıcı ama dönüştürücü olabilir.";
  }

  return { strengths, tensions, summary };
}

// ─── Daily Guidance Engine ─────────────────────────────────────────────────────

export function personalYear(birth: BirthInput, now: Date): number {
  return reduceNumber(
    reduceNumber(birth.month) + reduceNumber(birth.day) + reduceNumber(now.getFullYear())
  );
}

export function personalMonth(birth: BirthInput, now: Date): number {
  return reduceNumber(personalYear(birth, now) + now.getMonth() + 1);
}

export function personalDay(birth: BirthInput, now: Date): number {
  return reduceNumber(personalMonth(birth, now) + now.getDate());
}

// ─── Backward Compatibility Adapter ────────────────────────────────────────────

const COMPAT: Record<string, string> = {
  "1-1": "İki lider bir arada: Güçlü ama egolu. Saygı duydukça yükselirsiniz.",
  "1-2": "Lider ve destekçi: Doğal bir denge. 2'nin inceliği 1'in hızını yumuşatır.",
  "1-3": "Yaratıcı kıvılcım: Birlikte üretir, eğlenirsiniz.",
  "1-4": "Ateş ve toprak: Biri uçar, biri sağlamlaştırır. Sabırla harika iş çıkarır.",
  "1-5": "Macera ikilisi: Sıkılmak yok ama istikrar zor olabilir.",
  "1-6": "Koruyucu kalp: 6'nın şefkati 1'in egosunu yatıştırır.",
  "1-7": "Akıl ve irade: Derin bir saygı ilişkisi, ama mesafe olabilir.",
  "1-8": "Güçlü ikili: İkisi de başarı ister. Ortak hedefte ölümsüz ortaklık.",
  "1-9": "Hayal ve gerçek: 9'un idealizmi 1'in pratikliğiyle tamamlanır.",
  "2-2": "İkiz ruhlar: Anlayış tam, ama karar almak zorlaşabilir.",
  "2-3": "Uyum ve neşe: Sosyal, dengeli, kıskançlık az.",
  "2-4": "Güven ikilisi: İkisi de sağlamlık sever. Çok uyumlu.",
  "2-5": "Sakin ve fırtına: 5'in hareketi 2'yi yorabilir; denge şart.",
  "2-6": "Sevgi dolu yuva: İkisi de duygusal zeka yüksek. Aile kurabilir.",
  "2-7": "Ruhani bağ: İç dünyanız ortak, dışa kapalı olabilirsiniz.",
  "2-8": "Hassas ve hırslı: 8'in sertliği 2'yi incitebilir, iletişim şart.",
  "2-9": "Uyumlu idealizm: Birlikte dünyaya fayda sağlarsınız.",
  "3-3": "Enerji patlaması: Harika vakit, ama sorumluluklar ihmal edilir.",
  "3-4": "Neşe ve düzen: 4, 3'ün kanatlarını sabitler; çift iyi.",
  "3-5": "Eğlence çılgınlığı: İkisi de özgürlük sever. Heyecan yüksek.",
  "3-6": "Sanat ve şefkat: Yaratıcı ve duygusal olarak zengin birliktelik.",
  "3-7": "Işıltı ve gölge: 7'nin derinliği 3'ü büyüler.",
  "3-8": "Parlak başarı: 3'ün cazibesi 8'in gücüyle birleşince yol açılır.",
  "3-9": "Yaratıcı idealizm: İkisi de hayal kurar, birlikte çok üretirler.",
  "4-4": "Sağlam kale: İstikrarlı, güvenilir ama biraz sıkıcı olabilir.",
  "4-5": "Düzen ve özgürlük: 5 değişmeyi sever, 4 düzeni. Anlaşılabilir.",
  "4-6": "Aile direği: İkisi de sorumluluk sever. Klasik ve güçlü bağ.",
  "4-7": "Bilge emek: İkisi de ciddi ve çalışkan. Derin saygı.",
  "4-8": "İmparatorluk: İkisi de başarı odaklı. Birlikte zirveye.",
  "4-9": "Pratik ve ideal: 9 hayal kurar, 4 gerçekleştirir. Tamamlayıcı.",
  "5-5": "Özgürlük rüzgarı: Heyecanlı ama kök salmak zor.",
  "5-6": "Macera ve yuva: 5'i yuvaya bağlayan 6 olabilir.",
  "5-7": "Keşif ikilisi: İkisi de arayışta. Ruhani bağ kurabilir.",
  "5-8": "Risk ve güç: İkisi de cesur. Büyük işler peşinde.",
  "5-9": "Renkli idealizm: Birlikte dünyayı gezer, hayal kurar.",
  "6-6": "Şefkat denizi: Aşırı fedakarlık dengesizlik yaratabilir.",
  "6-7": "Yuva ve inziva: 7'nin yalnızlığı 6'nın ilgisiyle yumuşar.",
  "6-8": "Koruma ve güç: 8 kazanır, 6 korur. Güçlü aile kurar.",
  "6-9": "İkisi de verir: Birlikte dünyaya hizmet ederler. Yüce bağ.",
  "7-7": "Derin buluşma: İkisi de gizemli. Ruh eşi olabilirler.",
  "7-8": "Sezgi ve strateji: 7'nin görüsü 8'in gücünü yönlendirir.",
  "7-9": "Bilgelik ve ideal: Derin felsefi sohbetlerle dolu.",
  "8-8": "Güç savaşı: İkisi de patron. Anlaşırlarsa imparatorluk kurar.",
  "8-9": "Güç ve cömertlik: 9, 8'in servetine anlam katar.",
  "9-9": "Yüce ruhlar: İkisi de insanlığı sever. Ruhani birliktelik.",
  "11-2": "Usta sezgi: Işığınız birbirinizde yansır.",
  "11-4": "Vizyon ve emek: 4, 11'in rüyasını bina yapar.",
  "22-4": "Usta inşaatçılar: Dünyayı değiştirebilirler.",
  "22-8": "Usta ve güç: Büyük ölçekli ortaklık potansiyeli.",
  "11-11": "Çifte ilham: Yüksek titreşim, dikkatli denge gerekir.",
};

function keyOf(a: number, b: number): string {
  const master = (n: number) => (n === 11 || n === 22 ? n : reduceNumber(n));
  const x = master(a);
  const y = master(b);
  const first = Math.min(x, y);
  const second = Math.max(x, y);
  return `${first}-${second}`;
}

export function calculateNumerology(
  name: string,
  surname: string,
  birth: BirthInput
): NumerologyProfile {
  const full = name + surname;
  const pisagorHam = sumLetters(full, PISAGOR);
  const keldaniHam = sumLetters(full, KELDANI);
  const dateSum = birthDigits(birth).reduce((s, d) => s + d, 0);

  const ruhHam = sumLetters(vowelsOnly(full), PISAGOR);
  const kisilikHam = sumLetters(consonantsOnly(full), PISAGOR);

  return {
    pisagor: reduceNumber(pisagorHam),
    pisagorHam,
    keldani: reduceNumber(keldaniHam),
    keldaniHam,
    yasamYolu: lifePathThreeCycle(birth),
    kader: reduceNumber(pisagorHam),
    ruhDurtusu: reduceNumber(ruhHam),
    kisilik: reduceNumber(kisilikHam),
    tamUyumSkoru: 0,
  };
}

/**
 * Backward-compatible score — returns 0-100 integer.
 * Use computeCompatibility() for full breakdown.
 */
export function compatibilityScore(a: NumerologyProfile, b: NumerologyProfile): number {
  const keys = [
    keyOf(a.yasamYolu, b.yasamYolu),
    keyOf(a.pisagor, b.pisagor),
    keyOf(a.kader, b.kader),
    keyOf(a.ruhDurtusu, b.ruhDurtusu),
  ];

  let score = 60;
  for (const k of keys) {
    if (k === "11-2" || k === "22-4" || k === "22-8") score += 8;
    else if (COMPAT[k]) score += 6;
    else if (k.startsWith("1-")) score += 2;
  }

  const [l1, l2] = keys.map((k) => k.split("-").map(Number));
  if (l1[0] === l1[1] && l2[0] === l2[1]) score += 4;
  if (l1[0] === l1[1]) score += 3;
  if (l2[0] === l2[1]) score += 3;

  return Math.min(100, Math.max(0, score));
}

export function compatibilityNote(a: number, b: number): string {
  return COMPAT[keyOf(a, b)] || "Sayılarınız birbirini tamamlayıcı bir potansiyel taşıyor.";
}
