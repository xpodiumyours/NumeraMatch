# Score Contract — NumeraMatch v2.1

## Overview

The final compatibility score is a weighted composition of three domain scores:
- Pythagorean numerology alignment
- Chaldean numerology alignment
- Sun-sign astrology alignment

## Domain Score Definitions

### PythagoreanAlignment

**Theoretical min:** Depends on feature pairs (can be low if all features clash)
**Theoretical max:** 1.0 (perfect alignment across all features)
**Normalized range:** 0.0 - 1.0
**Semantic meaning:** How well two people's Pythagorean numerology profiles complement each other

**Features:**
- Life Path alignment
- Expression alignment
- Soul Urge alignment
- Personality alignment

**Equal weight within domain:** Each feature = 25%

### ChaldeanAlignment

**Theoretical min:** 0.0
**Theoretical max:** 1.0
**Normalized range:** 0.0 - 1.0
**Semantic meaning:** Chaldean root affinity + compound category compatibility

**Components:**
- Root affinity (from friend matrix)
- Compound category match

### SunSignAlignment

**Theoretical min:** 0.0
**Theoretical max:** 1.0
**Normalized range:** 0.0 - 1.0
**Semantic meaning:** Element + modality compatibility between sun signs

**Components:**
- Element relationship (primary)
- Modality relationship (secondary)
- Polarity bonus (tertiary)

## Overall Composer

```
finalScore = (
  pythagoreanWeight * pythagoreanAlignment +
  chaldeanWeight * chaldeanAlignment +
  astrologyWeight * sunSignAlignment
) * 100
```

**Domain Weights (PRODUCT_HEURISTIC):**
- Pythagorean: 40%
- Chaldean: 30%
- Astrology: 30%

**These weights are arbitrary and must be documented as PRODUCT_HEURISTIC.**

## Score Range

- **Theoretical range:** 0 - 100
- **Practical range:** Depends on algorithm (may not reach 0 or 100)
- **100 means:** Highest modeled alignment within the selected traditions
- **100 does NOT mean:** Guaranteed successful relationship

## Anti-Patterns (YASAK)

```
score = 60; score += bonus;  // YASAK — base-60 pattern
if (premium) score += 10;    // YASAK — premium affects score
"bilimsel olarak %X uyum"    // YASAK — scientific claim
```

## Feature Alignment Calculation

For each pair of features (personA, personB):

```typescript
function featureAlignment(a: number, b: number): number {
  // Master numbers: use their reduced form for comparison
  const reducedA = (a === 11 || a === 22) ? a : reduceNumber(a);
  const reducedB = (b === 11 || b === 22) ? b : reduceNumber(b);
  
  // Same number = high alignment
  if (reducedA === reducedB) return 1.0;
  
  // Friend numbers (from compatibility tradition)
  if (isFriendPair(reducedA, reducedB)) return 0.8;
  
  // Same element
  if (sameElement(reducedA, reducedB)) return 0.6;
  
  // Neutral
  return 0.4;
}
```

## Explanation Engine Contract

```typescript
interface OverallCompatibilityResult {
  algorithmVersion: string;
  overallAlignment: number;       // 0-100
  pythagorean: {
    alignment: number;            // 0-1
    lifePathPair: { a: number; b: number; alignment: number };
    expressionPair: { a: number; b: number; alignment: number };
    soulUrgePair: { a: number; b: number; alignment: number };
    personalityPair: { a: number; b: number; alignment: number };
  };
  chaldean: {
    alignment: number;            // 0-1
    rootA: ChaldeanNumber;
    rootB: ChaldeanNumber;
    affinityMet: boolean;
    compoundCategoryA: string;
    compoundCategoryB: string;
  };
  astrology: {
    alignment: number;            // 0-1
    signA: string;
    signB: string;
    elementRelation: string;
    modalityRelation: string;
  };
  strengths: string[];
  tensions: string[];
  neutralObservations: string[];
  evidence: EvidenceItem[];
}
```

## Score/Text Consistency Rules

| Score Range | Allowed Text | Prohibited Text |
|-------------|-------------|-----------------|
| 0-30 | "Düşük potansiyel uyum" | "Exceptional alignment" |
| 31-50 | "Orta düzey uyum potansiyeli" | "Very high compatibility" |
| 51-70 | "İyi uyum potansiyeli" | "Poor match" |
| 71-85 | "Güçlü uyum potansiyeli" | "Low compatibility" |
| 86-100 | "Çok güçlü uyum potansiyeli" | "Mediocre connection" |

## Premium Firewall

Premium features MUST NOT affect the compatibility score.

**Allowed premium features:**
- Detailed explanation of each number pair
- Historical compatibility trends
- Advanced visualization
- Couple insights report
- Personalized daily guidance

**Prohibited:**
- score += 10 if premium
- Higher score for premium users
- Better matches for premium users
