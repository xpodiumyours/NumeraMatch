import {
  calculateNumerology,
  zodiacSign,
  compatibilityScore,
  compatibilityNote,
  reduceNumber,
  normalize,
} from "./numerology";
import { dailyMessage } from "./meanings";

describe("numeroloji motoru", () => {
  const ali = calculateNumerology("Ali", "Kaya", { day: 1, month: 1, year: 2000 });

  test("Ali Pisagor 6", () => expect(ali.pisagor).toBe(6));
  test("Ali Keldani 1", () => expect(ali.keldani).toBe(1));
  test("Ali Yaşam Yolu 4", () => expect(ali.yasamYolu).toBe(4));
  test("Ali Kader 6", () => expect(ali.kader).toBe(6));

  const ayse = calculateNumerology("Ayşe", "Yılmaz", { day: 14, month: 8, year: 1990 });
  test("Ayşe Pisagor 1", () => expect(ayse.pisagor).toBe(1));
  test("Ayşe Yaşam Yolu 5", () => expect(ayse.yasamYolu).toBe(5));
  test("Ayşe Ruh Dürtüsü 7", () => expect(ayse.ruhDurtusu).toBe(7));
  test("Ayşe burcu Aslan", () => expect(zodiacSign({ day: 14, month: 8, year: 1990 })).toBe("Aslan"));

  test("Usta sayı 22 korunur", () => expect(reduceNumber(22)).toBe(22));
  test("Usta sayı 11 korunur", () => expect(reduceNumber(11)).toBe(11));
  test("55 indirgeme 1", () => expect(reduceNumber(55)).toBe(1));
  test("Türkçe normalize", () => expect(normalize("ŞÜKRÜ")).toBe("sukru"));

  test("Kova sınırı", () => expect(zodiacSign({ day: 21, month: 1, year: 2000 })).toBe("Kova"));
  test("Oğlak sınırı", () => expect(zodiacSign({ day: 22, month: 12, year: 2000 })).toBe("Oğlak"));
  test("Balık sınırı", () => expect(zodiacSign({ day: 20, month: 2, year: 2000 })).toBe("Balık"));

  test("Uyum skoru 0-100 arası", () => {
    const score = compatibilityScore(ali, ayse);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  test("Uyum notu dolu", () => {
    expect(compatibilityNote(ali.pisagor, ayse.pisagor).length).toBeGreaterThan(0);
  });

  test("Günlük mesaj dolu ve deterministik", () => {
    const daily = dailyMessage(ali.yasamYolu, "Koç");
    expect(daily.length).toBeGreaterThan(10);
    expect(dailyMessage(ali.yasamYolu, "Koç")).toBe(daily);
  });

  const mehmet = calculateNumerology("Mehmet", "Demir", { day: 22, month: 11, year: 1985 });
  test("Mehmet usta sayı 11", () => expect(mehmet.yasamYolu).toBe(11));
});
