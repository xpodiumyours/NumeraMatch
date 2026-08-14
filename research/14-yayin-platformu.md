# NumeraMatch — Yayın Platformu Stratejisi (Araştırma Raporu)

> Tarih: 14 Ağustos 2026 · Kapsam: Expo SDK 57, EAS Build, Türkiye pazarı, premium ₺99,99/ay abonelik
> Yöntem: websearch + webfetch (Google Play Console yardımı, Apple App Review Guidelines 2026, Expo docs, sektör yazıları)

---

## 1. Google Play Store

**KISA CEVAP:** Geliştirici hesabı ücreti 2026'da hâlâ **tek seferlik $25** (yıllık yenileme yok). Kişisel hesaplar için kimlik doğrulama + **12 testçi / 14 gün kapalı test** zorunluluğu var (Kasım 2023 sonrası açılan hesaplar). İnceleme süreleri: internal testing dakikalar içinde; ilk closed-test incelemesi 7 güne kadar; production access incelemesi genelde 7 gün veya daha az; uçtan uca yeni hesaptan yayına **3–5+ hafta**. Türkiye'de yayın sorunsuz, fiyatlar KDV dahil gösterilir (Türkiye tax-inclusive ülke listesinde).

**KANIT:**
- Play Console Help — kayıt ücreti: "There is a US$25 one-time registration fee" — https://support.google.com/googleplay/android-developer/answer/6112435
- Google Play EEA genel koşulları: "Paying a one-off USD $25 registration fee… If a developer opts for a personal account, meeting testing requirements before making their app available" — https://support.google.com/googleplay/android-developer/answer/14659200
- Sektör (Mayıs 2026): "The Google Play developer registration fee is $25 USD, paid one time… personal accounts must complete 12-tester closed testing for 14 consecutive days before applying for production access… Budget two to four weeks" — https://www.iconikai.com/blog/google-play-developer-account-fee-2026
- Play Console Help — inceleme süresi: "Processing can take a few hours or up to seven days (or longer in exceptional cases)… adjust your planning to include a buffer period of at least a week" — https://support.google.com/googleplay/android-developer/answer/9859654
- Sektör (Temmuz 2026): "a brand-new personal account commonly needs 3 to 5+ weeks from account creation to a live app… internal testing releases usually available within minutes, first closed testing release up to 7 days manual review, production access review usually 7 days or less" — https://primetestlab.com/blog/google-play-review-time-2026
- Vergi/KDV: "In some countries, prices shown to buyers must equal the price paid at the time of payment. This means that all taxes (including VAT) must be included in the price… Türkiye" (KDV'yi Google Play iletiyor: "Google will send VAT or GST for paid app and [in-app purchases] in these countries to the appropriate authority") — https://support.google.com/googleplay/android-developer/answer/138000
- Dating özel kural (Play): "our Age-Restricted Content and Functionality policy requires dating and matchmaking apps to use the Restrict Minor Access feature in Play Console" — https://support.google.com/googleplay/android-developer/answer/16838200

**Bizim için sonuç:** Play tarafı maliyet olarak neredeyse sıfır ($25 + EAS), ama zaman olarak pahalı: 12 gerçek testçi bulup 14 gün boyunca kapalı testte tutmak yayın takviminin kritik yolu. Hesapla: hesap açılışı ve kimlik doğrulama (2 iş günü) + test (14 gün) + production access (7 güne kadar) → **ilk yayına ~3–4 hafta** bütçele. "Restrict Minor Access" ayarı (18+ yaş kapısı) dating kategorisi için zorunlu.

---

## 2. Apple App Store

**KISA CEVAP:** Üyelik **$99/yıl** (bölgesel kurla TL olarak tahsil edilir), yıllık yenilenir. Türkiye'den bireysel veya kurumsal kayıt açılır. İnceleme: Apple resmi rakamı %90'ın 24 saatte incelendiği; 2026'da yeni uygulamalar için gerçekçi beklenti **2–5 gün** (yoğun dönemlerde 7+). "2.1 ret oranı %40+" iddiası doğru — Apple'ın resmi App Review sayfasında teyitli. Dating uygulamaları için kritik kural: **Guideline 4.3(b)** (Haziran 2026 güncellemesi) dating'i isimlendiriyor — "meaningfully different or improved experience" sunmayan yeni dating uygulamaları kabul edilmiyor, var olanlar da güncellenmezse kaldırılabiliyor.

**KANIT:**
- Ücret: "The Apple Developer Program is 99 USD per membership year, or in local currency where available" — https://developer.apple.com/programs/enroll/ · https://developer.apple.com/programs/whats-included/
- İnceleme hızı (resmi): "On average, 90% of submissions are reviewed in less than 24 hours" — https://developer.apple.com/distribute/app-review/
- 2026 gerçeği: "In 2026… submission volume jumped 60% year-over-year… New app submissions: 2–5 days typical, with spikes of 7+ days during peak periods. App updates: 24–72 hours" — https://launchshots.app/blog/app-store-review-process-2026
- 2.1 oranı (resmi): "On average, over 40% of unresolved issues are related to guideline 2.1: App Completeness, which covers crashes, placeholder content, incomplete information, and more" — https://developer.apple.com/distribute/app-review/
- Genel ret oranı: 2024 Transparency Report — 7,77 milyon gönderimden 1,93 milyonu reddedildi (~%25) — https://www.apple.com/legal/app-store/transparency/2025/
- Dating özel kural 4.3(b) (9 Haziran 2026): "Certain kinds of apps, such as dating, flashlight… are well established on the App Store and we will not accept new submissions unless they offer a meaningfully different or improved experience. We may remove these apps… if they are not updated, improved, or do not attract customers" — https://developer.apple.com/app-store/review/guidelines/ · https://9to5mac.com/2026/06/09/apple-tightens-app-review-guidelines-against-apps-that-do-not-add-value-to-the-app-store/
- 1.2 UGC (6 Şubat 2026): "apps offering random or anonymous chat fall under the user-generated content guideline (1.2)… you are expected to have the full UGC control set: a content filter… a mechanism for users to flag content, the ability to block abusive users, and published developer contact information" — https://appcompliance.io/blog/apple-2026-app-review-guideline-changes/
- Yaş derecesi: dating uygulamaları tipik olarak 17+ (frequent mature/suggestive content) — https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions

**Bizim için sonuç:** Apple tarafı zaman olarak daha hızlı ama **politika riski daha yüksek**. "Bir dating uygulaması daha" izlenimi vermek 4.3(b) reddine götürür; farklılaşma (NumeraMatch'in sayısal/uyumluluk odaklı eşleştirme hikâyesi) App Review Notes'ta açıkça anlatılmalı ve ilk açılış deneyimi bu farkı saniyeler içinde göstermeli. 2.1'den kaçınmak için: crash'siz sürüm, placeholder yok, demo hesap + backend açık, eksiksiz metadata. App Store Connect'te privacy nutrition labels, 17+ yaş anketi, UGC moderasyon açıklamaları tamamlanmalı.

---

## 3. Expo EAS ile iki mağazaya yayın

**KISA CEVAP:** `eas build` (production profili) ile **.aab (Android) / .ipa (iOS)** üretilir, `eas submit` ile mağazalara yüklenir. Android için bir **Google Service Account JSON key**, iOS için **Apple Developer üyeliği + App Store Connect API Key** (veya app-specific password) gerekir. iOS submit macOS gerektirmez — Windows/Linux'tan çalışır (bizim ortamımız için kritik avantaj). iOS tarafında yükleme TestFlight'a olur (10–15 dk), App Review'a gönderim App Store Connect'ten manuel; Android'de ilk gönderim internal track'e düşer, store listing tamamlanınca production'a taşınır. EAS Build ücretsiz planda ayda 15 Android + 15 iOS build (düşük öncelikli), Starter $19/ay.

**KANIT:**
- Expo Docs: "EAS Submit uploads your .aab to Google Play Console… For a brand-new app, the default eas submit command creates the first release on the internal testing track… EAS Submit uploads your .ipa to App Store Connect, where it becomes available in TestFlight after processing (usually 10-15 minutes)… To ship it to production, sign in to App Store Connect, complete the app metadata and screenshots, select the build, and submit it for App Review" — https://docs.expo.dev/deploy/submit-to-app-stores/
- Android ön koşullar: "EAS requires a Google Service Account key to submit on your behalf… Google Play requires new apps to be published as app bundles instead of .apk files" — https://docs.expo.dev/submit/android/
- iOS: "EAS Submit works on macOS, Linux, and Windows, so you don't need a Mac to ship iOS builds" — https://docs.expo.dev/submit/ios/
- Otomasyon: `eas build --auto-submit`; EAS Workflows `.eas/workflows/submit-android.yml` / `submit-ios.yml` — https://docs.expo.dev/build/automate-submissions
- Fiyat: Free plan 15 Android + 15 iOS build/ay, low-priority queue; Starter $19/ay → $45 build kredisi — https://expo.dev/pricing · https://docs.expo.dev/billing/plans/

**Bizim için sonuç:** EAS tüm CI/paketleme yükünü kaldırıyor; iki mağazaya tek komutla çıkmak mümkün. Kayıt sırasında ihtiyaç: (1) Google Play Console hesabı + service account key, (2) Apple Developer Program üyeliği + API Key, (3) EAS hesabı. Ücretsiz plan yayın için yeterli; sık iterasyonda Starter mantıklı. EAS Metadata ile iOS mağaza metinleri de otomatikleştirilebilir.

---

## 4. Web / PWA yayını

**KISA CEVAP:** Teknik olarak evet (Expo web `npx expo export -p web`; iOS 16.4+ Safari web push destekliyor), ve komisyon/inceleme yükü yok — ama **ana dağıtım kanalı olarak hayır**: native uygulamalar push bildirim + mağaza keşfi sayesinde ~3,5x daha yüksek LTV üretiyor; Expo'nun kendisi "native apps whenever possible" diyor. Ayrıca Google Play'de salt webview/wrapper uygulamalar politika 4.3 (minimum functionality) gereği reddedilir. Apple/Play politikaları web'de geçerli değil (komisyon, IAP vs. web'de yok) — bu, web'i "mağazasız abonelik" kanalı yapmaz çünkü kullanıcı edinimi mağazadan gelir. **Gerçek değeri: landing page, SEO, mağaza linkleri ve sosyal doğrulama.**

**KANIT:**
- Expo Docs: "We recommend building native apps whenever possible… For the best offline mobile experience, create a native app with Expo" — https://docs.expo.dev/guides/progressive-web-apps/
- LTV verisi: "With native apps… these platforms are much stickier and typically drive 3.5X higher LTV compared to the mobile web. The primary reason is push notifications… The watershed moment came in 2023 when Apple added support for web push notifications in Safari on iOS" — https://alexsergeev.com/p/the-foundation-the-anatomy-of-a-dating
- Native'e geçiş motivasyonu (Expo müşterisi): "Lack of natural distribution points like an app store… Tougher re-engagement without push notifications… With apps dominating 88% of mobile time and converting 157% better than websites" — https://expo.dev/blog/how-rosebud-decided-to-go-native-with-expo
- Google webview reddi: "Apps whose primary purpose is to provide a webview of a website… are not allowed" (Spam politikası) + "Apps must be stable, functional, and provide meaningful content" (Minimum Functionality) — https://support.google.com/googleplay/android-developer/answer/9899034 · https://support.google.com/googleplay/android-developer/answer/9898783
- Sektör (Nisan 2026): "Dating apps face a uniquely difficult App Store environment… A PWA bypasses all of this. No App Store review. No 30% commission" — https://moodatingscript.com/pwa-vs-native-dating-apps-which-is-better/

**Bizim için sonuç:** NumeraMatch için web = **içerik/ön yükleme katmanı**: `numera-match.com` üzerinde tanıtım sayfası, mağaza rozetleri, SEO (ör. "sayısal uyumluluk uygulaması" gibi aramalarda organik görünürlük), KVKK/gizlilik politikası barındırma. Ana ürün native. Web'de tam PWA işlevi kurmak ekstra bakım yükü — yalnızca "mağaza yok" senaryosunda (ör. App Store reddi) B planı olarak düşünülmeli. Not: Premium satışı web'de de kendi ödeme altyapınla yapılabilir (mağaza komisyonu olmaz) ama bu mağaza politikalarını ihlal ettiği için uygulama içinden yönlendirme yapılamaz — sadece web dışından satış.

---

## 5. Huawei AppGallery ve üçüncü taraf mağazalar

**KISA CEVAP:** **Değmez (şimdilik).** Huawei'nin Türkiye'deki akıllı telefon payı ~%1,9 (Statcounter 2025); AppGallery Türkiye'de kampanyalar yapıyor (2026 Ramazan kampanyası) ama erişim küçük. AppGallery komisyonu 2019-2020'deki "%100 gelir paylaşımı" promosyonu bitti, bugün standart **70/30**. Play'e yükleme ek maliyet/`HMS Core` entegrasyonu ister. Google Play'in ulaşamadığı Huawei cihazları küçük olduğundan efor/erişim oranı kötü.

**KANIT:**
- Türkiye marka payları (Statcounter 2025): "Apple %22,44… Samsung %14,76… Huawei %1,87" — https://en.haberler.com/the-most-used-phone-brands-in-turkey-have-been-2178530/ (kaynak: Statcounter)
- AppGallery komisyon: "AppGallery's current standard revenue share is 70/30… The widely repeated '100% of first-year revenue' line is an expired 2019-2020 launch promotion" — https://vmobify.com/blog/huawei-appgallery-aso
- AppGallery Türkiye aktifliği: "HUAWEI AppGallery Türkiye'de Ramazan 2026 Kampanyasını Başlattı" — https://www.prnewswire.com/news-releases/millions-in-rewards-huawei-appgallery-kicks-off-ramadan-2026-campaign-in-turkiye-302694545.html
- Genel karşılaştırma: "Google Play is more popular in the United States, India, and Germany, while Huawei AppGallery is more popular in Indonesia" — https://www.wmtips.com/technologies/compare/google-play-vs-huawei-appgallery/

**Bizim için sonuç:** İlk sürümde atlanır. İleri bir tarihte (yayın sonrası, Play'de stabilken) AppGallery'ye Expo'un ürettiği APK/AAB'den ayrı bir sürüm olarak bakılabilir — ama yalnızca anlamlı Huawei kullanıcı akışı gözlenirse. Diğer üçüncü taraf mağazalar (Samsung Galaxy Store vb.) Türkiye'de düşük öncelik.

---

## 6. Önce hangisi: Android mi iOS mu?

**KISA CEVAP:** Türkiye'de **Android önce** (veya iki mağazayı paralel başlat). Türkiye'de Android ~%79, iOS ~%21. Yayına giriş sırası pratikte şöyle şekillenir: Play'in 14 günlük kapalı test zorunluluğu iOS incelemesiyle paralel koşturulabilir — yani "önce" stratejisi sıralı değil, **iki pisti aynı anda açıp Play'i 1-2 hafta daha erken yayına almak** olmalı. iOS kullanıcı başı harcama daha yüksek olsa da (Türkiye'de iOS'lular ortalamada premium harcamaya daha yatkın) hacim Android'de.

**KANIT:**
- Türkiye OS payı (Start.io, Şubat 2026): "Android (78.7%), iOS (21.3%)" — https://www.start.io/audience/smartphone-users-in-turkey
- Türkiye OS payı (Statista, Haziran 2026): "Android was the market leader… reaching around [70+] percent share in June 2026. iOS was the second leading operating system" — https://www.statista.com/statistics/1316551/turkey-market-share-of-mobile-operating-systems/
- Marka bazında (Statcounter, Haziran 2026): "Apple 24.26%, Samsung 7.42%, Xiaomi 6.46%" — https://gs.statcounter.com/vendor-market-share/mobile/turkey
- Türkiye uygulama pazarı ölçeği: "Revenue in the Turkish app market hit $1 billion in 2024… 69 million smartphone users in Turkey in 2024" — https://www.businessofapps.com/data/turkey-app-market/
- Süre karşılaştırması: Play yeni hesap → canlı 3–5+ hafta (primetestlab, bkz. soru 1); App Store yeni uygulama → 2–5 gün inceleme (launchshots, bkz. soru 2)

**Bizim için sonuç:** Sıralama: (1) iki geliştirici hesabını bugün aç (kimlik doğrulamaları günler sürer), (2) EAS production build'i hazır tut, (3) Play kapalı testini başlat (14 gün) ve aynı hafta iOS'u App Review'a gönder, (4) Play production'u iOS onayına yakın yayına al. Hedef: **Android 3–4 hafta, iOS 4–5 hafta** içinde her iki mağazada canlı.

---

## 7. Abonelik monetizasyonu ve mağaza kuralları

**KISA CEVAP:** Uygulama içi dijital ürün (premium ₺99,99/ay) her iki mağazada da **mağazanın kendi ödeme sistemiyle satılmak zorunda**. Türkiye'de **dış bağlantı/web ödeme alternatifi yok**: Google'ın alternatif billing'i yalnızca EEA/ABD/İngiltere/Güney Kore/ABD'de (Türkiye "Rest of World" diliminde, 2027'ye kadar eski kurallar), Apple'ın external purchase link entitlement'ı yalnızca **AB** storefront'larında ve ABD'de (Epic sonrası) geçerli — Türkiye kapsam dışı. Komisyon: Play'de ilk $1M'a kadar **%15** (aboneliklerde %15), Apple'da Small Business Program ile **%15** (başvuru gerekli, <$1M/yıl). Yani ₺99,99'luk aboneliğin ~₺15'i mağazaya gider. Play'de fiyat KDV dahil gösterilir (Türkiye tax-inclusive), Apple kendi fiyat bandını uygular.

**KANIT:**
- Play Payments politikası: "subscription services (such as fitness, game, dating…) must use Google Play's billing system for those transactions… Eligible developers in certain regions, including India, South Korea and European Economic Area, also have the option to offer an alternative billing system" (Türkiye listede değil) — https://support.google.com/googleplay/android-developer/answer/10281818
- Play servis ücreti: "Developers enrolled in the 15% service fee tier: 15% for the first $1M (USD) revenue… Subscriptions: 15% for automatically renewing subscription products… for all remaining markets until the announced updated service fees are rolled out globally" (yeni yapı AB/ABD/İngiltere'de 30 Haziran 2026; Türkiye dahil "Rest of World" için 30 Eylül 2027) — https://support.google.com/googleplay/android-developer/answer/112622 · https://support.google.com/googleplay/android-developer/answer/16954621
- Apple 3.1.1: "if your app unlocks features, content, or digital goods used inside the app, that purchase generally has to go through Apple's In-App Purchase… External purchase link (US, post-Epic): Allowed with the entitlement + disclosure. Alternative payment in the EU (DMA): Allowed with the entitlement" — https://appcompliance.io/blog/app-store-guideline-3-1-1-in-app-purchase/
- Apple AB kapsamı: "The valid EU country codes are: Austria (at), Belgium (be)… Sweden (se)" (Türkiye yok) — https://developer.apple.com/support/communication-and-promotion-of-offers-on-the-app-store-in-the-eu/
- Apple Small Business Program: "It features a reduced commission rate of 15%… Existing developers who made up to 1 million USD in proceeds in the prior calendar year… can qualify" — https://developer.apple.com/app-store/small-business-program/

**Bizim için sonuç:** `react-native-iap` + StoreKit2 / Play Billing entegrasyonu lansman için zorunlu — "web üzerinden sat, uygulamada kilidi aç" modeli Türkiye storefront'unda her iki mağazada da reddedilir. Small Business Program'a **yayından hemen sonra başvur** (%30 yerine %15). Ayrıca StoreKit'te yalnızca abonelik sunmak (auto-renewable) en temiz yol: Play'de %15, Apple'da %15.

---

## 8. Yayın sonrası: paket hazırlığı ve ilk sürüm checklist'i

**KISA CEVAP:** Her iki mağazanın ortak zorunlulukları: **gizlilik politikası (canlı URL)**, **veri beyanları** (Apple'da privacy nutrition labels; Play'de Data Safety formu — 14 veri kategorisi), **screenshots**, **demo/test hesabı + inceleme notları**, **içerik derecesi** (Play: IARC anketi + dating için Restrict Minor Access; Apple: 17+ anketi). Play'de feature graphic (1024×500) ve min 2, önerilen 8 telefon ekran görüntüsü (1080×1920). Apple'da ekran görüntüsü boyutları cihaz bazlı (6.7" vb.). İnceleme ritüeli: **Salı/Çarşamba sabahı gönder**, launch'tan **2 hafta önce** bitir; 2.1 reddi için demo hesap + backend'in inceleme sırasında canlı olması kritik.

**KANIT:**
- Play Data safety: "All developers that have an app published on Google Play must complete the Data safety form… Even developers with apps that do not collect any user data must complete this form and provide a link to their privacy policy" — https://support.google.com/googleplay/android-developer/answer/10787469
- Play store listing gereksinimleri: "You must provide an app icon… a short description… a feature graphic to publish your store listing… a minimum of two screenshots… Recommended: 1080 × 1920 portrait" — https://support.google.com/googleplay/android-developer/answer/9866151 · https://playaudit.app/blog/google-play-listing-requirements
- Play App content sayfası: privacy policy, ads beyanı, izin beyanları, target audience — https://support.google.com/googleplay/android-developer/answer/9859455
- Apple 5.1.1: "All apps must include a link to their privacy policy in the App Store Connect metadata field and within the app in an easily accessible manner" — https://developer.apple.com/app-store/review/guidelines/
- Apple 2.1: "include demo account info (and turn on your back-end service!) if your app includes a login… We will reject incomplete app bundles and binaries that crash" — https://developer.apple.com/app-store/review/guidelines/
- Gönderim zamanlaması: "submit early (at least 2 weeks before your launch date, ideally Tuesday or Wednesday morning, never on a Friday)" — https://launchshots.app/blog/app-store-review-process-2026
- Apple'ın eksik bilgi uyarısı: "If your submission is incomplete, review times may be delayed or your submission may not pass" — https://developer.apple.com/distribute/app-review/

**Bizim için sonuç:** Checklist'i kod yazımı biter bitmez değil, **build almadan 1 hafta önce** doldurmaya başla. Özellikle: (a) gizlilik politikasını `numera-match.com`'da barındır (hem Play hem Apple'da URL zorunlu), (b) Data Safety formunda gerçek kullanımı beyan et (analytics SDK'sı varsa "App activity + Device IDs" işaretle; yanlış beyan uygulama askıya alma sebebi), (c) inceleme için hazır bir demo hesap + onunla gezi videosu/notları, (d) Apple'a "NumeraMatch neden farklı?" notu (4.3(b) riski), (e) screenshots'larda tagline %20'yi geçmesin (Play) ve para/ödül ifadeleri olmasın.

---

## 9. Ücretsiz yol: Expo Go ile mağazasız dağıtım

**KISA CEVAP:** **Hayır — Expo Go mağazasız dağıtım değil, geliştirme sandbox'ıdır.** Expo açıkça "end-users'a Expo Go ile dağıtma" diyor; ayrıca SDK 55+ artık App Store'daki Expo Go sürümünde çalışmıyor (eski SDK'lar için `eas go` ile TestFlight'a özel Expo Go derlemesi göndermek gerekiyor). Gerçek test dağıtım kanalları: **TestFlight** (iOS, ücretsiz, 90 gün), **EAS internal distribution** (ad hoc/enterprise APK/IPA, URL ile), **Google Play internal/closed testing**. Mağazasız "herkese açık" dağıtımın tek yolu: APK/IPA'yı manuel dağıtmak (Android'de sideload; iOS'ta ad hoc UDID sınırlı) — bu da test amaçlıdır.

**KANIT:**
- Expo FYI: "Do not distribute your app to end-users through Expo Go: Expo Go is not intended to be used for distribution. We do not support this use case" — https://github.com/expo/fyi/blob/main/expo-go-usage.md
- SDK uyumsuzluğu: "Currently, SDK 55 and higher are not available on the Apple App Store… The eas go command builds a version of the Expo Go app on EAS and deploys it to your TestFlight internal team" — https://github.com/expo/fyi/blob/main/deploy-expo-go-testflight.md
- Expo docs: "Expo Go is a playground for students and learners, not for building production-grade projects" — https://docs.expo.dev/review/overview/
- TestFlight kuralları: internal 100 testçi (anında), external 10.000 testçi (Beta App Review gerekli, ilk sürümde), build 90 gün geçerli — https://docs.expo.dev/submit/testflight/
- EAS internal distribution: "As soon as an internal distribution build is created, it is available for download and installation — no need to fill out any forms or wait for approval" — https://docs.expo.dev/review/overview/ · https://docs.expo.dev/build/internal-distribution/

**Bizim için sonuç:** "Mağazasız lansman" bir seçenek değil. Test akışı şu olmalı: geliştirme sırasında Expo Go → release adayında **TestFlight (iOS) + Play internal/closed (Android)** → mağaza incelemeleri. EAS internal distribution URL'si beta kullanıcı toplamak için güzel bir yedek.

---

# NumeraMatch Yayın Stratejisi (Sıralı Plan)

## Kararlar
1. **Öncelik: Android (Google Play) — paralel iOS.** Türkiye'de Android ~%79; Play'in 14 günlük test zorunluluğu kritik yolu belirler, iOS ise daha hızlı incelemeyle arayı kapatır. İki pist paralel yürür, Android 1-2 hafta önce canlı.
2. **Her iki mağazada da premium: StoreKit + Play Billing** (auto-renewable ₺99,99/ay). Türkiye'de web/dış ödeme alternatifi yok.
3. **Web = landing page + SEO + gizlilik politikası barındırma**, ürün değil.
4. **AppGallery ve üçüncü taraf mağazalar: yayın sonrası, ancak veri varsa.**
5. **EAS Build (ücretsiz plan) + EAS Submit**, CI yerine elle `--auto-submit` ile başla.

## Sıralı Plan

| Adım | İş | Süre | Maliyet |
|---|---|---|---|
| 1 | Google Play Console kaydı + $25 ödeme + kimlik doğrulama (kişisel veya kurumsal hesap) | 1–2 iş günü | $25 (tek sefer) |
| 2 | Apple Developer Program kaydı ($99, bölgesel kurla TL) — bireysel/şirket kararını ver | 1–5 gün (doğrulama bazen uzar) | ~$99/yıl |
| 3 | Play Console'da uygulama oluştur: gizlilik politikası URL'si, Data Safety formu, ads beyanı, IARC içerik anketi, **Restrict Minor Access (dating zorunlu)** | 1 gün | — |
| 4 | App Store Connect'te uygulama oluştur: metadata, privacy nutrition labels, 17+ anketi, demo hesap bilgisi | 1 gün | — |
| 5 | Store varlıkları: icon, feature graphic 1024×500, 6–8 phone screenshot (1080×1920), kısa/açıklama, App Store screenshots | 3–5 gün (tasarım) | zaman |
| 6 | `eas build --platform android --profile production` → .aab; Google Service Account key'i EAS'e yükle | 1 gün | EAS free kotalı |
| 7 | **Play kapalı testi başlat**: 12+ testçi, 14 ardışık gün (testçi listesini önceden hazırla!) | 14 gün | — |
| 8 | Aynı hafta: `eas build --platform ios` → `eas submit` → TestFlight → **App Review'a gönder** (Salı/Çarşamba; Review Notes'ta 4.3(b) farklılaşma hikâyesi) | 2–5 gün (beklenen) | — |
| 9 | 14. gün: production access başvurusu (üç bölümlü anket) → onay (≤7 gün) → production release | 1–7 gün | — |
| 10 | iOS onayı → App Store'da release; **Small Business Program başvurusu** (Apple %15) | aynı gün | — |
| 11 | Lansman sonrası: `eas update` ile OTA düzeltmeleri; ilk 2 hafta mağaza incelemeleri/şikâyetleri izle; Play'de store listing A/B testleri | sürekli | — |

**Toplam: ~4–5 hafta, maliyet ≈ $25 (Play) + ~$99 (Apple) + ₺0 (EAS free plan) ≈ $124 + kur farkı.** EAS build kotaları yetersiz kalırsa Starter $19/ay opsiyon.

## Riskler ve önlemler
- **Apple 4.3(b) ret riski (en büyük risk):** NumeraMatch'in "sayısal uyumluluk / veri odaklı eşleştirme" farkını App Review Notes'ta ve ilk ekranlarda kanıtla; ret gelirse Resolution Center'da farklılaşmayı somut ekran görüntüleriyle savun (App Store'daki ~4.3 ret deneyimleri için: https://developer.apple.com/forums/thread/745809).
- **Play kapalı test başarısızlığı:** testçiler 14 gün aktif kalmazsa sayaç sıfırlanır — testçi havuzunu önceden kur (ekip + güvenilir beta kullanıcılar).
- **2.1 reddi:** demo hesap + backend'in inceleme saatlerinde canlı olması, crash-free build.
- **Vergi (2026):** Uygulama hem Türkiye'de hem yurt dışında kullanılabilir olduğu için hizmet ihracatı istisnası riskli (GİB'in 30.01.2026 özelgesi aleyhe; Danıştay 3. Dairesi 21.10.2025 tarihli kararı lehe). Gelir tahakkuk eder etmez muhasebeciye danış: https://remotevergi.com/app-store-play-store-vergi/
- **Türkiye'deki lira fiyatlaması:** Play'de fiyat KDV dahil etiketlenir (₺99,99 net görünür); Apple kendi fiyat bandını uygular — iki mağazadaki efektif TL tutarı denkleştir.
