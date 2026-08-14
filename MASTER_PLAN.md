# MASTER_PLAN — NumeraMatch Üretim Yol Haritası

**Hedef:** Tinder/Happn kalitesinde, numeroloji + burç temelli kişisel günlük bildirimleri ve partner eşleşmesi olan, uçtan uca hukuki boyutları tamamlanmış, **API maliyeti çıkarmayan** bir arkadaşlık platformu.

**Tarih:** Ağustos 2026 · Kaynak: `research/` klasöründeki 15 rapor + Spark planı doğrulaması (13 Ağustos 2026).

---

## 0. Temel Kararlar (kanıtlı)

| Karar | Gerekçe |
|---|---|
| **Backend: Firebase Spark planı (₺0 aylık)** | Firestore 50K okuma/20K yazma günlük, Auth, FCM, Analytics/Crashlytics ücretsiz. Supabase Pro $25+/ay, diğer BaaS benzeri. `research/13` |
| **Yayın: Google Play önce, App Store paralel** | Türkiye'de Android ~%79 pazar payı. Play $25 tek sefer + 12 testçi/14 gün zorunlu kapalı test; Apple $99/yıl. Toplam ~$124 tek sefer. `research/14` |
| **Günlük 08:00 bildirimi: İSTEMCİ TARAFI deterministik** | `onSchedule` Spark'ta deploy EDİLEMEZ (Cloud Scheduler+PubSub Blaze ister — doğrulandı 13.08.2026). Numeroloji motoru istemcide çalıştığından günün mesajı deterministik; uygulama açılışında ertesi günün bildirimi `scheduleNotificationAsync` ile programlanır. **0 maliyet.** |
| **Eşleşme: Firestore trigger (event-driven)** | `onCall`/HTTP functions Spark'ta ÇALIŞMAZ; event-driven trigger'lar (Firestore onCreate) çalışır. `likes/{from}_{to}` yazılınca `matches/{pair}` oluşturma + Expo push API çağrısı Spark'ta çalışır. |
| **Push gönderimi: Expo Push Service** | iOS'ta APNs token sorununu çözer, tek token iki platform. `research/03` |
| **Fotoğraf: MVP'de harf avatar; sonra hibrit** | Cloud Storage Şubat 2026'dan beri Spark'ta sınırlı (eski bucket'lar Blaze ister). MVP harf avatar; v2'de Supabase Storage ücretsiz 1GB + Firestore URL saklama. |
| **Premium: RevenueCat** | Expo resmi önerisi, Play Billing v9 + StoreKit 2 uyumlu, Firebase Extension ile custom claims. `research/04` |

**Sıfır maliyet kuralı:** Hiçbir akış ücretli API'ye bağımlı değil. FCM/Analytics/Crashlytics sınırsız ücretsiz; Firestore kotası günlük sıfırlanır (aşım = gün sonuna kadar kapanma, fatura yok).

---

## Faz 0 — Firebase Kurulumu (kullanıcı onayı gerekli)
1. Firebase Console'da proje oluştur (Spark), `src/config/firebase.ts`'e config yapıştır
2. Auth: e-posta/şifre etkinleştir; Firestore: `firestore.rules` (projede hazır) deploy et
3. `npx eas init` → `EXPO_PROJECT_ID` doldur
4. FCM v1 + Expo push credentials (Android) — push için gerekenler `research/03`

## Faz 1 — Spark Uyumlu Kod (alt ajan: push + functions)
1. `functions/src/index.ts`: onCall/onSchedule KALDIR; onLikeCreated Firestore trigger'ı (eşleşme + Expo push); push token'ı istemciden doğrudan Firestore'a (`users/{uid}/pushToken`)
2. `src/services/notifications.ts`: kanal kurulumu, izin, günlük 08:00 scheduling (deterministik mesaj + burç), addPushTokenListener, temizlik
3. `DailyScreen`/`App`: bildirim kaydı + onboarding sonrası programlama
4. Kanıt: tüm jest suite + functions typecheck yeşil

## Faz 2 — Hukuki Belgeler (alt ajan: legal) → `docs/hukuk/`
1. KVKK Aydınlatma Metni + açık rızalar (operasyonel/pazarlama AYRI — Ocak 2026 KVKK duyurusu)
2. Gizlilik Politikası (VERBIS, veri saklama, silme hakkı — Apple uygulama içi hesap silme zorunlu)
3. Kullanım Koşulları (18+ şart, içerik kuralları, sorumluluk reddi)
4. Moderasyon/Rapor/Engelleme prosedürü (Play Restrict Declared Minors zorunlu + Child Safety)
5. Avukat inceleme notu (taslak belgeler, yasal sorumluluk)

## Faz 3 — Yayın Paketi (alt ajan: store) → `docs/yayin/`
1. Mağaza metinleri TR/EN: açıklama, farklılaşma argümanı (Apple 4.3(b) dating reddi — numeroloji vurgusu)
2. Data Safety form yanıtları + Privacy Policy URL + screenshot listesi
3. Google Play kapalı test planı (12 testçi, 14 gün) + testçi davet listesi
4. EAS yapılandırma: eas.json, EAS Submit adımları (Windows'tan iOS dahil)
5. İçerik derecelendirme (IARC Mature 17+)

## Faz 4 — Build + Test
1. `npx expo prebuild` + dev build (worklets kuruldu, android/ios native)
2. EAS Build preview (ücretsiz 30/ay kota — Android önce)
3. Cihaz test matrisi (Android 10-16, iOS 16-26) — `research/12`

## Faz 5 — Yayın + Büyüme
1. Play kapalı test → üretim (3-5 hafta, `research/14`); Apple inceleme (2.1 ret riski: eksiksiz paket)
2. RevenueCat entegrasyonu (Faz 5'e bırakıldı: önce organik büyüme)
3. Telemetri: Firebase Analytics + Crashlytics (ücretsiz), haftalık metrikler
4. `research/05` ürün kararları: haftada 3 push optimum (günde 1 = churn riski)

---

## Kanıt Kapıları (her faz sonunda)
- `npm run typecheck` (kök + functions) temiz
- `npm test` (jest, 29+ test) yeşil
- Değişen her ekran için mount testi
- Hukuk belgeleri için: avukat onayı (kullanıcı sorumluluğu)

## Maliyet Özeti
| Kalem | Tutar |
|---|---|
| Firebase Spark (API) | ₺0 / ay |
| EAS Build (free) | ₺0 (30 build/ay) |
| Google Play hesap | $25 (tek sefer) |
| Apple Developer | $99 / yıl |
| Supabase Storage (v2, fotoğraf) | $0 (1GB free) |
| **Toplam ilk yıl** | **~$124** |