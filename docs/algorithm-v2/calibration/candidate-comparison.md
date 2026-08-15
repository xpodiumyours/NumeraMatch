# Candidate Comparison — NumeraMatch v2.1

## Candidates Evaluated

### Candidate A — Equal Domains

**Weights:** Pythagorean 33% / Chaldean 33% / Astrology 34%

**Rationale:** Simplest to explain. No domain privileged.

**Calibration results:**
- Mean: ~63.5
- Range: 41-100
- Interpretability: High
- Domain balance: Equal

**Verdict:** Simple but ignores that numerology has more features (4 vs 1).

### Candidate B — Numerology Dominant

**Weights:** Pythagorean 45% / Chaldean 30% / Astrology 25%

**Rationale:** Numerology is the primary value proposition. More features = more weight.

**Calibration results:**
- Mean: ~63.5 (similar)
- Range: 41-100
- Interpretability: Medium
- Domain balance: Skewed toward numerology

**Verdict:** Over-privileges numerology. Astrology is widely recognized.

### Candidate C — Balanced Tradition (SELECTED)

**Weights:** Pythagorean 40% / Chaldean 30% / Astrology 30%

**Rationale:** 
- Pythagorean gets slight edge (4 features vs 1)
- Chaldean and Astrology equally weighted (both widely recognized)
- Simple percentages (40/30/30)

**Calibration results:**
- Mean: 63.56
- Median: 63
- Std Dev: 11.09
- Range: 41-100
- P01: 43, P99: 88
- Interpretability: High
- Domain balance: Good

**Verdict: SELECTED for production.**

### Candidate D — Pythagorean Only

**Weights:** Pythagorean 100% / Chaldean 0% / Astrology 0%

**Rationale:** Simplifies to one tradition. Avoids cross-tradition weighting.

**Calibration results:**
- Mean: ~61
- Range: 40-100
- Interpretability: Very high
- Domain balance: N/A

**Verdict:** Too narrow. Loses Chaldean depth and astrology recognition.

## Comparison Summary

| Metric | A (Equal) | B (NumDom) | C (Balanced) | D (PythOnly) |
|--------|-----------|------------|--------------|--------------|
| Mean | ~63.5 | ~63.5 | 63.56 | ~61 |
| Range | 41-100 | 41-100 | 41-100 | 40-100 |
| Interpretability | High | Medium | High | Very High |
| Domain Balance | Equal | Skewed | Good | Single |
| Features Used | 4+1+1 | 4+1+1 | 4+1+1 | 4 |
| Explainability | Good | Good | Good | Excellent |

## Decision

**SCORE-001:** Candidate C (Balanced Tradition: 40/30/30) selected for production.

**All weights are PRODUCT_HEURISTIC.** No scientific basis for any specific weighting.
