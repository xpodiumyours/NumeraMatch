import AsyncStorage from "@react-native-async-storage/async-storage";
import { calculateNumerology, zodiacSign, NumerologyProfile, compatibilityScore, compatibilityNote, computeCompatibility } from "../engine/numerology";
import { dailyMessage } from "../engine/meanings";

export interface Person {
  uid: string;
  name: string;
  surname: string;
  age: number;
  birth: { day: number; month: number; year: number };
  bio: string;
  zodiac: string;
  numerology: NumerologyProfile;
  photos: string[];
  premium: boolean;
  distance: string;
  daily: string;
  genderIdentity?: "kadın" | "erkek" | "diger" | "belirtmek_istemiyorum";
  interestedIn?: "kadın" | "erkek" | "fark_etmez";
}

export interface UserProfile {
  uid: string;
  name: string;
  surname: string;
  email: string;
  birth: { day: number; month: number; year: number };
  zodiac: string;
  numerology: NumerologyProfile;
  premium: boolean;
  ageVerified?: boolean;
  genderIdentity?: "kadın" | "erkek" | "diger" | "belirtmek_istemiyorum";
  interestedIn?: "kadın" | "erkek" | "fark_etmez";
}

export interface ReportEntry {
  userId: string;
  reason: string;
  at: number;
}

export interface ChatMessage {
  id: string;
  from: string;
  text: string;
  at: number;
}

export interface Match {
  id: string;
  person: Person;
  score: number;
  note: string;
  chat: ChatMessage[];
}

const FIRST = ["Elif", "Zeynep", "Mert", "Deniz", "Selim", "Ece", "Kaan", "Leyla", "Baran", "Selin", "Emre", "Nil", "Ozan", "Derya", "Kerem", "Aylin"];
const LAST = ["Yılmaz", "Kaya", "Demir", "Şahin", "Çelik", "Arslan", "Doğan", "Aydın", "Kurt", "Öztürk"];
const BIOS = [
  "Kahve, kitap ve uzun sohbetler. Hayatın anlamını arıyorum.",
  "Dağ yürüyüşleri ve yıldız gözlemi. Doğa bana huzur verir.",
  "Müzik yapmayı ve yeni tatlar keşfetmeyi seviyorum.",
  "Gülümsemesi bol, kalbi hep genç biri.",
  "Sabahları koşu, akşamları iyi bir film.",
  "Sanat ve felsefe üzerine sohbetleri çok severim.",
];

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const uid2rand = new Map<string, number>();

function randFor(uid: string): number {
  if (!uid2rand.has(uid)) {
    let h = 0;
    for (let i = 0; i < uid.length; i++) h = (h * 31 + uid.charCodeAt(i)) % 997;
    uid2rand.set(uid, h + 7);
  }
  return uid2rand.get(uid)!;
}

function makePerson(uid: string, birthSeed: number): Person {
  const rand = seededRandom(uid.length * 13 + birthSeed * 7 + 3);
  const day = 1 + Math.floor(rand() * 28);
  const month = 1 + Math.floor(rand() * 12);
  const year = 1988 + Math.floor(rand() * 14);
  const name = FIRST[Math.floor(rand() * FIRST.length)];
  const surname = LAST[Math.floor(rand() * LAST.length)];
  const bio = BIOS[Math.floor(rand() * BIOS.length)];
  const birth = { day, month, year };
  const numerology = calculateNumerology(name, surname, birth);
  const age = new Date().getFullYear() - year;
  return {
    uid,
    name,
    surname,
    age,
    birth,
    bio,
    zodiac: zodiacSign(birth),
    numerology,
    photos: [],
    premium: rand() > 0.8,
    distance: `${2 + Math.floor(rand() * 40)} km`,
    daily: "",
  };
}

const MOCK_USERS: Person[] = Array.from({ length: 20 }, (_, i) => makePerson(`mock-${i}`, i * 3 + 1));

const ME: UserProfile = {
  uid: "me",
  name: "Numera",
  surname: "Match",
  email: "sen@numeramatch.app",
  birth: { day: 14, month: 8, year: 1990 },
  zodiac: zodiacSign({ day: 14, month: 8, year: 1990 }),
  numerology: calculateNumerology("Numera", "Match", { day: 14, month: 8, year: 1990 }),
  premium: false,
};

const STORAGE_KEYS = {
  user: "nm_user",
  matches: "nm_matches",
  likes: "nm_likes",
  seen: "nm_seen",
  premium: "nm_premium",
  blocks: "nm_blocks",
  reports: "nm_reports",
};

let matchesCache: Match[] | null = null;

function delay(ms = 400) {
  return new Promise((res) => setTimeout(res, ms));
}

export const mockBackend = {
  async register(email: string, password: string, name: string, surname: string, birth: { day: number; month: number; year: number }) {
    await delay(600);
    const profile: UserProfile = {
      uid: `user_${Date.now()}`,
      name,
      surname,
      email,
      birth,
      zodiac: zodiacSign(birth),
      numerology: calculateNumerology(name, surname, birth),
      premium: false,
    };
    await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(profile));
    await AsyncStorage.removeItem(STORAGE_KEYS.matches);
    return profile;
  },

  async login(email: string) {
    await delay(600);
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.user);
    if (raw) return JSON.parse(raw) as UserProfile;
    const profile: UserProfile = { ...ME, email };
    await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(profile));
    return profile;
  },

  async logout() {
    await AsyncStorage.removeItem(STORAGE_KEYS.user);
  },

  async getProfile(): Promise<UserProfile | null> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.user);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  },

  async updatePremium(premium: boolean) {
    const profile = await this.getProfile();
    if (!profile) return;
    profile.premium = premium;
    await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(profile));
  },

  async setAgeVerified() {
    const profile = await this.getProfile();
    if (!profile) return;
    profile.ageVerified = true;
    await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(profile));
  },

  async getCandidates(limitN = 10): Promise<Person[]> {
    await delay();
    const profile = await this.getProfile();
    const seenRaw = await AsyncStorage.getItem(STORAGE_KEYS.seen);
    const seen = new Set<string>(seenRaw ? JSON.parse(seenRaw) : []);
    const blocksRaw = await AsyncStorage.getItem(STORAGE_KEYS.blocks);
    const blocks = new Set<string>(blocksRaw ? JSON.parse(blocksRaw) : []);
    const candidates = MOCK_USERS.filter((u) => !seen.has(u.uid) && !blocks.has(u.uid))
      .slice(0, limitN)
      .map((u) => ({
        ...u,
        daily: profile ? dailyMessage(profile.numerology.yasamYolu, profile.zodiac) : u.daily,
      }));
    return candidates;
  },

  async like(uid: string): Promise<number | null> {
    await delay(300);
    const likesRaw = await AsyncStorage.getItem(STORAGE_KEYS.likes);
    const likes: string[] = likesRaw ? JSON.parse(likesRaw) : [];
    likes.push(uid);
    await AsyncStorage.setItem(STORAGE_KEYS.likes, JSON.stringify(likes));

    const seenRaw = await AsyncStorage.getItem(STORAGE_KEYS.seen);
    const seen: string[] = seenRaw ? JSON.parse(seenRaw) : [];
    seen.push(uid);
    await AsyncStorage.setItem(STORAGE_KEYS.seen, JSON.stringify(seen));

    const rand = randFor(uid);
    const isMatch = rand % 2 === 0;
    if (isMatch) {
      const person = MOCK_USERS.find((u) => u.uid === uid);
      const profile = await this.getProfile();
      if (person && profile) {
        const result = computeCompatibility(
          profile.name, profile.surname, profile.birth,
          person.name, person.surname, person.birth
        );
        const note = result.explanation.summary;
        const match: Match = {
          id: `m_${uid}`,
          person,
          score: result.score,
          note,
          chat: [
            {
              id: "1",
              from: uid,
              text: `Merhaba! Sayılarımız ${result.score} uyum gösteriyor ✨ Sayılarımız konuşsun bakalım.`,
              at: Date.now(),
            },
          ],
        };
        const existing = (matchesCache || []).filter((m) => m.id !== match.id);
        matchesCache = [match, ...existing];
        await AsyncStorage.setItem(STORAGE_KEYS.matches, JSON.stringify(matchesCache));
        return result.score;
      }
    }
    return null;
  },

  async pass(uid: string) {
    await delay(200);
    const seenRaw = await AsyncStorage.getItem(STORAGE_KEYS.seen);
    const seen: string[] = seenRaw ? JSON.parse(seenRaw) : [];
    seen.push(uid);
    await AsyncStorage.setItem(STORAGE_KEYS.seen, JSON.stringify(seen));
  },

  async getMatches(): Promise<Match[]> {
    await delay();
    if (matchesCache) return matchesCache;
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.matches);
    matchesCache = raw ? (JSON.parse(raw) as Match[]) : [];
    return matchesCache;
  },

  async sendMessage(matchId: string, text: string) {
    await delay(200);
    const matches = await this.getMatches();
    const m = matches.find((x) => x.id === matchId);
    if (!m) return;
    m.chat.push({ id: String(Date.now()), from: "me", text, at: Date.now() });
    matchesCache = matches;
    await AsyncStorage.setItem(STORAGE_KEYS.matches, JSON.stringify(matches));
  },

  async getDailyMessage(): Promise<string> {
    const profile = await this.getProfile();
    if (!profile) return "";
    return dailyMessage(profile.numerology.yasamYolu, profile.zodiac);
  },

  async blockUser(userId: string) {
    const blocksRaw = await AsyncStorage.getItem(STORAGE_KEYS.blocks);
    const blocks: string[] = blocksRaw ? JSON.parse(blocksRaw) : [];
    if (!blocks.includes(userId)) blocks.push(userId);
    await AsyncStorage.setItem(STORAGE_KEYS.blocks, JSON.stringify(blocks));

    const seenRaw = await AsyncStorage.getItem(STORAGE_KEYS.seen);
    const seen: string[] = seenRaw ? JSON.parse(seenRaw) : [];
    if (!seen.includes(userId)) seen.push(userId);
    await AsyncStorage.setItem(STORAGE_KEYS.seen, JSON.stringify(seen));

    const matches = await this.getMatches();
    matchesCache = matches.filter((m) => m.person.uid !== userId);
    await AsyncStorage.setItem(STORAGE_KEYS.matches, JSON.stringify(matchesCache));
  },

  async reportUser(userId: string, reason: string) {
    const reportsRaw = await AsyncStorage.getItem(STORAGE_KEYS.reports);
    const reports: ReportEntry[] = reportsRaw ? JSON.parse(reportsRaw) : [];
    reports.push({ userId, reason, at: Date.now() });
    await AsyncStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(reports));
  },

  async deleteAccount() {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.user,
      STORAGE_KEYS.matches,
      STORAGE_KEYS.likes,
      STORAGE_KEYS.seen,
      STORAGE_KEYS.premium,
      STORAGE_KEYS.blocks,
      STORAGE_KEYS.reports,
    ]);
    matchesCache = null;
  },
};

export type MockBackend = typeof mockBackend;