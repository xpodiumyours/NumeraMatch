export const PISAGOR: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8, i: 9, j: 1, k: 2, l: 3, m: 4,
  n: 5, o: 6, p: 7, q: 8, r: 9, s: 1, t: 2, u: 3, v: 4, w: 5, x: 6, y: 7, z: 8,
};

export const KELDANI: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 8, g: 3, h: 5, i: 1, j: 1, k: 2, l: 3, m: 4,
  n: 5, o: 7, p: 8, q: 1, r: 2, s: 3, t: 4, u: 6, v: 6, w: 6, x: 5, y: 1, z: 7,
};

const VOWELS = "aeiou";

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
    let sum = 0;
    while (num > 0) {
      sum += num % 10;
      num = Math.floor(num / 10);
    }
    num = sum;
  }
  return num;
}

function sumLetters(text: string, chart: Record<string, number>): number {
  const normalized = normalize(text);
  let sum = 0;
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    sum += chart[ch] || 0;
  }
  return sum;
}

function vowelsOnly(text: string): string {
  const normalized = normalize(text);
  let result = "";
  for (let i = 0; i < normalized.length; i++) {
    const c = normalized[i];
    if (VOWELS.includes(c)) result += c;
  }
  return result;
}

function consonantsOnly(text: string): string {
  const normalized = normalize(text);
  let result = "";
  for (let i = 0; i < normalized.length; i++) {
    const c = normalized[i];
    if (!VOWELS.includes(c)) result += c;
  }
  return result;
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

export interface BirthInput {
  day: number;
  month: number;
  year: number;
}

export function birthDigits({ day, month, year }: BirthInput): number[] {
  const dateStr = String(day) + String(month) + String(year);
  const digits: number[] = [];
  for (let i = 0; i < dateStr.length; i++) {
    digits.push(Number(dateStr[i]));
  }
  return digits;
}

export function calculateNumerology(
  name: string,
  surname: string,
  birth: BirthInput
): NumerologyProfile {
  const full = name + surname;
  const pisagorHam = sumLetters(full, PISAGOR);
  const keldaniHam = sumLetters(full, KELDANI);
  
  const dateDigits = birthDigits(birth);
  let dateSum = 0;
  for (let i = 0; i < dateDigits.length; i++) {
    dateSum += dateDigits[i];
  }

  const vowelsStr = vowelsOnly(full);
  const consonantsStr = consonantsOnly(full);
  const ruhHam = sumLetters(vowelsStr, PISAGOR);
  const kisilikHam = sumLetters(consonantsStr, PISAGOR);

  return {
    pisagor: reduceNumber(pisagorHam),
    pisagorHam,
    keldani: reduceNumber(keldaniHam),
    keldaniHam,
    yasamYolu: reduceNumber(dateSum),
    kader: reduceNumber(pisagorHam),
    ruhDurtusu: reduceNumber(ruhHam),
    kisilik: reduceNumber(kisilikHam),
    tamUyumSkoru: 0,
  };
}

export function zodiacSign(birth: BirthInput): string {
  const { day, month } = birth;
  if ((month === 3 && day >= 21) || (month === 4 && day <= 20)) return "Koç";
  if ((month === 4 && day >= 21) || (month === 5 && day <= 21)) return "Boğa";
  if ((month === 5 && day >= 22) || (month === 6 && day <= 21)) return "İkizler";
  if ((month === 6 && day >= 22) || (month === 7 && day <= 22)) return "Yengeç";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Aslan";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Başak";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 23)) return "Terazi";
  if ((month === 10 && day >= 24) || (month === 11 && day <= 22)) return "Akrep";
  if ((month === 11 && day >= 23) || (month === 12 && day <= 21)) return "Yay";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 20)) return "Oğlak";
  if ((month === 1 && day >= 21) || (month === 2 && day <= 19)) return "Kova";
  return "Balık";
}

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

  let sameCount = 0;
  for (const k of keys) {
    const parts = k.split("-");
    if (parts[0] === parts[1]) sameCount++;
  }
  
  if (sameCount >= 2) score += 4;
  if (sameCount >= 1) score += 3 * sameCount;

  return Math.min(100, Math.max(0, score));
}

export function compatibilityNote(a: number, b: number): string {
  return COMPAT[keyOf(a, b)] || "Sayılarınız birbirini tamamlayıcı bir potansiyel taşıyor.";
}