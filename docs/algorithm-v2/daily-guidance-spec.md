# Daily Guidance Spec — NumeraMatch v2.1

## Personal Year, Month, Day Formulas

### Personal Year

**Input:** Birth month, birth day, current year
**Formula:** reduceNumber(birthMonth + birthDay + currentYear)
**Master number policy:** Preserve 11 and 22 (consistent with NUM-001)

**Example:** Born August 14, current year 2026
- reduceNumber(8 + 14 + 2026) = reduceNumber(2048) = 2+0+4+8 = 14 = 1+4 = **5**

### Personal Month

**Input:** Personal Year number, current month
**Formula:** reduceNumber(personalYear + currentMonth)

**Example:** Personal Year = 5, current month = 8 (August)
- reduceNumber(5 + 8) = reduceNumber(13) = **4**

### Personal Day

**Input:** Personal Month number, current day
**Formula:** reduceNumber(personalMonth + currentDay)

**Example:** Personal Month = 4, current day = 15
- reduceNumber(4 + 15) = reduceNumber(19) = 1+9 = 10 = 1+0 = **1**

## Master Number Policy for Daily Cycles

**Decision (DAILY-001):** Preserve 11 and 22 at each step.

**Evidence:** Some practitioners only preserve master numbers in core profile (Life Path, Expression) but not in daily cycles. NumeraMatch applies consistent policy: 11 and 22 are always preserved.

**Rationale:** Consistency. If 11 means "intuition" in your Life Path, it should mean "intuitive day" in your Personal Day.

## Calculation Language Independence

The formulas are language-neutral:
- Input: numeric values (month, day, year)
- Operation: addition + digit reduction
- Output: numeric values (1-9, 11, 22)

Localization only affects:
- Interpretation text (stored separately per locale)
- Date formatting (handled by OS/locale)

Same user in Turkish, English, or German will get the same Personal Day number.

## DailyGuidanceResult Interface

```typescript
interface DailyGuidanceResult {
  date: string;           // ISO date
  personalYear: number;   // 1-9, 11, 22
  personalMonth: number;  // 1-9, 11, 22
  personalDay: number;    // 1-9, 11, 22
  interpretationEvidence: EvidenceItem[];
}
```

## Difference from Current Code

Current code uses `dailyMessage()` from `meanings.ts` which:
1. Picks a random message based on Life Path + zodiac
2. Does NOT compute Personal Year/Month/Day
3. Uses a seeded hash for deterministic daily selection

**Production v2 should:**
1. Compute Personal Year/Month/Day
2. Use these for daily guidance
3. Keep the random message picker for daily inspiration text (supplementary)
