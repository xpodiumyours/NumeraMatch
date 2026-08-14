# 01 — Google Play Yayın Hazırlığı

> Sürüm 1.0 · Ağustos 2026 · NumeraMatch (com.numeramatch.app)

## KISA CEVAP

Yeni kişisel hesapta yayına ulaşmak **3–5+ hafta** sürer: hesap + kimlik doğrulama (2–5 iş günü), kapalı test (12 testçi × 14 kesintisiz gün), üretim erişimi başvurusu (7 güne kadar), son inceleme. Ücret **25 USD tek seferlik** (~850–900 TL, yenileme yok). Dönüm noktaları: Data Safety formu, IARC derecelendirmesi, **Restrict Declared Minors (18+)** ve Child Safety Standards sertifikasyonu zorunlu (dating = çekirdek işlev → reşit olmayanları engelleme mecburen). Hesap silme: hem uygulama içi hem web URL **zorunlu** — mevcut kodda akış YOK, eklenmeli.

## KANIT

1. Kapalı test 12 testçi/14 gün + üretim erişimi: https://support.google.com/googleplay/android-developer/answer/14151465
2. Hesap açılışı, 25 USD kayıt ücreti, kimlik doğrulama: https://support.google.com/googleplay/android-developer/answer/6112435 · https://support.google.com/googleplay/android-developer/answer/10841920
3. Kapalı test adımları (testçi listesi, opt-in linki): https://support.google.com/googleplay/android-developer/answer/9845334
4. Data Safety formu (kapalı test dahil zorunlu; yalnız iç test muaf): https://support.google.com/googleplay/android-developer/answer/10787469
5. Hesap silme zorunluluğu (uygulama içi + web linki): https://support.google.com/googleplay/android-developer/answer/13327111
6. Age-Restricted Content & Restrict Declared Minors: https://support.google.com/googleplay/android-developer/answer/16302250
7. Child Safety Standards (Social/Dating kategorisi): https://support.google.com/googleplay/android-developer/answer/14747720
8. IARC / içerik derecelendirme: https://support.google.com/googleplay/answer/6209544 · https://www.esrb.org/esrb-ratings-criteria-for-non%E2%80%91game-apps/ (dating → en az Mature 17+)
9. İnceleme süreleri: https://primetestlab.com/blog/google-play-review-time-2026 · https://ptkd.com/journal/google-play-production-review-time

## ADIMLAR

### A. Geliştirici hesabı (Hafta 0 — hemen başla)

1. `play.google.com/console` → Google hesabınla kaydol → Developer Distribution Agreement'ı kabul et.
2. **25 USD** öde. Kart kuralları: Visa/Mastercard (uluslararası işleme açık), prepaid/virtual kart **kabul edilmez**. Yasal adınla eşleşen kart + kimlik istenir; eşleşmezse ücret iade edilmez.
3. Hesap tipi: **Kişisel (Personal)** seç — 13 Kasım 2023 sonrası açılan kişisel hesaplar test zorunluluğuna tabidir.
4. Kimlik doğrulama: Play Console mobil uygulamasıyla gerçek bir Android cihaza erişimin olduğunu doğrula; hükümet kimliği (TC kimlik/pasaport) ve eşleşen kart bilgisi yükle. 2–5 iş günü sürer; doğrulanmadan hiçbir track'e yayın yapılamaz.
5. Türkiye merkezli ödeme profili: varsayılan para birimi USD'dir; abonelik fiyatları mağazada TRY ile gösterilir (₺99,99/ay).

### B. Uygulama ve mağaza listesi (verifikasyonla paralel)

6. Play Console → **Create app**: adı "NumeraMatch", dili Türkçe, uygulama tipi Uygulama, **ücretsiz**; paket adı `com.numeramatch.app` (app.json ile birebir aynı — değiştirilemez).
7. **Store listing** (Türkçe, TR pazarı öncelikli): kısa açıklama ≤ 80 karakter, uzun açıklama, 6+ ekran görüntüsü (bkz. `03-magaza-metinleri.md`), 1024×512 feature graphic, 512×512 ikon. İkon = uygulama mağaza ikonu, `assets/icon.png`'den ayrı tasarlanacak (mevcut `assets/notification-icon.png` yalnızca bildirim ikonudur).
8. **Data Safety formu** (App content sayfası) — aşağıdaki tabloya göre doldur. Kapalı test dahil her track için zorunlu; yalnız iç test muaftır.
9. **İçerik derecelendirme (IARC)**: anketi doldur → dating uygulamaları **en az Mature 17+** alır (ESRB kuralı); bölgesel görünüm TR'de genellikle **18+** çıkar. Anket cevap anahtarı aşağıda.
10. **Politikalar**: Target audience (18+), Family policy hedefi DEĞİL, **Restrict Declared Minors** (aşağıda), Child Safety Standards sertifikasyonu, Data deletion (hesap silme) URL'si.
11. Gizlilik politikası URL'si gir (zorunlu) — `docs/hukuk/02` henüz yok; hosting için bkz. `05-yayin-checklist.md` adım 5.

### C. Kapalı test — 12 testçi × 14 gün (ZAMAN KRİTİK)

12. `Testing > Closed testing > Manage track` → ilk sürümü **AAB** olarak yükle (Google Play yeni uygulamalarda APK kabul etmez; AAB'yi `eas build -p android --profile production` üretir — bkz. `04-eas-yayin.md`).
13. İlk kapalı test sürümü **elle incelemeye** girer: 7 güne kadar sürebilir — bu süre 14 güne sayılmaz, erkenden yükle.
14. **Testers** sekmesi → `Create email list` → **en az 13–15** e-posta ekle (gmail/Google Workspace zorunlu; şirket e-postası çalışmaz). Listeyi track'e **atamayı unutma** (checkbox).
15. Feedback kanalı gir (destek e-postası veya form).
16. **Opt-in linki** testçilere gönder: `https://play.google.com/apps/testing/com.numeramatch.app`. Testçi linke tıklayıp "Become a tester" demeden 14 günlük sayaç **başlamaz**; her testçi kendi opt-in'iyle başlar → son 12.'nin opt-in'iyle takvim netleşir.
17. 14 gün boyunca: her gün testçi sayısını kontrol et (12 altına düşerse sayaç kesilir), testçileri uygulamayı açmaya teşvik et, gün 7'de ara not, gün 13'te hatırlatma.
18. Süre dolunca Dashboard'da **"Apply for production"** görünür → 3 bölümlü anketi doldur (test sürecin, uygulaman, üretim hazırlığın). Karar e-postayla gelir: genellikle 7 gün veya daha az.

### D. Üretim (Production) sürümü

19. **Production** track → yeni sürüm → AAB yükle → tam üretim kademeli yayını seç (%10 → %50 → %100).
20. İlk üretim incelemesi yeni hesapta **7 güne kadar** sürebilir; sonraki güncellemeler saatler-2 gün.
21. Yayın sonrası: Play App Signing anahtarı Play Console'da saklanır (EAS keystore'undan ayrıdır — aşağıya bakma).

### E. Data Safety formu — cevap tablosu

| Soru | Cevap | Açıklama |
|---|---|---|
| Veri toplanıyor mu? | **Evet** | Kişisel + kullanıcı içeriği + cihaz kimlikleri |
| **Kişisel bilgiler** (ad, e-posta, doğum tarihi) | **Evet** | Kayıt/profil; doğum tarihi 18+ kontrolü |
| **Konum** | **HAYIR** | Uygulama konum istemez |
| **İçerik** (profil bio, fotoğraf, sohbet mesajları) | **Evet** | Kullanıcı üretimi içerik |
| **Cihaz kimlikleri** | **Evet** | Push token, Firebase kurulum kimliği, cihaz modeli |
| **Finans / ödeme** | **Hayır** | Ödeme mağaza tarafından (Play/Apple) yapılır, uygulama görmez |
| **Saklama** | Cihazda + sunucuda | AsyncStorage (cihaz) + Firestore (sunucu) |
| **Şifreleme (aktarım)** | Evet | HTTPS (Firebase) |
| **Şifreleme (durağan)** | Evet | Firestore şifreli |
| **Silme isteği** | Evet | Uygulama içi + web URL |
| **Paylaşım** | Firebase/Google alt yapısı | Üçüncü taraf (reklam/analitik) paylaşımı YOK |
| Gizlilik politikası URL | Zorunlu | docs/hukuk/02'den üretilecek |

### F. IARC anketi — cevap anahtarı

| Bölüm | Cevap | Sonuç etkisi |
|---|---|---|
| Şiddet | Hayır / yok | — |
| Cinsel içerik / imâ | En düşük seviye ("hiç" veya "hafif imâ" — sohbet UGC olarak işaretlenir) | Mature 17+ |
| Küfür/hakaret | Yok (küfür filtresi planlanıyorsa "yok") | — |
| Kullanıcı etkileşimi ("Users Interact" / chats) | **Evet — sohbet/mesajlaşma** | "Chats" descriptor'ı eklenir |
| Konum paylaşımı | **Hayır** | — |
| Alkol/uyuşturucu/kumar | Hayır | — |

> Beklenti: **Mature 17+** (ESRB) ve TR listesinde IARC üzerinden **18+**. Anketi dürüst doldur; eksik beyan inceleme reddi ve mağaza kaldırma riskidir.

### G. Restrict Declared Minors + Child Safety Standards

22. **Restrict Declared Minors** (App content > Age-restricted content): eşleştirme/tanışma **çekirdek işlevi** olduğundan zorunlu → reşit olmayanların özelliklere erişimi yaş beyanıyla engellenir. Uygulamada doğum tarihi girişiyle yaş kapısı var (Onboarding), 18 altı → kayıt reddi kodda doğrulanmalı (mevcut durumda yalnızca form alanı — TODO: hard gate).
23. **Child Safety Standards sertifikasyonu** (Social/Dating kategorisi): (a) yayınlanmış CSAE standartları web sayfası (ör. `numeramatch.com/cocuk-guvenligi` — gizlilik politikasıyla aynı host), (b) uygulama içi geri bildirim/bildirim mekanizması (destek e-postası yeterli — uygulama içinden ulaşılabilir olmalı), (c) CSAM'ı ele alma prosedürü (rapor → kaldır → ilgili makam), (d) iletişim sorumlusu adı + e-posta (Play Console'a girilir).

### H. Hesap silme prosedürü (yayın ÖNCESİ kod işi)

24. Play (User Data policy): uygulama içi hesap silme **+** web kaynağı URL'si. Web linki form üzerinden silme talebi kabul etmeli (ör. Google Forms / basit HTML form) — kullanıcı uygulamayı silmiş olsa bile çalışmalı.
25. Mevcut kodda **hesap silme akışı YOK** (ProfileScreen'de silme yok). Eklenmeli: `ProfileScreen` → "Hesabı Sil" → onay → Firestore kullanıcı verisi + Auth kullanıcısı silinir; abonelik varsa kullanıcıya mağaza aboneliğini iptal etmesi bildirilir. "Dondurma" (freeze) silme sayılmaz.
26. Data Safety formuna Data deletion bölümü: silme yöntemi = "uygulama içinde + web linki", web linkini gir.

### I. Türkiye'de maliyet ve ücretler

| Kalem | Tutar | Not |
|---|---|---|
| Play geliştirici hesabı | 25 USD tek seferlik (~850–900 TL) | Yenileme yok, sınırsız uygulama |
| Apple Developer Program | 99 USD/yıl (~3.500 TL) | Bkz. `02-apple-hazirlik.md` |
| Firebase (Spark) | 0 TL | Kotalar: bkz. `05-yayin-checklist.md` |
| Firebase Hosting (ops.) | 0 TL (Spark: 10 GB depo/ay) | Gizlilik politikası için GitHub Pages/Netlify önerilir |

### J. Genel zaman çizelgesi (yeni kişisel hesap)

| Hafta | İş |
|---|---|
| 0 | Hesap + kimlik doğrulama + store listing + Data Safety + IARC |
| 1 | Kapalı test AAB'si yükle (ilk inceleme ≤ 7 gün), testçi listesi, opt-in |
| 2 | 14 günlük kapalı test penceresi |
| 3 | Production access başvurusu (≤ 7 gün) + üretim incelemesi |
| 4+ | Canlı yayın, aşamalı rollout |
