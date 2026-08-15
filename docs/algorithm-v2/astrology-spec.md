# Astrology Spec — NumeraMatch v2.1

## Scope

Tropical Sun-sign only (AST-001). Date-only resolution. No birth time required.

## Zodiac Dataset

Confirmed by SRC-AS-001, SRC-AS-002, SRC-AS-003:

```json
[
  {"signId": "Koç", "signIdEn": "Aries", "element": "fire", "modality": "cardinal", "polarity": "yang", "dateStart": "03-21", "dateEnd": "04-19", "rulingPlanet": "Mars"},
  {"signId": "Boğa", "signIdEn": "Taurus", "element": "earth", "modality": "fixed", "polarity": "yin", "dateStart": "04-20", "dateEnd": "05-20", "rulingPlanet": "Venus"},
  {"signId": "İkizler", "signIdEn": "Gemini", "element": "air", "modality": "mutable", "polarity": "yang", "dateStart": "05-21", "dateEnd": "06-20", "rulingPlanet": "Mercury"},
  {"signId": "Yengeç", "signIdEn": "Cancer", "element": "water", "modality": "cardinal", "polarity": "yin", "dateStart": "06-21", "dateEnd": "07-22", "rulingPlanet": "Moon"},
  {"signId": "Aslan", "signIdEn": "Leo", "element": "fire", "modality": "fixed", "polarity": "yang", "dateStart": "07-23", "dateEnd": "08-22", "rulingPlanet": "Sun"},
  {"signId": "Başak", "signIdEn": "Virgo", "element": "earth", "modality": "mutable", "polarity": "yin", "dateStart": "08-23", "dateEnd": "09-22", "rulingPlanet": "Mercury"},
  {"signId": "Terazi", "signIdEn": "Libra", "element": "air", "modality": "cardinal", "polarity": "yang", "dateStart": "09-23", "dateEnd": "10-22", "rulingPlanet": "Venus"},
  {"signId": "Akrep", "signIdEn": "Scorpio", "element": "water", "modality": "fixed", "polarity": "yin", "dateStart": "10-23", "dateEnd": "11-21", "rulingPlanet": "Pluto"},
  {"signId": "Yay", "signIdEn": "Sagittarius", "element": "fire", "modality": "mutable", "polarity": "yang", "dateStart": "11-22", "dateEnd": "12-21", "rulingPlanet": "Jupiter"},
  {"signId": "Oğlak", "signIdEn": "Capricorn", "element": "earth", "modality": "cardinal", "polarity": "yin", "dateStart": "12-22", "dateEnd": "01-19", "rulingPlanet": "Saturn"},
  {"signId": "Kova", "signIdEn": "Aquarius", "element": "air", "modality": "fixed", "polarity": "yang", "dateStart": "01-20", "dateEnd": "02-18", "rulingPlanet": "Uranus"},
  {"signId": "Balık", "signIdEn": "Pisces", "element": "water", "modality": "mutable", "polarity": "yin", "dateStart": "02-19", "dateEnd": "03-20", "rulingPlanet": "Neptune"}
]
```

**CRITICAL BUG FIX:** Current code maps Kova (Aquarius) to "Su" (Water). It must be "Hava" (Air).

## Element Compatibility Matrix

Based on classical astrology (SRC-AS-003):

| | Fire | Earth | Air | Water |
|---|---|---|---|---|
| **Fire** | high (5) | low (2) | high (4) | low (2) |
| **Earth** | low (2) | high (5) | low (2) | high (4) |
| **Air** | high (4) | low (2) | high (5) | low (2) |
| **Water** | low (2) | high (4) | low (2) | high (5) |

**Logic:**
- Same element: high compatibility (passion, understanding)
- Fire+Air: high (air feeds fire — energizing)
- Earth+Water: high (water nourishes earth — nurturing)
- Fire+Water: low (steam — tension)
- Fire+Earth: low (friction — impatient vs cautious)
- Air+Water: low (emotional mismatch)
- Air+Earth: low (grounding clash)

**Note:** These are PRODUCT_HEURISTIC values. Astrological tradition describes qualitative relationships, not numeric scores.

## Modality Compatibility

| | Cardinal | Fixed | Mutable |
|---|---|---|---|
| **Cardinal** | medium (3) | medium (3) | high (4) |
| **Fixed** | medium (3) | medium (3) | low (2) |
| **Mutable** | high (4) | low (2) | medium (3) |

**Logic:**
- Cardinal+Mutable: complementary (initiator + adapter)
- Fixed+Mutable: tension (stubborn vs flexible)
- Same modality: medium (understanding but potential power struggle)

## Polarity

Polarity is redundant with element:
- Fire + Air = yang/positive
- Earth + Water = yin/negative

Same polarity: slight bonus (+0.5). Different polarity: no penalty.

## Sun Sign Alignment Score

```typescript
interface SunSignAlignment {
  elementScore: number;    // 0-5 from element matrix
  modalityScore: number;   // 0-4 from modality matrix
  polarityBonus: number;   // 0 or 0.5
  rawAlignment: number;    // normalized to 0-1
}
```

## Cusp Handling

- Users born within ±1 day of a sign boundary are flagged as "cusp births"
- Informational note displayed: "Doğum tarihiniz burç geçişine yakın — burcunuz [X]"
- No automatic sign correction (would require birth time)

## 12×12 Matrix

Full 144-pair matrix produced in `astrology-matrix.json`. Symmetry verified: matrix[i][j] == matrix[j][i].

## Date-Only Reliability

- Sun sign from date: ~95%+ accurate
- Only ambiguous on cusp days (±1 day from boundary)
- No birth time needed for sun sign
- Moon sign NOT included (requires birth time for ~80% accuracy)
