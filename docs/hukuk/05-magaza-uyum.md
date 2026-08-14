# Mağaza Uyum Belgeleri — Google Play ve Apple App Store

| | |
|---|---|
| **Sürüm** | 1.0 (Taslak) |
| **Tarih** | Ağustos 2026 |
| **Hazırlayan** | NumeraMatch taslak |
| **Durum** | TASLAK — Yayın öncesi her iki mağazanın güncel politika metinleriyle karşılaştırma ve avukat onayı ZORUNLUDUR |

> Bu belge; Google Play ve Apple App Store'da yayın için gerekli uyum adımlarını, derecelendirmeleri, form beyanlarını ve reddedilme risklerine karşı farklılaşma stratejisini özetler.

---

## A. GOOGLE PLAY (Android)

### 1. Kategori ve Hedef Kitle

- Kategori: **Dating** (mağaza listesinde "Dating" olarak beyan edilir — bu beyan, Child Safety Standards kapsamını aktifleştirir, bkz. Dipnot 1).
- Hedef kitle: **18 ve üzeri** ("Target audience: 18+").

### 2. Restrict Declared Minors (Yaş Kısıtlaması)

Google Play'in **"Age-Restricted Content and Functionality"** politikası uyarınca, çekirdek işlevi eşleşme/tanışma (matchmaking/dating) olan uygulamaların, 18 yaş altı olarak beyan edilen kullanıcıları engelleyen Play Console ayarlarını kullanması **zorunludur** (28 Ocak 2026'dan itibaren; politika 26 Ağustos 2026'dan itibaren anonim/random sohbet uygulamalarına da genişlemiştir) (bkz. Dipnot 2, 3):

- [x] Play Console → App content → **Restrict Declared Minors** ayarı etkinleştirilecek.
- [x] Uygulama içi kayıt akışında doğum tarihi beyanı zorunlu; 18 yaş altı beyan reddedilir.
- [x] Google'ın hesap düzeyindeki yaş sinyalleriyle uyumlu çalışılması (kullanıcının Google hesabında 18 yaş altı bilgisi varsa uygulama erişimi engellenir).
- [ ] *(Opsiyonel, değerlendirilecek)* Harici yaş doğrulama (eID vb.) — Türkiye pazarı için şart değildir; e-Devlet tabanlı doğrulama 1 Kasım 2026 sonrası mevzuat gelişmelerine göre değerlendirilecektir (bkz. Dipnot 4).

### 3. Child Safety Standards (Çocuk Güvenliği Standartları)

Dating kategorisinde yayınlanan tüm uygulamalar kapsamda (kullanıcılar arasında çocuk bulunsa dahi) (bkz. Dipnot 1):

| Gereklilik | Durum |
|---|---|
| CSAE'yi açıkça yasaklayan **yayımlanmış standartlar** (help center / topluluk kuralları) — Uygulama adı ve geliştirici adı referanslı | ✅ `04-moderasyon-proseduru.md` Bölüm 4 + [URL] |
| **Uygulama içi geri bildirim mekanizması** (Raporla butonu; uygulamadan çıkmadan ulaşılabilir) | ✅ Uygulama içi "Raporla" akışı |
| **CSAM ele alışı** (bilgi edinildiğinde kaldırma + yasal uyum) | ✅ Bölüm 4 süreci |
| **Çocuk güvenliği mevzuatına uyum** | ✅ 18+ gating; 7578/5651 uyum takibi (1 Kasım 2026) |
| **Çocuk Güvenliği İrtibat Kişisi** (Play Console'da beyan edilir) | ⬜ [CHILDSAFETY@EPOSTA] atanacak |

### 4. IARC İçerik Derecelendirmesi

Tüm uygulamalar IARC derecelendirmesine sahip olmalıdır; anket Play Console'da doldurulur (bkz. Dipnot 5). Dating uygulaması için öngörülen anket yanıtları:

| Anket Sorusu (özet) | Yanıt |
|---|---|
| Uygulama türü | Sosyal / İletişim |
| Birincil amaç tanışma/dating mi? | **Evet** |
| Halka açık çıplaklık paylaşımına izin veriyor mu? | **Hayır** |
| Gerçek dünya grafik şiddet paylaşımı? | **Hayır** |
| Kullanıcının kesin konumu diğer kullanıcılarla paylaşılıyor mu? | **Hayır** |
| Dijital ürün satışı var mı? | **Evet** (premium abonelik — mağaza içi satın alma) |
| Hedef kitle | **18 and over** |

**Beklenen sonuç:** **IARC Mature 17+** (cinsel içerik/sağlam dil işaretçilerine bağlı olarak; anket yanıtlarına göre otomatik hesaplanır — yanıtlar dürüst verilmeli, yanlış beyan mağazadan kaldırmaya yol açabilir).

### 5. Data Safety Formu (Beyan Yanıtları)

Google Play'in Data Safety formu 14 veri kategorisini sorar; üçüncü taraf SDK'lar (Firebase, RevenueCat) da beyan edilir (bkz. Dipnot 6, 7):

| Veri Kategorisi | Toplanıyor mu? | Amaç | Paylaşılıyor mu? | Opsiyonel mi? | Kullanıcı silme talep edebilir mi? |
|---|---|---|---|---|---|
| Konum | Hayır | — | — | — | — |
| Kişisel bilgiler — Ad | **Evet** | Uygulama işlevi (profil) | Hayır | Hayır | Evet |
| Kişisel bilgiler — E-posta | **Evet** | Hesap yönetimi | Hayır | Hayır | Evet |
| Kişisel bilgiler — Cinsiyet / yaş / doğum tarihi | **Evet** (doğum tarihi) | 18+ kontrolü, kişiselleştirme | Hayır | Hayır | Evet |
| Kişisel bilgiler — Fotoğraf | **Evet** (kullanıcı yüklerse) | Profil | Hayır | **Evet** | Evet |
| Kişisel bilgiler — Diğer (bio, mesajlar) | **Evet** | Uygulama işlevi | Hayır | Hayır | Evet |
| Sağlık ve fitness | Hayır | — | — | — | — |
| Finansal bilgiler | Hayır (ödeme mağazada) | — | — | — | — |
| Alışveriş geçmişi | **Evet** (abonelik durumu) | Abonelik yönetimi | Hayır | Hayır | Evet |
| Mesajlar | **Evet** (sohbet) | Uygulama işlevi | Hayır | Hayır | Evet |
| Çerezler veya benzeri teknolojiler | **Evet** (Firebase Analytics — rızaya tabi) | Analitik | Hayır | **Evet** | Evet |
| Uygulama etkileşimi | **Evet** (analytics — rızaya tabi) | Analitik | Hayır | **Evet** | Evet |
| Günlük kayıtları / çökmeler | **Evet** (Crashlytics varsa) | Uygulama işleyişi | Hayır | Hayır | Evet |
| Cihaz veya diğer kimlikler | **Evet** (Firebase installation ID, push token) | Bildirim, analitik | Hayır | Kısmen | Evet |

**Ek zorunluluklar:**
- **Hesap silme URL'si** (uygulama yüklü olmasa bile erişilebilir, HTTPS, giriş gerektirmeyen): https://numermatch.com/hesap-silme (bkz. Dipnot 6, 8).
- İletimde şifreleme: **Evet** (TLS).
- Form yanıtları ile `02-gizlilik-politikasi.md` **birebir tutarlı** olmalıdır.

### 6. Play'in Dating Uygulamalarından Beklentileri (özet)

- Yaş doğrulama ve 18+ gating (Restrict Declared Minors) — en önemli vurgu.
- Child Safety Standards belgeleri ve irtibat kişisi.
- Doğru IARC derecelendirmesi ve hedef kitle beyanı.
- Data Safety formunun SDK'lar dahil eksiksiz doldurulması.
- Uygulama içi kullanıcı geri bildirim (raporlama) mekanizması.

---

## B. APPLE APP STORE (iOS)

### 1. Kılavuz 1.1.4 — İçerik Yasağı

Kılavuz 1.1.4; açık cinsel/pornografik içerik ile **"hook-up" uygulamalarını** reddeder (bkz. Dipnot 9). NumeraMatch için kritik sınır:

- Uygulamada **cinsel içerik yoktur**: profil fotoğrafları ve mesajlar moderasyona tabidir; 18+ sohbet yoktur, cinsel hizmet teklifi/üyelik sunulmaz.
- Uygulama "hook-up" değil, **numeroloji/burç odaklı arkadaşlık ve tanışma** hizmetidir. Bu pozisyon, inceleme notunda ve mağaza açıklamasında açıkça ifade edilmelidir.

### 2. Kılavuz 4.3(b) — Dating Kategorisinde Farklılaşma (Spam Riskleri)

Apple, 9 Haziran 2026 güncellemesiyle 4.3(b)'yi sıkılaştırdı: **dating** kategorisi "well established" kategoriler arasında sayılır ve yeni başvurular **"meaningfully different or improved experience"** sunmadıkça reddedilir; ayrıca mevcut uygulamalar da güncellenmezse kaldırılabilir (bkz. Dipnot 10, 11).

**Farklılaşma kanıtı olarak sunulacak özellikler (Review Note için taslak):**

1. **Numeroloji tabanlı eşleşme motoru:** isim + doğum tarihi hesaplamaları (yaşam yolu sayısı, kader sayısı, uyum puanı) ile burç uyumu birleşimi — klasik "swipe + profil" akışından farklı, algoritmik bir eşleştirme.
2. **Günlük numeroloji/burç bildirimi:** kişiselleştirilmiş günlük içerik (push — operasyonel kategori).
3. Uyum analizi raporları (karşılaştırmalı profil uyumu).
4. 18+ hedef kitle, moderasyonlu sohbet, rapor/engelleme.

**Kabul kriteri için ayrıca:** Yüksek kaliteli tasarım, doldurulmuş meta veriler, demo hesap/ekran kaydı, App Review'a iletilen açıklayıcı not.

### 3. Kılavuz 5.1.1(v) — Hesap Silme

Uygulama içi hesap silme zorunludur (bkz. Dipnot 12):

- [x] **Ayarlar → Hesap → Hesabı Sil** — kolay bulunur, tek dokunuşla başlar.
- [x] Silme işlemi; hesap kaydı + ilişkili kişisel veriler (profil, bio, fotoğraf, sohbet) dahil **kalıcıdır**; deaktivasyon değildir.
- [x] 30 gün içinde tamamlanır, e-posta ile teyit verilir.
- [x] Kimlik doğrulama için yalnızca kayıtlı e-postaya kod gönderilir (telefon/e-posta zorunluluğu yok).
- [x] Abonelik uyarısı: silme öncesi "mağaza aboneliğiniz iptal edilmez; ayrıca iptal edin" bildirimi + `showManageSubscriptions` (iOS 15+) veya apps.apple.com/account/subscriptions yönlendirmesi.
- [ ] Sign in with Apple kullanılıyorsa: silme akışında Apple REST API ile token **revoke** edilmelidir (örn. POST https://appleid.apple.com/auth/revoke). *(NumeraMatch e-posta + şifre kullanacaksa bu adım uygulanmaz; karar netleştirilmelidir.)*
- [x] Gizlilik Politikası'nda silme prosedürü açıklanmıştır (`02-gizlilik-politikasi.md` Bölüm 8.2).

### 4. Abonelik Şeffaflığı (3.1.1 ve 5.1.1)

- Premium abonelik (₺99,99/ay), mağaza içi satın alma (IAP) ile sunulur; harici ödeme bağlantısı yoktur.
- Uygulama içi metinlerde abonelik süresi, fiyat ve otomatik yenileme açıkça belirtilir (Kullanım Koşulları Bölüm 6).
- İptal yolu mağaza içinden (Ayarlar → Abonelikler) gösterilir; abonelik şartları Kullanım Koşulları'nda linklenir.
- Yanıltıcı ücretsiz deneme/promosyon sunulmayacaktır (varsa kurallara uygun beyan).

### 5. Derecelendirme: 17+

App Store Connect yaş derecelendirme anketinde aşağıdaki yanıtlar 17+ sonucu verir (bkz. Dipnot 13, 14):

| İçerik Descriptoru | Yanıt |
|---|---|
| Cinsel içerik veya çıplaklık | "Sık veya yoğun" DEĞİL; uygulama bu içeriği içermez — ancak kullanıcı üretimi içerik (UGC) ve sohbet varlığı nedeniyle anket yanıtları 17+ derecelendirmeye çekilir |
| Argo/kaba dil | Yok (moderasyonlu) |
| Alkol/tütün/uyuşturucu referansları | Yok |
| Şiddet | Yok |
| Kumar | Yok |
| Kullanıcı üretimi içerik / sohbet | **Evet — mevcut** (UGC + mesajlaşma) |

Uygulama UGC ve mesajlaşma içerdiği ve 18+ hedef kitleye yönelik olduğu için **17+ derecelendirme beyan edilecek** (ABD/global görünüm; bölgesel derecelendirmeler mağaza tarafından uyarlanır).

### 6. Kılavuz 1.2 — Kullanıcı Üretimi İçerik

Şubat 2026 güncellemesiyle UGC kuralı anonim/random sohbet uygulamalarını da kapsadı (bkz. Dipnot 15). NumeraMatch'te sohbet eşleşme sonrası ve her iki kullanıcının bilgisi dahilinde olduğundan "random chat" kapsamı dışındadır; ancak yine de:

- [x] Filtreleme + raporlama + engelleme (04-moderasyon-proseduru)
- [x] Yayımlanmış iletişim bilgisi (destek e-postası)
- [x] 1.1.4 uyumlu içerik yasağı ve moderasyonu

---

## C. Yayın Öncesi Kontrol Listesi (Özet)

| # | Adım | Kaynak |
|---|---|---|
| 1 | Play Console: Restrict Declared Minors etkinleştir | A.2 |
| 2 | Play Console: Child Safety Standards beyanı + irtibat kişisi | A.3 |
| 3 | Play Console: IARC anketi (hedef: Mature 17+) | A.4 |
| 4 | Play Console: Data Safety formu (Firebase/RevenueCat dahil) | A.5 |
| 5 | Hesap silme URL'si yayınla (HTTPS, girişsiz) | A.5 |
| 6 | App Store Connect: 17+ derecelendirme + UGC beyanı | B.5 |
| 7 | App Store Connect: uygulama içi hesap silme akışı + abonelik uyarısı | B.3, B.4 |
| 8 | App Review notu: 4.3(b) farklılaşma kanıtı (numeroloji motoru) | B.2 |
| 9 | Gizlilik Politikası + Kullanım Koşulları URL'leri her iki mağazada | 02, 03 numaralı belgeler |
| 10 | KVKK: aydınlatma + parçalı rıza + VERBİS (avukat onayı) | 01 numaralı belge |

---

## Dipnotlar (Kaynak URL'ler)

1. Google Play, "Learning more about our Child Safety Standards policy" (Social ve Dating kategorileri; Dating = Play Console'da "Dating" beyanı yapan uygulama): https://support.google.com/googleplay/android-developer/answer/14747720?hl=en
2. Google Play, "Age-Restricted Content and Functionality" (Restrict Declared Minors; 28.01.2026; anonim/random sohbet genişlemesi 26.08.2026): https://support.google.com/googleplay/android-developer/answer/16302250?hl=en
3. eIDAS Pro — Play dating yaş kuralları analizi (28.01.2026 zorunluluğu): https://eidas-pro.com/blog/google-play-dating-app-age-rules-eid
4. 7578 sayılı Kanun (RG 01.05.2026, 33240) — e-Devlet token tabanlı yaş doğrulama modeli; 1 Kasım 2026 yürürlük: https://www.yilmaztatlihukuk.com/post/turkiyede-cocuklar-icin-sosyal-medya-yasagi-7578-sayili-kanun
5. Google Play, "Content Ratings" (IARC anketi; Mature 17+ tanımı): https://support.google.com/googleplay/android-developer/answer/9898843?hl=en
6. Google Play, "Provide information for Google Play's Data safety section" (form, SDK beyanları, hesap silme URL'si): https://support.google.com/googleplay/android-developer/answer/10787469
7. Firebase, "Prepare for Google Play's data disclosure requirements": https://firebase.google.com/docs/android/play-data-disclosure — AppLander Data Safety kılavuzu (14 kategori, SDK beyanı, deletion URL): https://applander.io/blog/google-play-data-safety-form-complete-guide
8. Google Play Developer Program Policy (Data safety section): https://support.google.com/googleplay/android-developer/answer/17190352?hl=en
9. Apple, "App Review Guidelines" — 1.1.4 (overtly sexual material, hookup apps): https://developer.apple.com/app-store/review/guidelines/
10. Apple, "App Review Guidelines" — 4.3(b) (dating dahil doymuş kategoriler; "meaningfully different" şartı): https://developer.apple.com/app-store/review/guidelines/
11. Apple Newsroom, "Updated Apple Developer Program License Agreement and App Review Guidelines" (4.3(b) netleştirmesi): https://developer.apple.com/news/?id=a233fmpw — 9to5Mac analizi (9 Haziran 2026): https://9to5mac.com/2026/06/09/apple-tightens-app-review-guidelines-against-apps-that-do-not-add-value-to-the-app-store/ — AppCompliance analizi: https://appcompliance.io/blog/apple-2026-app-review-guideline-changes/
12. Apple, "Offering account deletion in your app" (5.1.1(v); deaktivasyon yetersizliği; Sign in with Apple revoke; abonelik uyarısı): https://developer.apple.com/support/offering-account-deletion-in-your-app/
13. Apple, "Age ratings values and definitions" (17+ tanımı): https://developer.apple.com/help/app-store-connect/reference/age-ratings
14. Apple, "Set an app age rating": https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating/
15. Apple, "App Review Guidelines" — 1.2 UGC (Şubat 2026 güncellemesi: random/anonymous chat kapsamda): https://developer.apple.com/app-store/review/guidelines/ — https://appcompliance.io/blog/apple-2026-app-review-guideline-changes/