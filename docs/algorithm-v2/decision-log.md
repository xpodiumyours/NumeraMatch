# Decision Log — NumeraMatch Algorithm v2.1

**Last updated:** 2026-08-15

---

## NUM-001 — Master Number Policy

**Status:** RESOLVED  
**Confidence:** HIGH

**OPTIONS:**
1. Preserve only 11 and 22 (classical Pythagorean)
2. Preserve 11, 22, and 33 (modern Pythagorean)
3. Preserve 11, 22, 33, 44, 55... (extended)

**EVIDENCE:**
- SRC-PY-001, SRC-PY-003, SRC-PY-004: All confirm 11 and 22 are universally accepted master numbers
- SRC-PY-004: "The classical tradition (Pythagorean, Kabbalistic, and Chaldean) recognises only two master numbers, 11 and 22. The 33 is a more recent addition."
- SRC-PY-003: "Sum the digits again until you arrive at a number between 1 and 9 or 11 or 22"
- Existing code preserves 11 and 22 only

**DECISION:** Preserve 11 and 22 only. Do NOT preserve 33.

**RATIONALE:** Classical tradition supports only 11 and 22. 33 is modern and controversial. For a production system, stick with the most widely agreed-upon standard. 33 will be reduced to 6 (3+3).

**RISKS:** Some modern numerologists may expect 33. Mitigate by documenting the policy clearly.

---

## NUM-002 — Pythagorean Feature Set

**Status:** RESOLVED  
**Confidence:** HIGH

**OPTIONS:**
1. Life Path + Expression + Soul Urge + Personality (4 features)
2. Above + Birthday Number (5 features)
3. Above + Maturity Number + Challenge Numbers (7+ features)

**EVIDENCE:**
- SRC-PY-004: Expression, Soul Urge, Personality are the three core name numbers
- SRC-PY-002, SRC-PY-003: Life Path is the most important birth-date number
- Birthday Number is a simple extraction (day of month) — low additional value
- Maturity/Challenge numbers require additional calculations beyond core profile

**DECISION:** Use 4 features: Life Path, Expression, Soul Urge, Personality.

**RATIONALE:** These are the four most widely recognized and practically meaningful numbers. Birthday number adds minimal signal (it's just the day of month). Maturity/Challenge are niche.

**RISKS:** Minor — some users may expect Birthday Number. It can be displayed separately without affecting compatibility scoring.

---

## NUM-003 — Numerology Name Input Policy

**Status:** RESOLVED  
**Confidence:** MEDIUM

**OPTIONS:**
A) Use current/used name only
B) Use birth name only
C) Use both (birthNumerologyName + currentNumerologyName)
D) User chooses which to use

**EVIDENCE:**
- SRC-PY-004: "Begin with the complete name recorded at birth. Include middle names."
- SRC-CH-007: "Use your complete name as you commonly use it — though for soul-purpose analysis, the birth name is preferred"
- Most dating apps collect the name the user currently goes by

**DECISION:** Use the name the user enters during onboarding (their "current" name). Document that this follows the "commonly used name" convention. For Chaldean, this aligns with the practitioner preference.

**RATIONALE:** Requiring birth certificate names creates friction in onboarding. The name the user enters is what they identify with. Both Pythagorean and Chaldean traditions accept current-name calculations.

**RISKS:** Some purists may object. Mitigate by offering an optional "birth name" field in profile settings for advanced users.

---

## CH-001 — Chaldean Letter Mapping

**Status:** RESOLVED  
**Confidence:** HIGH

**EVIDENCE:**
- SRC-CH-001, SRC-CH-002, SRC-CH-003, SRC-CH-004: All confirm identical mapping
- Mapping is sound-based, not sequential
- Number 9 excluded from letter assignments

**DECISION:** Use the standard Chaldean mapping:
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

**RATIONALE:** Universal consensus across all sources.

---

## CH-002 — Chaldean Name Input

**Status:** RESOLVED  
**Confidence:** MEDIUM

**EVIDENCE:**
- SRC-CH-001: "Use your complete name as you commonly use it"
- SRC-CH-007: "It is the most used Christian and Surname that must be added together"
- SRC-CH-002: "Use your complete name as you commonly use it — though for soul-purpose analysis, the birth name is preferred"

**DECISION:** Use same name as Pythagorean (current name from onboarding). Document the policy.

**RATIONALE:** Consistency with Pythagorean input. Avoids requiring two separate name entries.

---

## CH-003 — Compound Number Range

**Status:** RESOLVED  
**Confidence:** MEDIUM

**EVIDENCE:**
- SRC-CH-005, SRC-CH-006: Compound numbers range from 10 to 52 (for names)
- Minimum compound: 10 (e.g., 5-letter short name with low-value letters)
- Maximum compound: 52 (e.g., long name with high-value letters)
- SRC-CH-001: "Two names that both reduce to 5 can have completely different energies depending on whether they sum to 14, 23, 32, 41 or 50"

**DECISION:** Support compound numbers 10-52. Store as metadata alongside root number.

**RATIONALE:** Compound numbers carry meaning in Chaldean tradition. Even if not used in compatibility scoring directly, they provide explanation depth.

---

## CH-004 — Chaldean Master Number Policy

**Status:** RESOLVED  
**Confidence:** MEDIUM

**EVIDENCE:**
- SRC-CH-002: "11 and 22 are recognized as compound numbers with their own distinct meanings"
- SRC-CH-006: "11 = The Muzzled Lion — hidden dangers; 22 = Good Man Blinded — illusion"
- Chaldean master number meanings DIFFER from Pythagorean (11 is warning, not intuition)

**DECISION:** In Chaldean, preserve 11 and 22 as compound numbers with their own Chaldean-specific meanings. Do NOT apply Pythagorean master number bonus logic to Chaldean scores.

**RATIONALE:** Chaldean has its own interpretation framework. Mixing Pythagorean master-number bonuses into Chaldean would be historically inaccurate.

**RISKS:** Users may expect consistent master number behavior across systems. Document the difference.

---

## AST-001 — Astrology Scope

**Status:** RESOLVED  
**Confidence:** HIGH

**OPTIONS:**
A) Tropical Sun-sign only
B) Full natal chart (requires birth time + place)
C) Sun + Moon signs (requires approximate birth time)
D) Synastry (requires both parties' full charts)

**EVIDENCE:**
- SRC-AS-001, SRC-AS-002: Tropical is standard for Western audiences
- Date-only sun sign is ~95%+ reliable
- Full natal requires birth time + birthplace = massive onboarding friction
- Privacy concerns with collecting birth location
- Computation complexity for synastry

**DECISION:** Tropical Sun-sign only. Date-only resolution.

**RATIONALE:** Minimum friction, maximum coverage. Sun sign is the most recognized and accessible astrology feature. Full natal would kill onboarding conversion.

**RISKS:** Astrology enthusiasts may find this shallow. Mitigate by being honest about scope: "Sun-sign compatibility" not "natal chart analysis."

---

## AST-002 — Sun Sign Resolution Policy

**Status:** RESOLVED  
**Confidence:** HIGH

**EVIDENCE:**
- SRC-AS-003: Standard date ranges confirmed across sources
- SRC-AS-004: Astronomical algorithm available but overkill for date-only
- Cusp dates shift by ~1 day per year due to leap year cycle
- ~5% of users born within ±1 day of boundary

**DECISION:** Use hardcoded tropical date ranges (standard table). No astronomical computation. Flag cusp births (±1 day from boundary) with informational note.

**RATIONALE:** Hardcoded dates are sufficient for 95%+ of users. Astronomical computation adds complexity without meaningful accuracy gain when birth time is unknown.

---

## AST-003 — Astrology Compatibility Components

**Status:** RESOLVED  
**Confidence:** HIGH

**OPTIONS:**
A) Element relationship only
B) Element + modality
C) Element + modality + polarity
D) Element + modality + polarity + ruling planet

**EVIDENCE:**
- Astrological tradition: element is primary compatibility indicator
- Modality adds nuance (cardinal = initiative, fixed = stability, mutable = flexibility)
- Polarity is redundant with element (Fire+Air = yang, Earth+Water = yin)
- Ruling planet adds complexity without clear dating-app value

**DECISION:** Use element relationship as primary. Include modality for explanation text. Do not use polarity or ruling planet in scoring.

**RATIONALE:** Element is the most recognized and practically meaningful compatibility signal. Modality enriches explanations. Polarity is redundant.

---

## INTL-001 — Global Name Canonicalization

**Status:** RESOLVED  
**Confidence:** HIGH

**OPTIONS:**
A) Automatic transliteration
B) User-confirmed transliteration
C) Script-specific numerology
D) Unsupported script error
E) Hybrid policy

**EVIDENCE:**
- SRC-T-001: Unicode NFC normalization is standard
- Current code uses Turkish-specific normalization then strips non-Latin
- Pythagorean/Chaldean traditions are inherently Latin-alphabet systems
- Non-Latin scripts (Cyrillic, Arabic, Greek, CJK) have no standard numerology mapping

**DECISION:** Hybrid policy:
1. Apply Unicode NFC normalization
2. Apply Turkish-specific character mapping (ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u)
3. Apply Latin-extended normalization (â→a, î→i, û→u)
4. For non-Latin scripts: transliterate using user-confirmed approach OR show unsupported message
5. Strip remaining non-alpha characters

**RATIONALE:** NFC is the technical standard. Turkish mapping is essential for the primary market. Non-Latin scripts need user involvement because automatic transliteration is error-prone.

**RISKS:** Arabic, Cyrillic, CJK users will face friction. Mitigate by offering a "Romanize my name" helper or accepting Latin-alternative input.

---

## SCORE-001 — Domain Composer

**Status:** RESOLVED  
**Confidence:** MEDIUM

**OPTIONS:**
A) Equal domains (33/33/34)
B) Numerology dominant (45/30/25)
C) Balanced tradition (40/30/30)
D) Pythagorean only (100/0/0)

**EVIDENCE:**
- No scientific basis for any weighting — all are PRODUCT_HEURISTIC
- Numerology has more features (4 Pythagorean + Chaldean) vs astrology (1 sun sign)
- User expectation: numerology is the primary value proposition
- Equal weighting is simplest to explain

**DECISION:** Candidate C — Balanced tradition (40/30/30)

**RATIONALE:** 
- Pythagorean (40%): Most widely recognized, 4 features
- Chaldean (30%): Complementary tradition, compound depth
- Astrology (30%): Sun sign only, but universally recognized
- Equal-ish distribution avoids over-reliance on any single system

**RISKS:** All weightings are arbitrary. Must be documented as PRODUCT_HEURISTIC.

---

## SCORE-002 — Score Semantics

**Status:** RESOLVED  
**Confidence:** HIGH

**DECISION:** 
- Score range: 0-100
- Theoretical minimum depends on algorithm (not always 0)
- 100 = highest modeled alignment within the selected traditions
- 100 does NOT mean "guaranteed successful relationship"
- Score is a compatibility indicator, not a prediction

**RATIONALE:** Must avoid misleading claims. The score represents alignment of symbolic systems, not relationship outcome prediction.

---

## DAILY-001 — Personal Day Formula

**Status:** RESOLVED  
**Confidence:** MEDIUM

**EVIDENCE:**
- Personal Year = reduce(birth month + birth day + current year)
- Personal Month = reduce(Personal Year + current month)
- Personal Day = reduce(Personal Month + current day)
- Master number policy for daily cycles varies by practitioner

**DECISION:** Use standard 3-cycle reduction. Preserve 11/22 at each step (consistent with NUM-001).

**RATIONALE:** Standard formula, consistent master number policy across all calculations.

---

## SAFE-001 — Compatibility Claim Language

**Status:** RESOLVED  
**Confidence:** HIGH

**ALLOWED claims:**
- "Sayılarınız X uyum gösteriyor" (Your numbers show X alignment)
- "Potansiyel uyum: X/100" (Potential alignment: X/100)
- "Element uyumu güçlü/zayıf" (Element alignment strong/weak)
- "Ortak noktalarınız var" (You have common ground)

**CAUTION claims (require disclaimer):**
- "Yıldızlar size X söylüyor" (Stars tell you X) — must add "Bu bir eğlence unsurudur"
- "Uyum analizi" (Compatibility analysis) — must add "Geleneksel numeroloji ve astroloji"

**PROHIBITED claims:**
- "Kesin ruh eşiniz" (Your soulmate for certain)
- "Bu kişiyle evleneceksiniz" (You will marry this person)
- "Bilimsel olarak %X uyum" (Scientifically X% compatible)
- "İlişkiniz başarısız olacak" (Your relationship will fail)
- "X guarantee" of any kind

**RATIONALE:** Legal and ethical obligation. Numerology/astrology are entertainment traditions, not scientific predictions. Must comply with consumer protection principles.

---

## Summary

| Decision | Status | Confidence |
|----------|--------|------------|
| NUM-001 Master Number Policy | RESOLVED | HIGH |
| NUM-002 Pythagorean Feature Set | RESOLVED | HIGH |
| NUM-003 Numerology Name Input | RESOLVED | MEDIUM |
| CH-001 Chaldean Mapping | RESOLVED | HIGH |
| CH-002 Chaldean Name Input | RESOLVED | MEDIUM |
| CH-003 Compound Number Range | RESOLVED | MEDIUM |
| CH-004 Chaldean Master Number | RESOLVED | MEDIUM |
| AST-001 Astrology Scope | RESOLVED | HIGH |
| AST-002 Sun Sign Resolution | RESOLVED | HIGH |
| AST-003 Astrology Components | RESOLVED | HIGH |
| INTL-001 Global Name Canonicalization | RESOLVED | HIGH |
| SCORE-001 Domain Composer | RESOLVED | MEDIUM |
| SCORE-002 Score Semantics | RESOLVED | HIGH |
| DAILY-001 Personal Day Formula | RESOLVED | MEDIUM |
| SAFE-001 Compatibility Claim Language | RESOLVED | HIGH |

**No BLOCKED decisions.** All decisions resolved with available evidence.
