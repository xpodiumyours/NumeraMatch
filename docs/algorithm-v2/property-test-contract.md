# Property Test Contract — NumeraMatch v2.1

## Required Properties

### 1. DETERMINISM
```
f(personA, personB) == f(personA, personB)
```
Same input always produces same output. No randomness in scoring.

**Status:** CONFIRMED in current code. All calculations are deterministic.

### 2. SYMMETRY
```
f(personA, personB) == f(personB, personA)
```
Compatibility is symmetric. A's compatibility with B equals B's compatibility with A.

**Status:** CONFIRMED for overall score. Key comparison uses min/max ordering: `keyOf(a,b)` sorts numbers, so order doesn't matter.

### 3. RANGE
```
0 <= f(personA, personB) <= 100
```
Score is always within valid range.

**Status:** CONFIRMED. Score is clamped to [0, 100].

### 4. NO NAN
```
f(personA, personB) != NaN
```
Score is never NaN.

**Status:** CONFIRMED. All operations are on integers.

### 5. NO INFINITY
```
f(personA, personB) != Infinity
```
Score is never Infinity.

**Status:** CONFIRMED. No division by zero possible.

### 6. NO SILENT DATA LOSS
All input features contribute to output. No feature is silently dropped.

**Status:** PARTIAL. Currently:
- Zodiac compatibility is computed but NOT included in final score
- Chaldean compound numbers are stored but NOT used in scoring
- Birthday number is not computed

### 7. COMPOUND PRESERVATION
Chaldean compound numbers are preserved alongside root numbers.

**Status:** NOT PRESENT in current code. Only root is stored.

### 8. VERSION STABILITY
Same algorithm version produces same results across platforms.

**Status:** CONFIRMED. No platform-specific behavior in calculations.

### 9. LOCALIZATION INDEPENDENCE
Same name produces same numerology values regardless of user's device locale.

**Status:** CONFIRMED. normalize() explicitly handles Turkish chars, not relying on locale.

### 10. INVALID DATE REJECTION
Invalid dates (Feb 31, month=13, etc.) are handled gracefully.

**Status:** PARTIAL. Current code does not validate dates. Feb 31 would produce incorrect zodiac.

## Test Implementation

Each property should have corresponding unit tests:

```typescript
describe("Property Tests", () => {
  test("DETERMINISM", () => {
    const a = calculateNumerology("Ayşe", "Yılmaz", {day:14, month:8, year:1990});
    const b = calculateNumerology("Ayşe", "Yılmaz", {day:14, month:8, year:1990});
    expect(a).toEqual(b);
  });

  test("SYMMETRY", () => {
    const a = calculateNumerology("Ayşe", "Yılmaz", {day:14, month:8, year:1990});
    const b = calculateNumerology("Mehmet", "Kaya", {day:5, month:3, year:1985});
    expect(compatibilityScore(a, b)).toBe(compatibilityScore(b, a));
  });

  test("RANGE", () => {
    // Test with many random pairs
    for (let i = 0; i < 1000; i++) {
      const score = /* compute score */;
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  test("NO NAN", () => {
    const score = compatibilityScore(profile1, profile2);
    expect(Number.isNaN(score)).toBe(false);
  });

  test("NO INFINITY", () => {
    const score = compatibilityScore(profile1, profile2);
    expect(Number.isFinite(score)).toBe(true);
  });
});
```
