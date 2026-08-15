# International Name Policy — NumeraMatch v2.1

## Decision: INTL-001 — Hybrid Policy

## Processing Pipeline

```
Input name
  ↓
1. Unicode NFC normalization (SRC-T-001)
  ↓
2. Lowercase
  ↓
3. Turkish character mapping:
   ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u
   â→a, î→i, û→u
  ↓
4. Script detection
   ├── Latin script → proceed to step 5
   ├── Cyrillic → transliterate or prompt user
   ├── Arabic → transliterate or prompt user
   ├── Greek → transliterate or prompt user
   ├── CJK → transliterate or prompt user
   └── Other → show "unsupported script" message
  ↓
5. Strip non-alpha characters (digits, spaces, punctuation)
  ↓
6. Result: normalized Latin string for numerology engine
```

## Unicode Normalization

**Standard:** NFC (Normalization Form C) per SRC-T-001 (UAX #15)

NFC is chosen because:
- Composed characters are preferred for display
- Most text is already in NFC
- W3C recommends NFC for web content
- Avoids interoperability problems

## Turkish Character Handling

Turkish has 6 special characters that must map correctly:

| Turkish | ASCII | Notes |
|---------|-------|-------|
| ç (U+00E7) | c | c-cedilla |
| ğ (U+011F) | g | g-breve |
| ı (U+0131) | i | dotless i (CRITICAL: not İ→I) |
| ö (U+00F6) | o | o-umlaut |
| ş (U+015F) | s | s-cedilla |
| ü (U+00FC) | u | u-umlaut |
| â (U+00E2) | a | a-circumflex |
| î (U+00EE) | i | i-circumflex |
| û (U+00FB) | u | u-circumflex |

**Critical note on ı vs i:** In Turkish locale, `I`.toLowerCase() produces `ı` (dotless i), not `i`. The explicit `ı→i` mapping handles this correctly regardless of locale.

## Non-Latin Script Handling

### Transliteration Candidates

| Script | Example | Transliteration | User Confirmation |
|--------|---------|----------------|-------------------|
| Cyrillic | Александр | Aleksandr | Yes |
| Cyrillic | Мария | Mariya | Yes |
| Arabic | محمد | Muhammad | Yes |
| Arabic | فاطمة | Fatima | Yes |
| Greek | Ελένη | Eleni | Yes |
| Greek | Γιώργος | Giorgos | Yes |
| CJK | 李伟 | Li Wei | Yes |
| CJK | 王芳 | Wang Fang | Yes |

### Policy

For non-Latin scripts:
1. **Option A (preferred):** Show the user a transliteration preview and ask for confirmation
2. **Option B:** Accept a Latin-alternative name entry
3. **Option C:** Show "This script is not yet supported for numerology calculation"

**Do NOT:** Automatically transliterate without user confirmation. Transliteration is ambiguous (multiple valid romanizations).

## Test Cases

| Original | NFC Normalized | Transliteration | Engine Input | Status |
|----------|---------------|----------------|--------------|--------|
| José | José | José | jose | CONFIRMED |
| François | François | François | francois | CONFIRMED |
| Łukasz | Łukasz | Lukasz | lukasz | CONFIRMED |
| Søren | Søren | Søren | soren | CONFIRMED |
| İpek | İpek | Ipek | ipek | CONFIRMED |
| Ayşe | Ayşe | Ayşe | ayse | CONFIRMED |
| Çağrı | Çağrı | Cagri | cagri | CONFIRMED |
| Александр | Александр | Aleksandr | aleksandr | PENDING_USER_CONFIRM |
| Мария | Мария | Mariya | mariya | PENDING_USER_CONFIRM |
| محمد | محمد | Muhammad | muhammad | PENDING_USER_CONFIRM |
| فاطمة | فاطمة | Fatima | fatima | PENDING_USER_CONFIRM |
| Ελένη | Ελένη | Eleni | eleni | PENDING_USER_CONFIRM |
| Γιώργος | Γιώργος | Giorgos | giorgos | PENDING_USER_CONFIRM |
| 李伟 | 李伟 | Li Wei | liwei | PENDING_USER_CONFIRM |
| 王芳 | 王芳 | Wang Fang | wangfang | PENDING_USER_CONFIRM |

**Rule:** engineInput must never be empty when original input is non-empty.

## Implementation Notes

- The existing `normalize()` function in `numerology.ts` handles steps 1-5 correctly for Latin and Turkish
- Step 4 (script detection + transliteration) is NOT implemented in current code
- For v2, add script detection before the `normalize()` call
- Non-Latin users see a transliteration prompt in the onboarding UI
