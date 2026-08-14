# NumeraMatch — Araştırma Sentezi

12 araştırma raporu, 6'sı teknik mimari, 6'sı çalışma metodolojisi. Her rapor kaynak URL + alıntı ile doğrulandı. Bu dosya kararları özetler; ayrıntı için ilgili dosyaya git.

## 1. Teknik Mimarı (01-06)

| Konu | Rapor | Karar |
|---|---|---|
| Expo SDK 57 | 01 | Dev build (expo-dev-client) şart — push Expo Go'da çalışmaz. `react-native-worklets` eksik kurulmalı (reanimated 4 peer dep). New Architecture zorunlu. React Navigation 7 ile devam (geçiş gerekçesi yok). Windows'ta WSL gerekmez, EAS bulut build. |
| Firebase | 02 | JS SDK yeterli (RNFB yalnızca Crashlytics/App Check gerekirse). Persistence: `getReactNativePersistence` + AsyncStorage doğru. `sendLike`'a transaction şart. onCall + `request.auth.uid`; Cloud Run Invoker rolü tuzak. |
| Push | 03 | Günlük 08:00 bildirimi **sunucu tarafı** (`onSchedule` + Expo push API) — yerel tekrarlı trigger statik içerik verir. `setNotificationChannelAsync` token'dan önce. `shouldShowBanner/List`. Token temizliği receipt'lerden. |
| Premium | 04 | RevenueCat (resmi Expo önerisi; react-native-iap arşivlendi). Play Billing v9. StoreKit 2. Firebase Extension ile custom claims. Dating = Play'de Restrict Minor Access zorunlu. |
| Desenler | 05 | Swipe: el yazımı Gesture.Pan + reanimated 4 (deck-swiper bakımsız). Geohash gereksiz — native lat/lng sorgusu. `likes/{sortedPair}` + `matches/{pair}` atomic. Rapor+engelle zorunlu. Haftada 3 push optimum (günde 1 bile churn!). |
| Test/CI | 06 | react-test-renderer YOK (React 19'da çalışmıyor) → @testing-library/react-native v14 (tüm API'ler async). reanimated `setUpTests()`. Maestro E2E standardı. GHA ücretsiz runner + jest-expo preset. |

## 2. Çalışma Metodolojisi (07-12)

| Konu | Rapor | Öz |
|---|---|---|
| Vibe coding nedir | 07 | Karpathy Şubat 2025'te tanımladı; "kodu okumadan AI'a teslim". 2026'da **passé** ilan edildi, yerini agentic engineering aldı. Vibe coding prototip fazı; üretim = spec + review + test + sahiplik. |
| Hatalar | 08 | En ölümcül 5: (1) doğrulamasız "çalışıyor sanmak", (2) hallüsinasyonlu API/paket (USENIX: önerilen paketlerin %19.7'si uydurma), (3) bağlam çürümesi/yanlış dosya, (4) yeniden-yaz sendromu, (5) yalandan testler (CoverUp: %68 bug yasallaştıran test). |
| Vibe engineering | 09 | Willison 7 Ekim 2025 kanonik tanım. Prensipler: spec-first + plan onayı, test-first (aynı model hem test hem kod yazamaz), trust boundary haritası, deterministik kapılar, AGENTS.md geri bildirim döngüsü. |
| Doğrulama döngüsü | 10 | "Ajan 'bitti' diyemez, makine kanıtı gerekir." Kapı sıralaması: tsc → lint → test → E2E. İnsan kapısı: test kalitesi denetimi (mutasyon testi). Firebase emulator: `@firebase/rules-unit-testing`. |
| Gerçek ürün | 11 | Demo tuzağı testi: "değer refresh'e dayanıyor mu?". Ticket: makineyle doğrulanabilir kabul kriterleri + Out of Scope. ADR zorunlu (ajanın hafızası yok). KVKK: operasyonel/pazarlama onayı ayrı. Feature flag + staged rollout. |
| Üretim kalitesi | 12 | Play: Restrict Minor Access (18+ tek hedef) + Child Safety. Apple: **uygulama içi hesap silme zorunlu** (en sık ret). Sentry RN'de Crashlytics'e üstün. `EXPO_PUBLIC_` bundle'a düz metin gömülür → secret'lar EAS secret/backend'de. `inlineRequires: true` TTI kazancı. |

## 3. NumeraMatch Çalışma Kuralı (skill)

`vibe-engineering` skill'i bu sentezden türetildi ve `C:\Users\Casper\.agents\skills\vibe-engineering\SKILL.md` adresine kuruldu: her iş parçasında
**araştır → spec → plan onayı → test-first → kanıt kapısı → insan incelemesi → ADR** döngüsü.

## Tamamlanan: doğrulama altyapısı (13 Ağustos 2026)

- `jest.config.js` (jest-expo preset, worklets resolver, gesture-handler setup, tek transformIgnorePatterns regex)
- `jest.setup.ts` (reanimated setUpTests, AsyncStorage/safe-area-context resmi mock'ları, firebase + @firebase/auth modül mock'ları)
- 9 test suite / 29 test: numeroloji motoru (19), 7 ekran mount testi + App boot testi — hepsi yeşil
- `npm test` = jest, `npm run test:ci` = jest --ci; typecheck temiz
- Testlerin bulduğu gerçek hata: Onboarding butonu `disabled={!valid}` olduğundan doğrulama hatası ölü koddı → buton her zaman basılabilir, geçersiz formda hata gösterir (düzeltildi)

Sonraki adımlar (sırada): GHA CI workflow (test gate), rules suite (emulator), Maestro E2E, dev build kurulumu (expo-dev-client + worklets kuruldu), Firebase bağlama.