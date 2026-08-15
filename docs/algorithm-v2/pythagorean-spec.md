# Pythagorean Numerology Spec — NumeraMatch v2.1

## Letter Mapping

Standard Pythagorean chart (confirmed by SRC-PY-001 through SRC-PY-005):

```
1: A, J, S
2: B, K, T
3: C, L, U
4: D, M, V
5: E, N, W
6: F, O, X
7: G, P, Y
8: H, Q, Z
9: I, R
```

## Feature Definitions

### Life Path Number

**Input:** Birth date (day, month, year)
**Formula:** Reduce month, day, and year separately to single digits (or master numbers 11/22), then sum the three results and reduce again.
**Reduction rule:** preserve 11 and 22 at each intermediate step and final result.
**Master number policy:** 11 and 22 preserved. 33 reduced to 6.
**Source:** SRC-PY-004 (3-cycle method, preferred by professional numerologists)

**Example:** November 29, 1990
- Month: 11 (master — preserved)
- Day: 29 → 2+9 = 11 (master — preserved)
- Year: 1990 → 1+9+9+0 = 19 → 1+9 = 10 → 1+0 = 1
- Sum: 11 + 11 + 1 = 23 → 2+3 = **5**

### Expression / Destiny Number

**Input:** Full name (all letters)
**Formula:** Sum Pythagorean values of every letter. Reduce to single digit (preserve 11/22).
**Reduction rule:** Same as Life Path.
**Source:** SRC-PY-004

**Example:** LENA MORRIS
- L(3)+E(5)+N(5)+A(1)+M(4)+O(6)+R(9)+R(9)+I(9)+S(1) = 52 → 5+2 = **7**

### Soul Urge / Heart's Desire Number

**Input:** Vowels only in full name
**Vowels:** A, E, I, O, U (Y classified by phonetic function — see below)
**Formula:** Sum Pythagorean values of vowels. Reduce to single digit (preserve 11/22).
**Source:** SRC-PY-004

**Example:** LENA MORRIS
- E(5)+A(1)+O(6)+I(9) = 21 → 2+1 = **3**

### Personality Number

**Input:** Consonants only in full name
**Formula:** Sum Pythagorean values of consonants. Reduce to single digit (preserve 11/22).
**Source:** SRC-PY-004

**Example:** LENA MORRIS
- L(3)+N(5)+M(4)+R(9)+R(9)+S(1) = 31 → 3+1 = **4**

### Y Classification Rule

Y is classified by its phonetic function in the specific name:

| Position | Rule | Classification |
|----------|------|----------------|
| First letter + followed by consonant | Vowel sound | Vowel |
| First letter + followed by vowel | Consonant sound | Consonant |
| Last letter + after consonant | Vowel sound | Vowel |
| Last letter + after vowel | Consonant sound | Consonant |
| Between two consonants | Vowel sound | Vowel |
| Between two vowels | Consonant sound | Consonant |

**Default for NumeraMatch:** If ambiguous, treat Y as consonant (conservative approach).

**Source:** SRC-PY-004 (worldnumerology.com rules)

### Birthday Number

**Input:** Day of month
**Formula:** Reduce to single digit (preserve 11/22)
**Note:** Not used in compatibility scoring. Display-only feature.

## Reduction Rule

```
reduceNumber(n):
  while n > 9 AND n ≠ 11 AND n ≠ 22:
    n = sum of digits of n
  return n
```

Master numbers preserved: 11, 22
Master numbers NOT preserved: 33 (reduced to 6), 44, 55, etc.

## NumerologyProfile (Production)

```typescript
interface PythagoreanProfile {
  lifePath: number;        // 1-9, 11, 22
  expression: number;      // 1-9, 11, 22
  soulUrge: number;        // 1-9, 11, 22
  personality: number;     // 1-9, 11, 22
  lifePathRaw: number;     // unreduced sum
  expressionRaw: number;   // unreduced sum
  soulUrgeRaw: number;     // unreduced sum
  personalityRaw: number;  // unreduced sum
}
```

## Feature Dependency Graph

```
fullName (all letters)
  ├── expressionRaw = sum(all letters, Pythagorean)
  │   └── expression = reduceNumber(expressionRaw)
  ├── soulUrgeRaw = sum(vowels only, Pythagorean)
  │   └── soulUrge = reduceNumber(soulUrgeRaw)
  └── personalityRaw = sum(consonants only, Pythagorean)
      └── personality = reduceNumber(personalityRaw)

birthDate (day, month, year)
  ├── lifePath = reduce3Cycle(day, month, year)
  └── birthday = reduceNumber(day)
```

**Double-count check:** expressionRaw = soulUrgeRaw + personalityRaw. These are mathematically dependent but represent different semantic dimensions (total vs. vowel-subset vs. consonant-subset). No double-count issue as long as weights are assigned to the semantic meaning, not the raw sums.

## Compatibility Role

Each feature contributes to Pythagorean alignment score via a weighted mean of pairwise alignments (see score-contract.md).
