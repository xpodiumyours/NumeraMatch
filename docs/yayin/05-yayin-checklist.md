# 05 — Yayın Öncesi Son Kontrol Listesi

> Sürüm 1.0 · Ağustos 2026 · NumeraMatch — yayından 1 hafta önce komple gözden geçir

## KISA CEVAP

Üç katman: **Kod** (29 jest testi, typecheck, yayın engelleri — hesap silme/restore/18+ gate/raporlama eksik), **Mağaza + hukuk** (gizlilik politikası `docs/hukuk/02` YOK → üret + GitHub Pages/Netlify'da hostla; KVKK taslağı avukat onayı), **Altyapı** (Firebase Spark kotaları, functions deploy, test matrisi, EAS Update geri alma). Süre: Play 3–5+ hafta, Apple ~1 hafta — **ikisini paralel işlet**.

## KANIT

1. Spark kotaları: https://firebase.google.com/docs/firestore/quotas · https://firebase.google.com/docs/functions/quotas (Spark = 125k çağrı/ay; Firestore 50k okuma + 20k yazma/gün, 1 GiB depo, 10 GiB indirme/ay)
2. Gizlilik politikası zorunluluğu (Data Safety + hesap silme web linki): https://support.google.com/googleplay/android-developer/answer/10787469 · https://support.google.com/googleplay/android-developer/answer/13327111
3. Hesap silme (Apple): https://developer.apple.com/support/offering-account-deletion-in-your-app/
4. Restore (3.1.1) ve abonelik: https://developer.apple.com/app-store/review/guidelines/
5. GitHub Pages: https://docs.github.com/en/pages · Netlify Drop: https://app.netlify.com/drop
6. EAS Update geri alma: https://docs.expo.dev/eas-update/eas-cli (republish) · https://docs.expo.dev/eas-update/deployment/

## ADIMLAR

### A. Kod + testler

- [ ] `npm run typecheck` → 0 hata.
- [ ] `npm test` → **29 test geçiyor** (8 dosya: App, Onboarding, Discover, Matches, Chat, Daily, Profile, Premium).
- [ ] `npm run test:ci` CI'da yeşil (jest --ci).
- [ ] **HESAP SİLME akışı YOK — eklenmeli (her iki mağaza zorunlu):** ProfileScreen → "Hesabı Sil" → onay → Firestore verisi + Firebase Auth kullanıcısı silinir. Play: uygulama içi + web linki; Apple: in-app + abonelik uyarısı (`showManageSubscriptions`/apps.apple.com linki).
- [ ] **Restore butonu YOK — eklenmeli:** `src/screens/PremiumScreen.tsx`'e "Satın Alımları Geri Yükle" (Apple 3.1.1; RevenueCat/StoreKit entegrasyonunda hazır).
- [ ] **18+ yaş kapısı (hard gate):** Onboarding doğum tarihi <18 → kayıt reddi (Restrict Declared Minors + Apple yaş politikası). Şu an yalnızca form alanı.
- [ ] **Raporlama/engelleme (1.2 UGC):** sohbette ve profil kartında "Raporla/Engelle" (2026 itibarıyla anonim sohbet açıkça kapsamda — Apple; Play Child Safety "in-app feedback mechanism" de bunu sayar).
- [ ] Gerçek ödeme SDK'sı (şu an mock): Play önceliğiyle **Google Play Billing** (RevenueCat önerilir — tek API ile iOS'a geçer).
- [ ] `expo-updates` kurulu değil — `npx expo install expo-updates` + `eas update:configure` (bkz. `04-eas-yayin.md` F).
- [ ] `.gitignore`: `secrets/`, `*.p8`, `service-account*.json`, `.env*` (anahtar sızmaz).

### B. Firebase / backend

- [ ] `firebase deploy --only functions` → `functions/src` başarıyla dağıtılır (functions/package.json mevcut).
- [ ] `firestore.rules` gözden geçir: kullanıcı yalnızca kendi verisine erişebilir, sohbet eşleşmeyle sınırlı.
- [ ] `app.json` içinde `IS_FIREBASE_CONFIGURED` akışı: yayın build'inde Firebase gerçek yapılandırmayla çalışıyor, mock değil (Play incelemesi mock'u reddeder).
- [ ] **Spark kotaları planı** (yayın öncesi 1 ay gözlem):
  - Firestore: 50k okuma / 20k yazma / gün; 1 GiB depo; 10 GiB indirme/ay. Keşif ekranı başına ~5–10 okuma → 5k günlük kullanıcı limiti kabaca. Çerez/onboarding listelerini Firestore'da değil AsyncStorage'da tut (mevcut mimari uygun).
  - Functions (Spark): 125k çağrı/ay; **Spark'ta dış ağ çağrısı YOK** (yalnızca Google servisleri) → üçüncü taraf API (örn. ödeme doğrulama servisi) Blaze (kullandıkça öde) gerektirir; ilk sürümde gerekmezse Spark'la devam.
  - FCM push (DailyScreen bildirimleri): ücretsiz, Firebase Cloud Messaging aracılığıyla.
  - Kota aşılırsa: okuma cache'i (AsyncStorage) + keşif listesini azalt; Spark'tan Blaze'e geçiş öncesi maliyet tahmini not al.
- [ ] Firebase proje bölgesi (AB seçildiyse) veri saklama açıklamalarıyla tutarlı (KVKK belgesi).

### C. Hukuk + gizlilik politikası (YAYIN ENGELLEYİCİ)

- [ ] **`docs/hukuk/02` GİZLİLİK POLİTİKASI YOK — oluşturulmalı** (`01-kvkk-aydinlatma.md` taslak; politika = KVKK m.10 aydınlatma + veri işleme + saklama + haklar + hesap silme bölümü). Veri işleme tablosu: `01-play-hazirlik.md` E tablosundan beslen (kişisel bilgiler, içerik, cihaz kimlikleri; konum YOK).
- [ ] KVKK aydınlatma taslağı (docs/hukuk/01) → **avukat onayı** (belgede zorunlu yazıyor; VERBİS/yükümlülük teyidi).
- [ ] **Hosting (ücretsiz):**
  - Öneri 1 — **GitHub Pages**: repo'da `docs/privacy/` klasörüne `index.html` (veya `privacy-policy.md` → Jekyll) → Settings > Pages > "Deploy from a branch" → `main` + `/docs`. URL: `https://<kullanici>.github.io/NUMERAMATCH-privacy/` (repo adına göre). Süre: dakikalar.
  - Öneri 2 — **Netlify Drop**: `app.netlify.com/drop` → HTML dosyalarını sürükle-bırak → ücretsiz URL. Gizlilik politikası + hesap silme formu için uygun.
  - Firebase Hosting alternatifi: Spark'la ücretsiz (10 GB/ay) ama boş projede henüz kurulu değil; GitHub Pages/Netlify daha hızlı.
  - Aynı URL aynı zamanda **hesap silme web linki** olur (silme talebi formu/anchor link içermeli — Play şartı).
- [ ] URL'leri gir: Play Console (Data Safety + Data deletion + Privacy Policy) ve App Store Connect (Privacy Policy + App Privacy).

### D. Mağaza hazırlığı

- [ ] Play: hesap + kimlik doğrulama başlatıldı (3–5+ hafta — İLK İŞ).
- [ ] Play: store listing (TR), Data Safety formu, IARC anketi, Restrict Declared Minors, Child Safety Standards (CSAE sayfası + iletişim kişisi) — `01-play-hazirlik.md`.
- [ ] Apple: Developer Program ($99) kaydı + App Store Connect app kaydı + yaş anketi + Privacy Labels — `02-apple-hazirlik.md`.
- [ ] Metinler: `03-magaza-metinleri.md`'deki metinler yapıştırıldı (kısa açıklama 80/30 karakter kontrolü).
- [ ] 6 ekran görüntüsü + feature graphic (1024×512) + 512/1024 ikon hazır; ikon `assets/notification-icon.png`'den ayrı tasarlandı.
- [ ] İnceleme notları: Play (production access anketi) + Apple Review Notes (4.3 farklılaşma metni + test hesabı).

### E. Test cihaz matrisi (yayın öncesi smoke test)

| Platform | Cihaz | OS | Kontrol |
|---|---|---|---|
| Android | Samsung Galaxy A/S serisi (TR'de yaygın) | Android 13–15 | kurulum, bildirim, abonelik ekranı |
| Android | Xiaomi/Redmi (MIUI/HyperOS) | Android 12–14 | bildirim izni davranışı (farklı) |
| Android | Emülatör (Pixel) | Android 10 (min sürüm hedefi) | eski sürüm uyumu |
| Android | Tablet (7"–10") | Android 13+ | `supportsTablet` ve adaptive ikon (Play tablet listelemeleri) |
| iOS | iPhone SE 2/3 + iPhone 13/14/15 | iOS 17–18 | TestFlight, push, StoreKit/restore |
| iOS | iPad (ops.) | iPadOS 18 | `supportsTablet: true` doğrulaması |

- Smoke: kayıt → profil → keşif → eşleşme → sohbet → günlük bildirim → premium ekranı (mock dışı gerçek backend).

### F. Geri alma (rollback) planı

- **JS hatası (hotfix):** `eas update --channel production --message "..."` → düzeltme dakikalar içinde OTA. Daha da kötüyse: `eas update:republish --branch production` ile önceki güncellemeye dön (örnekler `04-eas-yayin.md` F).
- **Native sorun (SDK/plugin):** yeni build gerekir — Play'de aşamalı rollout (%10 → %50 → %100) kullan; sorunlu sürümü `Release > Inactive` yapıp önceki AAB'yi geri yükle. Apple'da eski build'e dönüp yeniden submit (24–72 saat).
- **Mağaza reddi:** red mesajına göre düzelt (bu dokümanlardaki karşılık gelen bölüm) → yeniden gönder. 4.3(b) için: kozmetik değil, özellik farkı ekle (02-C).
- **Kota/ağ hatası:** Firebase konsolundan kullanım grafiğini izle; acil yüksek kullanımda Spark→Blaze geçişi planlı (bütçe uyarısı aç).

### G. Yayın günü son kontrol

- [ ] `git status` temiz; build, `main`'den yapıldı.
- [ ] `eas build -p android --profile production` → AAB, `eas submit -p android --profile production` → kapalı test track'i (veya production).
- [ ] Apple: `eas build -p ios --profile production` → `eas submit -p ios` → TestFlight → Submit for Review.
- [ ] EAS Update kanalı `production`'a bağlı; ilk üretim build'i yayınlandıktan SONRA `eas update --channel production` ile ilk OTA testi.
- [ ] Tüm URL'ler canlı (gizlilik politikası, hesap silme, destek e-postası).

### Zamanlama özeti

| Aksiyon | Süre | Not |
|---|---|---|
| Play hesap + doğrulama | 2–5 iş günü | Hemen başla |
| Play kapalı test | 14 gün + ilk inceleme ≤7 gün | Testçileri ŞİMDİ topla |
| Play production access + inceleme | ≤7 gün + ≤7 gün | — |
| Apple program + inceleme | 1 gün + 24–72 saat | Paralel ilerler |
| Toplam Play'den canlı | **3–5+ hafta** | Apple bundan bağımsız ~1 hafta |
