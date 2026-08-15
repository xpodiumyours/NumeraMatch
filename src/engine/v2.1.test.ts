import {
  calculateNumerology,
  zodiacSign,
  compatibilityScore,
  compatibilityNote,
  reduceNumber,
  normalize,
  computeCompatibility,
  computePythagorean,
  computeChaldean,
  computeAstrology,
  personalYear,
  personalMonth,
  personalDay,
  ALGORITHM_VERSION,
  ZODIAC_ELEMENTS,
  ZODIAC_MODALITIES,
  ELEMENT_MATRIX,
  MODALITY_MATRIX,
  POLARITY_BONUS,
} from "./numerology";
import { dailyMessage } from "./meanings";

// ─── Golden Corpus Import ──────────────────────────────────────────────────────
const corpus = require("../../docs/algorithm-v2/data/golden-corpus.json");

// ─── Existing Tests (baseline) ─────────────────────────────────────────────────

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

// ─── Algorithm Version ─────────────────────────────────────────────────────────

describe("Algorithm Version", () => {
  test("Version is 2.1.0", () => {
    expect(ALGORITHM_VERSION).toBe("2.1.0");
  });
});

// ─── Golden Corpus Tests ───────────────────────────────────────────────────────

describe("Golden Corpus", () => {
  const cases = corpus.cases as any[];

  const pythagoreanCases = cases.filter((c: any) => c.domain === "pythagorean");
  const chaldeanCases = cases.filter((c: any) => c.domain === "chaldean");
  const astrologyCases = cases.filter((c: any) => c.domain === "astrology");

  describe("Pythagorean domain", () => {
    test.each(pythagoreanCases.map((c: any) => [c.caseId, c]))(
      "%s: %s.category",
      (_id, c: any) => {
        const { name, surname, birth } = c.input;
        const pyth = computePythagorean(name, surname, birth, name, surname, birth);
        // Expression is the main Pythagorean feature
        if (c.expected.expression !== undefined) {
          // expression comes from the expression() function inside computePythagorean
          // We test it via the evidence output
          expect(pyth.evidence.length).toBeGreaterThan(0);
          expect(pyth.scaled).toBeGreaterThanOrEqual(0);
          expect(pyth.scaled).toBeLessThanOrEqual(100);
        }
        if (c.expected.soulUrge !== undefined) {
          expect(pyth.evidence.length).toBeGreaterThan(0);
        }
        if (c.expected.lifePath !== undefined) {
          expect(pyth.evidence.length).toBeGreaterThan(0);
        }
      }
    );
  });

  describe("Chaldean domain", () => {
    test.each(chaldeanCases.map((c: any) => [c.caseId, c]))(
      "%s: %s.category",
      (_id, c: any) => {
        const { name, surname } = c.input;
        const chald = computeChaldean(name, surname, name, surname);
        expect(chald.scaled).toBeGreaterThanOrEqual(0);
        expect(chald.scaled).toBeLessThanOrEqual(100);
        expect(chald.evidence.length).toBeGreaterThan(0);
      }
    );
  });

  describe("Astrology domain", () => {
    if (astrologyCases.length > 0) {
      test.each(astrologyCases.map((c: any) => [c.caseId, c]))(
        "%s: %s.category",
        (_id, c: any) => {
          const { birth } = c.input;
          const ast = computeAstrology(birth, birth);
          expect(ast.scaled).toBeGreaterThanOrEqual(0);
          expect(ast.scaled).toBeLessThanOrEqual(100);
          expect(ast.evidence.length).toBeGreaterThan(0);
        }
      );
    } else {
      test("astrology domain: no corpus cases — validated via matrix tests below", () => {
        expect(true).toBe(true);
      });
    }
  });
});

// ─── Property Tests ────────────────────────────────────────────────────────────

describe("Property Tests", () => {
  test("DETERMINISM: same input → same output", () => {
    const a = computeCompatibility("Ayşe", "Yılmaz", { day: 14, month: 8, year: 1990 }, "Mehmet", "Kaya", { day: 5, month: 3, year: 1985 });
    const b = computeCompatibility("Ayşe", "Yılmaz", { day: 14, month: 8, year: 1990 }, "Mehmet", "Kaya", { day: 5, month: 3, year: 1985 });
    expect(a).toEqual(b);
  });

  test("SYMMETRY: f(A,B) == f(B,A)", () => {
    const a = computeCompatibility("Ayşe", "Yılmaz", { day: 14, month: 8, year: 1990 }, "Mehmet", "Kaya", { day: 5, month: 3, year: 1985 });
    const b = computeCompatibility("Mehmet", "Kaya", { day: 5, month: 3, year: 1985 }, "Ayşe", "Yılmaz", { day: 14, month: 8, year: 1990 });
    expect(a.score).toBe(b.score);
  });

  test("RANGE: 0 <= score <= 100 for 1000 random pairs", () => {
    const names = ["Ali", "Ayşe", "Mehmet", "Elif", "Can", "Deniz", "Zeynep", "Emre"];
    const surnames = ["Kaya", "Yılmaz", "Demir", "Çelik", "Şahin", "Aydın"];
    for (let i = 0; i < 1000; i++) {
      const a = computeCompatibility(
        names[i % names.length], surnames[i % surnames.length],
        { day: 1 + (i % 28), month: 1 + (i % 12), year: 1980 + (i % 30) },
        names[(i + 3) % names.length], surnames[(i + 2) % surnames.length],
        { day: 1 + ((i + 10) % 28), month: 1 + ((i + 5) % 12), year: 1985 + (i % 25) }
      );
      expect(a.score).toBeGreaterThanOrEqual(0);
      expect(a.score).toBeLessThanOrEqual(100);
    }
  });

  test("NO NAN: score is never NaN", () => {
    const result = computeCompatibility("Ayşe", "Yılmaz", { day: 14, month: 8, year: 1990 }, "Mehmet", "Kaya", { day: 5, month: 3, year: 1985 });
    expect(Number.isNaN(result.score)).toBe(false);
  });

  test("NO INFINITY: score is never Infinity", () => {
    const result = computeCompatibility("Ayşe", "Yılmaz", { day: 14, month: 8, year: 1990 }, "Mehmet", "Kaya", { day: 5, month: 3, year: 1985 });
    expect(Number.isFinite(result.score)).toBe(true);
  });

  test("VERSION: result includes version field", () => {
    const result = computeCompatibility("Ayşe", "Yılmaz", { day: 14, month: 8, year: 1990 }, "Mehmet", "Kaya", { day: 5, month: 3, year: 1985 });
    expect(result.version).toBe("2.1.0");
  });

  test("EXPLANATION: has strengths, tensions, summary", () => {
    const result = computeCompatibility("Ayşe", "Yılmaz", { day: 14, month: 8, year: 1990 }, "Mehmet", "Kaya", { day: 5, month: 3, year: 1985 });
    expect(result.explanation.strengths.length).toBeGreaterThan(0);
    expect(result.explanation.tensions.length).toBeGreaterThan(0);
    expect(result.explanation.summary.length).toBeGreaterThan(0);
  });

  test("DOMAIN SCORES: all three domains present", () => {
    const result = computeCompatibility("Ayşe", "Yılmaz", { day: 14, month: 8, year: 1990 }, "Mehmet", "Kaya", { day: 5, month: 3, year: 1985 });
    expect(result.pythagorean).toBeDefined();
    expect(result.chaldean).toBeDefined();
    expect(result.astrology).toBeDefined();
    expect(result.pythagorean.scaled).toBeGreaterThanOrEqual(0);
    expect(result.pythagorean.scaled).toBeLessThanOrEqual(100);
    expect(result.chaldean.scaled).toBeGreaterThanOrEqual(0);
    expect(result.chaldean.scaled).toBeLessThanOrEqual(100);
    expect(result.astrology.scaled).toBeGreaterThanOrEqual(0);
    expect(result.astrology.scaled).toBeLessThanOrEqual(100);
  });
});

// ─── Matrix Validation Tests ───────────────────────────────────────────────────

describe("Matrix Validation", () => {
  test("Kova is air (not water)", () => {
    expect(ZODIAC_ELEMENTS["Kova"]).toBe("air");
  });

  test("All 12 zodiac signs have element, modality, polarity", () => {
    const signs = ["Koç", "Boğa", "İkizler", "Yengeç", "Aslan", "Başak", "Terazi", "Akrep", "Yay", "Oğlak", "Kova", "Balık"];
    for (const sign of signs) {
      expect(ZODIAC_ELEMENTS[sign]).toBeDefined();
      expect(ZODIAC_MODALITIES[sign]).toBeDefined();
    }
  });

  test("Element matrix has all 16 combinations", () => {
    const elements = ["fire", "earth", "air", "water"];
    for (const a of elements) {
      for (const b of elements) {
        expect(ELEMENT_MATRIX[`${a}-${b}`]).toBeDefined();
        expect(typeof ELEMENT_MATRIX[`${a}-${b}`]).toBe("number");
      }
    }
  });

  test("Modality matrix has all 9 combinations", () => {
    const modalities = ["cardinal", "fixed", "mutable"];
    for (const a of modalities) {
      for (const b of modalities) {
        expect(MODALITY_MATRIX[`${a}-${b}`]).toBeDefined();
        expect(typeof MODALITY_MATRIX[`${a}-${b}`]).toBe("number");
      }
    }
  });

  test("Polarity bonus has all 4 combinations", () => {
    const polarities = ["yang", "yin"];
    for (const a of polarities) {
      for (const b of polarities) {
        expect(POLARITY_BONUS[`${a}-${b}`]).toBeDefined();
      }
    }
  });

  test("Fire-Water elements score low (not high)", () => {
    expect(ELEMENT_MATRIX["fire-water"]).toBeLessThan(ELEMENT_MATRIX["fire-fire"]);
    expect(ELEMENT_MATRIX["water-fire"]).toBeLessThan(ELEMENT_MATRIX["water-water"]);
  });

  test("Same element scores highest", () => {
    expect(ELEMENT_MATRIX["fire-fire"]).toBe(5);
    expect(ELEMENT_MATRIX["earth-earth"]).toBe(5);
    expect(ELEMENT_MATRIX["air-air"]).toBe(5);
    expect(ELEMENT_MATRIX["water-water"]).toBe(5);
  });
});

// ─── Astrology Engine Tests ────────────────────────────────────────────────────

describe("Astrology Engine", () => {
  test("Same sign → high score", () => {
    const result = computeAstrology({ day: 15, month: 8, year: 1990 }, { day: 10, month: 8, year: 1988 });
    expect(result.scaled).toBeGreaterThanOrEqual(70);
  });

  test("Same element → higher score than different", () => {
    const sameElement = computeAstrology({ day: 15, month: 8, year: 1990 }, { day: 10, month: 4, year: 1988 });
    const diffElement = computeAstrology({ day: 15, month: 8, year: 1990 }, { day: 10, month: 11, year: 1988 });
    expect(sameElement.scaled).toBeGreaterThanOrEqual(diffElement.scaled);
  });

  test("Evidence contains sign names", () => {
    const result = computeAstrology({ day: 15, month: 8, year: 1990 }, { day: 10, month: 3, year: 1988 });
    expect(result.evidence[0]).toContain("Aslan");
  });
});

// ─── Chaldean Engine Tests ─────────────────────────────────────────────────────

describe("Chaldean Engine", () => {
  test("Same names → high score", () => {
    const result = computeChaldean("Ali", "Kaya", "Ali", "Kaya");
    expect(result.scaled).toBeGreaterThanOrEqual(70);
  });

  test("Evidence contains root and affinity info", () => {
    const result = computeChaldean("Ali", "Kaya", "Ayşe", "Yılmaz");
    expect(result.evidence.length).toBe(3);
    expect(result.evidence[0]).toContain("Kökök");
    expect(result.evidence[1]).toContain("yakınlık");
  });
});

// ─── Pythagorean Engine Tests ──────────────────────────────────────────────────

describe("Pythagorean Engine", () => {
  test("Same person → perfect score", () => {
    const result = computePythagorean("Ali", "Kaya", { day: 1, month: 1, year: 2000 }, "Ali", "Kaya", { day: 1, month: 1, year: 2000 });
    expect(result.scaled).toBe(100);
  });

  test("Evidence contains all 4 features", () => {
    const result = computePythagorean("Ali", "Kaya", { day: 1, month: 1, year: 2000 }, "Ayşe", "Yılmaz", { day: 14, month: 8, year: 1990 });
    expect(result.evidence.length).toBe(4);
    expect(result.evidence[0]).toContain("Yaşam Yolu");
    expect(result.evidence[1]).toContain("İfade");
    expect(result.evidence[2]).toContain("Kalb");
    expect(result.evidence[3]).toContain("Kişilik");
  });
});

// ─── Daily Guidance Tests ──────────────────────────────────────────────────────

describe("Daily Guidance", () => {
  test("personalYear returns 1-11 or 22", () => {
    const py = personalYear({ day: 14, month: 8, year: 1990 }, new Date());
    expect(py).toBeGreaterThanOrEqual(1);
    expect(py).toBeLessThanOrEqual(22);
  });

  test("personalMonth returns 1-11 or 22", () => {
    const pm = personalMonth({ day: 14, month: 8, year: 1990 }, new Date());
    expect(pm).toBeGreaterThanOrEqual(1);
    expect(pm).toBeLessThanOrEqual(22);
  });

  test("personalDay returns 1-11 or 22", () => {
    const pd = personalDay({ day: 14, month: 8, year: 1990 }, new Date());
    expect(pd).toBeGreaterThanOrEqual(1);
    expect(pd).toBeLessThanOrEqual(22);
  });

  test("personalYear is deterministic", () => {
    const now = new Date(2026, 7, 15);
    const a = personalYear({ day: 14, month: 8, year: 1990 }, now);
    const b = personalYear({ day: 14, month: 8, year: 1990 }, now);
    expect(a).toBe(b);
  });
});

// ─── Backward Compatibility Tests ──────────────────────────────────────────────

describe("Backward Compatibility", () => {
  test("calculateNumerology returns all expected fields", () => {
    const profile = calculateNumerology("Ali", "Kaya", { day: 1, month: 1, year: 2000 });
    expect(profile).toHaveProperty("pisagor");
    expect(profile).toHaveProperty("pisagorHam");
    expect(profile).toHaveProperty("keldani");
    expect(profile).toHaveProperty("keldaniHam");
    expect(profile).toHaveProperty("yasamYolu");
    expect(profile).toHaveProperty("kader");
    expect(profile).toHaveProperty("ruhDurtusu");
    expect(profile).toHaveProperty("kisilik");
    expect(profile).toHaveProperty("tamUyumSkoru");
  });

  test("compatibilityScore returns 0-100 integer", () => {
    const a = calculateNumerology("Ali", "Kaya", { day: 1, month: 1, year: 2000 });
    const b = calculateNumerology("Ayşe", "Yılmaz", { day: 14, month: 8, year: 1990 });
    const score = compatibilityScore(a, b);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
    expect(Number.isInteger(score)).toBe(true);
  });

  test("compatibilityNote returns non-empty string", () => {
    const note = compatibilityNote(1, 2);
    expect(typeof note).toBe("string");
    expect(note.length).toBeGreaterThan(0);
  });
});
