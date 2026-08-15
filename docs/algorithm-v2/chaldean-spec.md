# Chaldean Numerology Spec — NumeraMatch v2.1

## Letter Mapping

Standard Chaldean chart (confirmed by SRC-CH-001 through SRC-CH-004):

```
1: A, I, J, Q, Y
2: B, K, R
3: C, G, L, S
4: D, M, T
5: E, H, N, X
6: U, V, W
7: O, Z
8: F, P
```

Number 9 is excluded from letter assignments (sacred number).

## ChaldeanNumber Model

```typescript
interface ChaldeanNumber {
  compound: number;  // raw sum (10-52 range)
  root: number;      // reduced single digit (1-9)
}
```

**Key principle:** Compound numbers carry distinct meaning from root numbers. Two names that both reduce to 5 can have very different energies (14 vs 23 vs 32 vs 41 vs 50).

## Calculation

**Input:** Full name (all letters with assigned values)
**Formula:** Sum Chaldean values of all letters. Store compound. Reduce to root.

```
compound = sum(chaldeanValues of all letters)
root = reduceNumber(compound)
```

**Reduction rule:** Same as Pythagorean — preserve 11 and 22 as master compound numbers.

## Compound Number Range

- Minimum: 10 (short name with low-value letters)
- Maximum: 52 (long name with high-value letters)
- 9 cannot appear as a letter value but CAN appear as compound (18, 27, 36, 45)

## Master Number Treatment in Chaldean

Chaldean recognizes 11 and 22 as compound numbers with **different meanings** from Pythagorean:

| Compound | Chaldean Meaning | Pythagorean Meaning |
|----------|-----------------|---------------------|
| 11 | "The Muzzled Lion" — hidden dangers, treachery | Intuition, spiritual insight |
| 22 | "Good Man Blinded" — illusion, delusion | Master Builder, manifestation |

**Decision (CH-004):** Preserve 11 and 22 in Chaldean calculations. Do NOT apply Pythagorean master-number bonus logic. Use Chaldean-specific meanings for explanations.

## Compound Number Significance Table

Based on SRC-CH-005, SRC-CH-006 (Cheiro tradition):

### Fortunate Compounds
| Number | Title | Category |
|--------|-------|----------|
| 10 | Wheel of Fortune | success |
| 17 | Star of the Magi | peace |
| 19 | Prince of Heaven | most_fortunate |
| 21 | Crown of the Magi | advancement |
| 23 | Royal Star of the Lion | success |
| 24 | House of Fortune | gains |
| 27 | The Sceptre | authority |
| 32 | Magic Power | favorable |
| 37 | Fortunate Partnerships | partnerships |
| 49 | The Master | intellect |

### Cautionary Compounds
| Number | Title | Category |
|--------|-------|----------|
| 11 | Muzzled Lion | danger |
| 12 | The Sacrifice | suffering |
| 13 | The Reaper | upheaval |
| 14 | Winged Angel | risk |
| 15 | The Devil | magnetism |
| 16 | Shattered Citadel | downfall |
| 18 | Material vs Spiritual | deceit |
| 22 | Good Man Blinded | illusion |
| 26 | Failed Partnerships | losses |

## Affinity Matrix (Friend Numbers)

Based on SRC-CH-001 (Cheiro's friendship matrix):

| Root | Planet | Friend Numbers |
|------|--------|----------------|
| 1 | Sun | 1, 2, 3, 4, 9 |
| 2 | Moon | 1, 2, 4, 7, 8 |
| 3 | Jupiter | 1, 3, 6, 9 |
| 4 | Rahu | 1, 2, 4, 6, 8 |
| 5 | Mercury | 1, 3, 5, 6, 9 |
| 6 | Venus | 3, 4, 5, 6, 9 |
| 7 | Ketu | 1, 2, 7 |
| 8 | Saturn | 2, 4, 6, 8 |
| 9 | Mars | 1, 3, 5, 6, 9 |

**Usage in compatibility:** If person A's root is in person B's friend list (and vice versa), that's a positive signal.

## ChaldeanCompatibilityModel

```typescript
interface ChaldeanAlignment {
  rootAffinity: number;       // 0-1 based on friend matrix
  compoundCategoryMatch: number;  // 0-1 based on compound categories
  masterNumberBonus: number;  // 0 or small bonus for 11/22 pairs
}
```

## Name Input Policy

Same as Pythagorean — use the name entered during onboarding (CH-002).

## Difference from Current Code

Current code (`numerology.ts`) stores `keldaniHam` (raw) and `keldani` (reduced) but:
1. Only uses `keldani` (reduced) in compatibility scoring
2. Compound numbers are not used in any calculation
3. The affinity matrix is not implemented

**Production v2 should:**
1. Store both compound and root
2. Use root affinity matrix for compatibility
3. Use compound category for explanation depth
