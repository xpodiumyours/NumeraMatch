# 02 — Apple App Store Yayın Hazırlığı

> Sürüm 1.0 · Ağustos 2026 · NumeraMatch (com.numeramatch.app)

## KISA CEVAP

Apple Developer Program **99 USD/yıl** (~3.500 TL). Asıl engel **Guideline 4.3(b)**: 9 Haziran 2026 itibarıyla "dating" adıyla anılan kategoriye yeni uygulama kabul edilmez — "meaningfully different or improved experience" kanıtlanmalı. NumeraMatch'in kanıtı: **numeroloji + burç uyum motoru** (Pisagor sayıları, isim+doğum tarihi hesaplaması, uyum skoru). Ayrıca: 1.1.4 (cinsel içerik yok — hookup görüntüsü verme), 17+ derecelendirme anketi, 3.1.2 abonelik şeffaflığı + **restore butonu (mevcut kodda YOK — `src/screens/PremiumScreen.tsx`'e eklenmeli)**, 5.1.1(v) uygulama içi hesap silme (mevcut kodda YOK), Privacy Nutrition Labels. Google Play'den sonra, paralel başvuru.

## KANIT

1. App Review Guidelines (2.1, 1.1.4, 3.1.2, 4.3(b), 5.1.1, 2.3.6, 2.3.8): https://developer.apple.com/app-store/review/guidelines/
2. 4.3(b) Haziran 2026 sıkılaştırması: https://appcompliance.io/blog/apple-2026-app-review-guideline-changes/ · https://www.macrumors.com/2026/06/09/app-store-guidelines-low-quality-apps/
3. Uygulama içi hesap silme zorunluluğu: https://developer.apple.com/support/offering-account-deletion-in-your-app/
4. 5.1.1(v) reddetme çözümleri ve abonelik uyarısı: https://ptkd.com/journal/rejection-account-deletion-guideline-fix · https://ptkd.com/journal/guideline-5-1-1-account-deletion-requirement-fix
5. Yaş derecelendirme anketi + değerler: https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating/ · https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/
6. Abonelik şeffaflığı (3.1.2 pratik kurallar): https://iossubmissionguide.com/subscription-compliance-guide/
7. 4.3 ret → farklılaşma kanıtı ve Reviewer Notes şablonu: https://aitoolsguidebook.com/en/articles/app-review-4-3-b-rejection/
8. Developer Program ücreti: https://www.iconikai.com/blog/google-play-developer-account-fee-2026

## ADIMLAR

### A. Program ve kurulum

1. `developer.apple.com` → Enroll → **99 USD/yıl**. Kişisel (Individual) hesap yeterli; D-U-N-S gerektirmez.
2. App Store Connect → **+** → yeni uygulama: platform iOS, ad "NumeraMatch", birincil dil Türkçe (TR pazarı), Bundle ID **`com.numeramatch.app`** (app.json ile aynı), SKU `NUMERAMATCH-001`.
3. **App Information**: kategori **Sosyal Ağ (Social Networking)** altında "Dating" alt kategorisi YOKTUR — ana kategori seçimi inceleme riski taşır; "Social Networking" güvenli, açıklamada tanışma amacını açıkça yaz. Privacy Policy URL'si gir (docs/hukuk/02'den üretilecek).
4. Yaş derecelendirme anketi (bkz. F) → **17+** hedefle.
5. Apple Developer Program'da **2FA** kur (hesap koruması + API key kullanımı için, bkz. `04-eas-yayin.md`).

### B. Guideline 2.1 — "Complete Information" redleri ve önleme

- **2.1.1/Binary**: eksik bilgi → her inceleme talebinde eksiksiz: demo hesap, uygulama açıklaması, destek URL'si, iletişim e-postası.
- **2.1.4 (ret gecikmesi)**: 1. inceleme 24–72 saat; placeholder içerik, "yakında gelecek" özellikler → anında ret riski. NumeraMatch mevcut haliyle mock/demo modda — **Firebase yapılandırılmadan (IS_FIREBASE_CONFIGURED=false) iOS build'i incelemeye GÖNDERME**; demo kısıtlaması Review Notes'a yazılmaz, çünkü inceleme gerçek işlevsellik arar.
- **2.1.1 Login**: uygulama kayıt istiyorsa incelemeye **dolu test hesabı** ver (Review Notes: "Reviewer account: test@numeramatch.com / şifre").
- **2.1.6**: veri saklama politikası (Firebase AB sunucu bölgesi seçiliyse belirt).

### C. Guideline 4.3(b) — Dating farklılaşma KANITI (hayati)

9 Haziran 2026 sonrası metin: dating adıyla anılıyor, "meaningfully different" şartı açık. Kanıt = **yapıdaki gerçek fark**, kozmetik değil.

**Uygulama açıklamasına yazılacak numeroloji vurgusu (madde madde):**
1. **Uyum Motoru**: Tinder/Bumble'daki rastgele görünüm yerine, isim + doğum tarihinden hesaplanan **Pisagor Yaşam Yolu, Kader ve Kişilik sayıları** ile iki kişi arasında **sayısal uyum skoru (0–100)** üretilir; swipe akışı skor üzerinden sıralanır.
2. **Çift yönlü analiz**: profil kartında yalnızca fotoğraf değil, adayın sayı profilinin görünmesi; eşleşme sonrası **detaylı uyum raporu** (hangi sayılar uyumlu, hangileri çatışır, öneriler).
3. **Burç entegrasyonu**: doğum tarihinden hesaplanan burç, numeroloji profiliyle birleştirilir — yalnızca burç uygulamasından farklı olarak eşleştirme algoritmasının girdisi olarak kullanılır.
4. **Günlük içerik**: kullanıcının kendi Yaşam Yolu + burcuna özel günlük mesaj ve sayı bildirimi (DailyScreen) — rakiplerde bulunmayan düzenli etkileşim.
5. **Amaç odaklı topluluk**: "astroloji/numeroloji ilgisi olan yetişkinler için anlamlı bağ kurma" — hedef kitle ve kullanım senaryosu genel dating'den ayrışır.
6. **Premium içerik**: uyum analizi ve öncelikli sohbet premium'da (₺99,99/ay) — içerik değeri abonelikle hizalanır.

**Review Notes şablonu (App Store Connect > App Review Information):**
```
Hello reviewer,
NumeraMatch is a matchmaking app built on a proprietary numerology
(Pythagorean) + zodiac compatibility engine. Unlike swipe-based dating apps,
every candidate card is ranked by a 0-100 numeric compatibility score computed
from the user's name and birth date (Life Path, Destiny, Personality numbers).
A match unlocks a detailed compatibility report. The daily feed personalizes
content per the user's own numbers and zodiac sign. Screenshots 1-2 show the
compatibility score directly on the discovery cards.
```

6. Ekran görüntülerinin **ilki** uyum skorunu göstermeli (reviewer aramadan bulsun); açıklamanın **ilk 2 satırı** farklılaşmayı anlatmalı.
7. 4.3 ret gelirse: önce gerçek farklılaşma ekle (kozmetik DEĞİL), sonra itiraz — kanıtsız itiraz genelde kaybedilir.

### D. Guideline 1.1.4 + 1.2 — İçerik kuralları

- **1.1.4**: açık cinsel içerik, pornografi, "hookup" (sadece cinsel birliktelik amaçlı) uygulamaları reddedilir. NumeraMatch tanışma/arkadaşlık olarak konumlanır; ikon, açıklama ve ekran görüntülerinde cinsel imâ YOK.
- **1.2 (UGC — Şubat 2026 itibarıyla anonim/rastgele sohbetler açıkça kapsamda)**: sohbet UGC'dir → **bildirme (report), engelleme (block), filtreleme** mekanizması ve **yayınlanmış iletişim bilgisi** gerekir. Mevcut kodda raporlama/engelleme YOK — yayın öncesi eklenmeli (ChatScreen + Profil kartı).
- 18+ yaş kapısı: Onboarding'de doğum tarihi girişi var; 18 altı **kod seviyesinde reddedilmeli** (mevcut durumda form alanı — TODO: hard gate).
- Küfür/hakaret: kullanıcı adı/bio'da filtre planı (en azından topluluk kuralları + raporlama).

### E. Guideline 3.1.2 — Abonelik (₺99,99/ay)

- Abonelik süresi **en az 7 gün** olmalı: "7 gün ücretsiz deneme" mevcut metin uyumlu.
- Satın alma öncesi **net gösterim**: fiyat (₺99,99/ay), dönem, otomatik yenileme metni ("abonelik otomatik yenilenir, iptal edilmediği sürece"), deneme koşulları — PremiumScreen'de bu bilgi mevcut metinle tamamlanmalı (3.1.2(c)).
- **Restore butonu YOK**: `src/screens/PremiumScreen.tsx` satır ~60'ta satın alma butonu var ama "Satın Alımları Geri Yükle" (Restore Purchases) eklenmeli — iOS incelemesi bunu arar (3.1.1: geri yükleme akışı zorunlu).
- Gerçek ödeme SDK'sı yok (mock): **RevenueCat veya StoreKit** entegrasyonu yayın öncesi şart; Play öncelikli yayın için önce Google Play Billing, iOS'a geçişte StoreKit/RevenueCat.
- Bölge fiyatı: TR'de ₺99,99 — App Store Connect'ta TRY cinsinden doğrula.

### F. 17+ derecelendirme anketi — cevap anahtarı

| Anket sorusu | Cevap | Etki |
|---|---|---|
| Sexual Content / Nudity | **Hiç yok** (kullanıcı içeriği riski: "Infrequent sexual content or nudity" işaretlenirse 17+ otomatik) | 17+ |
| Mature or Suggestive Themes | Yok / minimal | 17+ |
| Profanity / Crude Humor | Yok | — |
| Alcohol/Tobacco/Drugs | Yok | — |
| Violence | Yok | — |
| Gambling | Yok | — |
| Unrestricted Web Access | **Hayır** | — |
| **Users Interact** (capability) | **Evet** | 17+; "social media" olarak işaretlenir |
| **Unrestricted access to external content / sharing location** | Hayır | — |

> Sonuç: **17+** hedeflenir (dating + UGC). 2.3.6: anketi dürüst doldur. 2.3.8: ekran görüntüleri ve ikon **4+ seviyesine uygun** olmalı (yaş derecesi 17+ olsa bile metadata çocuk uyumlu).

### G. 5.1.1(v) — Uygulama içi hesap silme (YOK — eklenmeli)

- Kural: hesap oluşturan her uygulama, hesabı **uygulama içinden** silmeye izin vermeli (30 Haziran 2022'den beri yürürlükte, 2026'da da uygulanıyor). E-posta/forma yönlendirme yeterli DEĞİL.
- Akış: Settings → "Hesabı Sil" → onay → Firestore verisi + Firebase Auth kullanıcısı silinir.
- **Abonelik uyarısı**: silmeden önce "App Store aboneliğiniz Apple üzerinden devam eder, ayrıca iptal etmelisiniz" bildirimi + `showManageSubscriptions` (iOS 15+) veya `https://apps.apple.com/account/subscriptions` linki (StoreKit ile; yoksa sabit link).
- Geçici dondurma silme sayılmaz; gerçek veri silme yapılmalı.
- Sign in with Apple kullanılıyorsa `POST https://appleid.apple.com/auth/revoke` ile token iptali (mevcut kodda Apple Sign-In yok — eklenirse hatırla).

### H. Privacy Nutrition Labels (App Store Connect > App Privacy)

| Veri | Cevap | Açıklama |
|---|---|---|
| Contact Info (Name, Email) | **Evet — toplanıyor, paylaşılmıyor** | Kayıt/profil |
| User Content (photos, chat, bio) | **Evet — toplanıyor, paylaşılmıyor** | Profil + mesajlar |
| Identifiers (User ID, Device ID) | **Evet — toplanıyor, paylaşılmıyor** | Firebase UID, kurulum kimliği, push token |
| Usage Data | Evet (analitik yoksa "Hayır") | Mevcut durumda analitik SDK yok → **Hayır** |
| Diagnostics / Crash | Hayır (Firebase Crashlytics kurulmamışsa) | Kurulursa güncelle |
| **Tracking (ATT)** | **Hayır** | Reklam/yeniden hedefleme yok → ATT istenmez |
| Payment | Uygulama işlemez | Ödeme mağaza tarafında → beyan yok |

### I. İnceleme akışı ve süreler

- İlk inceleme: 24–72 saat; ret gelirse Resolution Center'dan düzelt → yeniden gönder (tekrar gönderim ~24 saat).
- 4.3 riski varsa **önce** farklılaşmayı ekle, sonra gönder (kanıtsız itiraz kaybettirir).
- Yayın: TestFlight → App Store Connect'te metadata + build seç → **Submit for Review** → "Ready for Sale". Play'e göre kısa süreç; Play kapalı testi 14 gün sürerken Apple'da paralel ilerler.
