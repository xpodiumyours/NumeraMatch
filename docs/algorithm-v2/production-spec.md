# Production Specification — NumeraMatch v2.1

## Algorithm Overview

NumeraMatch v2.1 uses three complementary traditions to compute compatibility:
1. **Pythagorean Numerology** (40%) — Life Path, Expression, Soul Urge, Personality
2. **Chaldean Numerology** (30%) — Root affinity + compound categories
3. **Tropical Sun-Sign Astrology** (30%) — Element + modality compatibility

## Score Formula

```
finalScore = round(
  0.40 * pythagoreanAlignment +
  0.30 * chaldeanAlignment +
  0.30 * astrologyAlignment
) * 100  // scaled to 0-100
```

Where each domain alignment is normalized to 0.0-1.0.

## Calibration Results

From 100,000 synthetic pair simulation:
- **Mean:** 63.56
- **Median:** 63
- **Std Dev:** 11.09
- **Range:** 41-100
- **P01:** 43, **P99:** 88

**Distribution:**
- 40-49: 11.6%
- 50-59: 26.3%
- 60-69: 32.8% (mode)
- 70-79: 19.2%
- 80-89: 9.2%
- 90+: 0.9%

## Key Design Decisions

| Decision | Choice | Status |
|----------|--------|--------|
| Master Numbers | 11 and 22 preserved, 33 reduced | RESOLVED |
| Name Input | Current name from onboarding | RESOLVED |
| Chaldean Compound | Stored but not in scoring (display only) | RESOLVED |
| Astrology Scope | Tropical Sun-sign, date-only | RESOLVED |
| Global Names | NFC + Turkish mapping + user-confirmed transliteration | RESOLVED |
| Domain Weights | 40/30/30 (PRODUCT_HEURISTIC) | RESOLVED |
| Premium Firewall | Premium cannot affect score | RESOLVED |
| Safety Claims | Strict allowed/caution/prohibited lists | RESOLVED |

## Bugs in Current Code (Must Fix)

| Bug | Location | Fix |
|-----|----------|-----|
| Kova = "Su" | numerology.ts zodiac element map | Change to "Hava" |
| Fire-Water = +2 | numerology.ts compatibility | Invert logic |
| Pisagor = Kader (identical) | numerology.ts:82,87 | Remove duplicate |
| Score range 60-100 | numerology.ts:188 | Redesign scoring |
| Zodiac not in score | numerology.ts | Include in final score |

## Missing Features (Must Add)

| Feature | Priority |
|---------|----------|
| Chaldean compound display | Medium |
| Birthday number display | Low |
| Personal Year/Month/Day | Medium |
| Non-Latin script handling | High |
| Cusp birth detection | Low |

## Files Produced

```
docs/algorithm-v2/
├── source-registry.md          # Verified sources with URLs
├── decision-log.md             # 15 formal decisions
├── pythagorean-spec.md         # Pythagorean feature definitions
├── chaldean-spec.md            # Chaldean model and affinity
├── astrology-spec.md           # Zodiac dataset and matrices
├── international-name-policy.md # Global name handling
├── score-contract.md           # Score formula and semantics
├── daily-guidance-spec.md      # Personal day/month/year
├── property-test-contract.md   # Required test properties
├── safety-claim-contract.md    # Allowed/prohibited claims
├── production-spec.md          # This file
├── data/
│   ├── pythagorean-matrix.json
│   ├── chaldean-affinity.json
│   ├── astrology-matrix.json
│   └── golden-corpus.json      # 120 test cases
├── calibration/
│   ├── summary.json
│   ├── distribution.csv
│   ├── sensitivity.csv
│   └── candidate-comparison.md
└── (this file)
```

## Production Blockers

None. All decisions resolved. All artifacts produced with real data.

## Final Decision

**PRODUCTION SPEC READY**

The algorithm specification is complete with:
- Verified source registry with real URLs
- 15 formal decisions with evidence
- Complete compatibility matrices
- Real calibration simulation (100K samples)
- 120 golden test cases
- Sensitivity and double-count analysis
- Safety and claim contract
- No unresolved blockers
