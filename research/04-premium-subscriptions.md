# NumeraMatch — Premium Abonelik Araştırması (IAP, 2026)

> Tarih: 14 Ağustos 2026 · Yöntem: web araştırması (websearch + webfetch)
> Bağlam: Expo SDK 57 + React Native 0.86, Türkiye pazarı, Türkçe arayüz, ₺99,99/ay premium abonelik (sınırsız beğeni, kim baktı, uyum analizi). Google Play + App Store yayın.
> Bu doküman **sadece araştırma çıktısıdır** — kod içermez.

---

## 1. RevenueCat vs react-native-iap (2026): hangisi önerilir?

### KISA CEVAP
Ticari abonelik uygulaması için **RevenueCat (`react-native-purchases`) önerilir.** Expo tarafından resmi olarak önerilen iki kütüphane de (react-native-purchases ve expo-iap) CNG + Config Plugin ile çalışıyor; ancak fark şu: RevenueCat sunucu tarafı receipt doğrulama, entitlement yönetimi, paywall, analitik ve webhook altyapısını hazır verirken; `react-native-iap`/`expo-iap` sadece mağaza API'lerine ham erişim verir ve doğrulama/entitlement/backend işini tamamen size bırakır. Ayrıca orijinal `react-native-iap` deposu arşivlendi; bakım OpenIAP monorepo'suna (Nitro Modules tabanlı v14+/expo-iap) taşındı. RevenueCat fiyatı: aylık takip edilen gelir (MTR) $2.500'a kadar ücretsiz, sonrasında MTR'nin %1'i.

### KANIT
- **Expo resmi dokümanı** (Mayıs 2026): "The following libraries provide robust support for in-app purchase functionality and out-of-the-box compatibility with Expo apps using CNG and Config Plugins… `react-native-purchases` — An open-source framework that provides a wrapper around Google Play Billing and StoreKit APIs, and integration with RevenueCat services… `expo-iap` — A React Native library for in-app purchases that conforms to the OpenIAP specification and works with development builds."
  → https://docs.expo.dev/guides/in-app-purchases
- **React Native Relay** (2 Haziran 2026): "Both libraries are officially recommended by Expo for in-app purchase functionality and work with Continuous Native Generation (CNG) and Config Plugins… RevenueCat is an open-source SDK wrapping StoreKit 2 (iOS) and Google Play Billing (Android) behind a unified API. It comes with a managed backend service that handles receipt validation, entitlement management, analytics… `expo-iap` gives you direct access to native purchase APIs through React hooks, but it leaves server-side receipt validation and entitlement management entirely up to you. That trade-off is the key difference."
  → https://reactnativerelay.com/article/react-native-in-app-purchases-expo-revenuecat-expo-iap-subscriptions
- **Dopebase/Instamobile** (22 Haziran 2026): "RevenueCat for the fastest cross-platform subscription backend; react-native-iap for direct control over StoreKit and Google Play Billing; Stripe for web payments… RevenueCat is strong when you want: one entitlement model across iOS and Android; fewer receipt validation edge cases."
  → https://instamobile.io/blog/react-native-subscriptions-revenuecat-iap-stripe
- **72Technologies** (30 Haziran 2026): "The client SDK telling you a purchase succeeded is the weakest signal in that chain… Treat the client as a UI hint, not a source of truth." (sunucu doğrulaması şart)
  → https://www.72technologies.com/blog/react-native-in-app-purchases-revenuecat-storekit-2
- **react-native-iap GitHub** (2026): "This is an Iaptic-maintained fork of react-native-iap@12.16.4 (which has been archived upstream)… If you came here looking for the actively-developed react-native-iap, head to hyodotdev/openiap (v15+, Nitro Modules-based)."
  → https://github.com/iaptic/react-native-iap
- **npm react-native-iap**: "Starting from version 14.0.0, this library uses Nitro Modules… react-native-iap@14.x requires React Native 0.79+" ve **expo-iap**: "expo-iap is actively maintained — development simply moved home" → OpenIAP monorepo.
  → https://www.npmjs.com/package/react-native-iap · https://github.com/hyochan/expo-iap
- **RevenueCat fiyatlandırma**: "Pay nothing for up to $2,500 in monthly tracked revenue. Then pay 1% of what you track."
  → https://www.revenuecat.com/pricing

### Bizim için sonuç
NumeraMatch ticari bir ürün olduğundan ve "kim baktı", "uyum analizi" gibi özelliklerin doğru entitlement kontrolü gerektirdiğinden **RevenueCat + `react-native-purchases`** kullanacağız. El ile `react-native-iap` kurmak; receipt doğrulama, yenileme, iade, grace period ve iki mağazada tutarlılık yükünü ekibe bırakır — bu maliyet, RevenueCat'in %1'lik ücretinden (ilk $2.500/ay gelire kadar ücretsiz) yüksektir. Maliyet notu: Google Play 2026 komisyon yapısı (aboneliklerde %10) ve RevenueCat %1'i, lansman öncesi maliyet modelinde mutlaka hesaba katılmalı.

---

## 2. RevenueCat kurulumu (Expo SDK 57): config plugin, Android/iOS gereksinimleri, sandbox/test, Firebase webhook

### KISA CEVAP
- **Expo**: Dev build şart. `npx expo install expo-dev-client react-native-purchases react-native-purchases-ui` (npx expo install doğru config plugin/versiyonu getirir). Paket, Expo CNG + Config Plugin uyumludur; EAS build ile test edilir. Expo Go'da gerçek IAP çalışmaz; SDK "Preview API Mode" ile mock verir.
- **Android**: Play Billing Library, SDK içinde gelir; `com.android.vending.BILLING` izni SDK tarafından eklenir. Play Console'da ürün + test yapılandırması gerekir.
- **iOS**: StoreKit 2 sarmalı; App Store Connect'te abonelik ürünleri tanımlanmalı; Xcode'da "In-App Purchase" capability'si (config plugin halleder).
- **Test**: iOS → Sandbox Apple Account (App Store Connect'te oluşturulur, cihazda Settings > Developer > Sandbox Apple Account'tan giriş). Android → Play Console License testing + test track + "Test card, always approves". RevenueCat dashboard'da sandbox olayları görünür (`environment: SANDBOX`).
- **Firebase entegrasyonu**: Resmî **Firebase Extension** var: webhook alır → Firestore'a customer/event koleksiyonlarına yazar → isteğe bağlı Firebase Auth custom claims ("premium" entitlement) atar. Blaze (PAYG) plan şart; Webhook URL = extension'ın Cloud Function'ı; Shared Secret dashboard'dan üretilir.

### KANIT
- **RevenueCat Expo dökümanı**: "To use and test RevenueCat with Expo, you'll need to create an Expo development build… `npx expo install react-native-purchases react-native-purchases-ui`… After installing RevenueCat's SDKs, you must run the full build process… Expo Go is a sandbox… `react-native-purchases` includes a built-in Preview API Mode specifically for Expo Go… real purchases will not function in this mode."
  → https://www.revenuecat.com/docs/getting-started/installation/expo
- **RevenueCat Firebase dökümanı**: "The Firebase Extension allows RevenueCat to store and update customer information in a Cloud Firestore collection and set custom claims on a user's auth token to check active entitlement status… Your Firebase project must be on the Blaze (pay-as-you-go) plan… uses Cloud Firestore, Cloud Functions."
  → https://www.revenuecat.com/docs/integrations/third-party-integrations/firebase-integration
- **RevenueCat Community** (config plugin): "can you try installing by running `npx expo install react-native-purchases`" — RevenueCat staff; paketin config plugin sorunları `expo install` ile çözülür.
  → https://community.revenuecat.com/sdks-51/package-react-native-purchases-does-not-contain-a-valid-config-plugin-5789
- **RevenueCat sandbox (Google Play)**: "In order to be able to test… use a test user… Play Console > Settings > License testing… publish a signed version into a closed track… Make sure you are only logged in with one licensed Google Play tester account on your device… we have been testing on emulators successfully but Google recommends using a real device."
  → https://www.revenuecat.com/docs/test-and-launch/sandbox/google-play-store
- **RevenueCat sandbox (Apple)**: "Create a Sandbox Test Account… Add the Sandbox Test Account to Your Device… To simulate purchasing as a completely new user, make sure to log out of the sandbox account on your device and create a new one."
  → https://www.revenuecat.com/docs/test-and-launch/sandbox/apple-app-store
- **RevenueCat Webhooks**: "You can set up multiple webhook integrations… Send POST requests… Your server should return a 200 status code… RevenueCat will retry later (up to 5 times) with an increasing delay (5, 10, 20, 40, and 80 minutes)… webhook events are delivered within 5 to 60 seconds… cancellation events usually within 2hrs… make your webhook processing idempotent… enable HMAC signing… `X-RevenueCat-Webhook-Signature: t=<unix_timestamp>,v1=<hmac_sha256_hex>`."
  → https://www.revenuecat.com/docs/integrations/webhooks
- **Expo SDK 57 notları**: SDK 57 = React Native 0.86 (Haziran 2026); `expo@57.0.9` Hermes V1 bellek regresyonunu çözer (RN 0.86.2).
  → https://expo.dev/changelog/sdk-57

### Bizim için sonuç
NumeraMatch'e entegrasyon adımları net: dev build + `react-native-purchases` (+ `-ui` isteğe bağlı, uzaktan yapılandırılabilen paywall istersek), RevenueCat projesine Apple + Google mağazalarını bağlama, entitlement ("premium") + offering oluşturma. Firebase Extension, `app_user_id` = Firebase UID eşlemesiyle "premium" bayrağını Firestore'a otomatik yazar — böylece backend'de güvenilir kaynak RevenueCat webhook'u olur (client'a asla güvenilmeyecek). HMAC doğrulaması ve idempotency şart.

---

## 3. Google Play Billing 2026 gereksinimleri

### KISA CEVAP
- **Billing Library versiyon**: En güncel **9.0** (Mayıs 2026). **31 Ağustos 2026'dan itibaren yeni uygulamalar ve güncellemeler Billing Library 8+ zorunlu** (uzatma talebi için son tarih 1 Kasım 2026). v8 kırıcı değişiklikler: `querySkuDetailsAsync` kaldırıldı → `queryProductDetailsAsync`, `enablePendingPurchases()` argsız kaldırıldı, alt yanıt kodları (`PAYMENT_DECLINED_DUE_TO_INSUFFICIENT_FUNDS` vb.), `enableAutoServiceReconnection()`. RevenueCat/`react-native-purchases` bu işi SDK içinde halleder.
- **Ürün tanımlama**: Play Console > Monetize with Play > Products > Subscriptions (ve One-time products). Abonelikler "base plan + offer" modeli; fiyatlar ülke bazında TL dahil yerel para biriminde girilir.
- **Test üyeleri (license testing)**: Play Console > Settings > License testing'e test Google hesabı ekle; cihazda tek hesap oturumlu olmalı; app'i bir test track'e (internal/closed/open) yükle; tester opt-in URL'si ile katılmalı. Test kartları: "Test card, always approves" / "always declines" / ödeme reddi simülasyonu. Test satın alımlarına vergi yansımaz, "Test order" etiketi görünür; abonelik yenilemeleri hızlandırılmış takvimle (~5 dakika) döner.
- **Emulator**: Mümkün ama Google Play services yüklü emulator gerekir; Google ve RevenueCat gerçek cihaz önerir (emulator daha az güvenilir).
- **Onaylanmayan satın alma**: 3 gün içinde acknowledge edilmezse Google otomatik iade eder — RevenueCat bunu yönetir.

### KANIT
- **Android Developers**: "By Aug 31, 2026, all new apps and updates to existing apps must use Billing Library version 8 or later. If you need more time to update your app, you can request an extension until Nov 1, 2026."
  → https://developer.android.com/google/play/billing
- **RevenueCat (Play Billing v9 analizi)**: "v8 was the breaking release. It retired the SkuDetails era methods (querySkuDetailsAsync, the no argument enablePendingPurchases, the legacy queryPurchasesAsync overload), introduced sub response codes on BillingResult… v9 adds… Play Billing Library 9.0.0 released May 2026."
  → https://www.revenuecat.com/blog/engineering/play-billing-v9
- **Google Play Billing test dökümanı**: "Test purchases use the same app purchase flow used by actual purchases. Taxes are not computed for test purchases. Google Play indicates a test purchase by displaying a notice across the center of the purchase dialog… license testers have access to test payment methods… You can test your integration on any Android-powered hardware device… test tracks… Users incur actual charges for their test track purchases unless the user is a license tester."
  → https://developer.android.com/google/play/billing/test
- **RevenueCat guide**: "Test card, always approves: This instrument completes the purchase immediately with a successful result… Production purchases have a 3 day acknowledgment window… The internal testing track is the fastest way to get a build onto a test device (up to 100 testers)."
  → https://www.revenuecat.com/guides/google-play-billing/testing-your-integration
- **Adapty glossary**: "Acknowledgment is not optional: if a purchase is not acknowledged within three days, Google automatically refunds it… 9.x Latest version, released May 2026; 8.x Minimum version required to publish updates from September 2026; 7.x Deprecated; not accepted for new updates after August 31, 2026."
  → https://adapty.io/glossary/google-play-billing-library

### Bizim için sonuç
SDK 57 ile `react-native-purchases` güncel tutulursa Billing 8+/9 uyumu bizim tarafımızda otomatik (RevenueCat SDK'sı paketler). Ekip, Google Play'e **iç/closed test track** üzerinden imzalı build çıkarmalı; license tester hesabıyla "Test card, always approves" akışını doğrulamalı. Emulator kullanılabilir ancak son doğrulama gerçek cihazda yapılmalı.

---

## 4. iOS: StoreKit 2 durumu ve kurulum adımları

### KISA CEVAP
- **StoreKit 2 standarttır**; StoreKit 1 WWDC 2024'te deprecate edildi (iOS 18 ile resmen kaldırılıyor; iOS 15+ cihazlarda SK2 çalışır). SK2: async/await, Apple imzalı JWS transaction'lar (cihazda kriptografik doğrulama), `Transaction.currentEntitlements`, `AppStore.sync()` (restore), `Transaction.updates`, otomatik entitlement takibi. Receipt için sunucu zorunlu değil ama önerilir; RevenueCat zaten StoreKit 2 kullanır.
- **Kurulum**: App Store Connect'te auto-renewable subscription oluştur → subscription group (grup için **localize edilmiş görünen ad şart** — eksikse "Missing Metadata" takılır) → fiyat noktası seç (Apple ~900 tier'lık fiyat merdiveni) → ülke kullanılabilirliği (TR dahil) → inceleme ekran görüntüsü (paywall screenshot) → ürünü uygulama sürümüne bağla ve App Review'a sun. Xcode'da In-App Purchase capability'si (Expo config plugin halleder).
- **Sandbox testi**: App Store Connect > Users and Access > Sandbox > Test Accounts'tan Sandbox Apple Account oluştur; cihazda Settings > (Developer Mode açık) Developer > Sandbox Apple Account > Sign In; yeni test başına fresh sandbox hesabı veya "Clear Purchase History" kullan. TestFlight: sandbox backend'i kullanır ama tester'ın gerçek Apple ID'siyle satın alır; TestFlight satın alımları temizlenemez. Sandbox yenilemeleri hızlandırılmış çalışır.

### KANIT
- **Apple StoreKit 2 dökümanı**: "StoreKit 2 APIs… In-App Purchase testing enhancements… signed transactions and status information."
  → https://developer.apple.com/storekit/
- **Apple sandbox dökümanı**: "To access the sandbox controls for testing, you need to sign out of your production Apple Account in Media & Purchases, and sign in with a Sandbox Apple Account in Developer settings… (This option is available when you enable Developer Mode)."
  → https://developer.apple.com/documentation/storekit/testing-in-app-purchases-with-sandbox
- **TechConcepts (2026)**: "StoreKit 2 is now the standard for in-app purchases on Apple platforms… SK2 replaces it with async/await, JWS-signed transactions you can verify locally… transaction.finish() is required or the transaction re-delivers… Restore purchases… it's a Guideline 3.1.1 requirement for subscription apps."
  → https://techconcepts.org/blog/storekit2-guide
- **Purchasely SK1 vs SK2**: "StoreKit 1 — Deprecated as of WWDC 2024; StoreKit 2 — Actively developed. Apple announced the deprecation of 'Original StoreKit API' at WWDC 2024. Developers are strongly encouraged to migrate to StoreKit 2."
  → https://docs.purchasely.com/v5.6/docs/app-store-storekit-1-vs-storekit-2
- **Apple dev forum (Missing Metadata)**: "Your subscription group itself (not just the subscription) needs a localized display name. App Store Connect requires each subscription group to have at least one localized display name… all subscriptions inside that group will stay stuck in 'Missing Metadata'."
  → https://origin-devforums.apple.com/forums/thread/778561
- **PTKD (2026)**: "Sandbox… with a Sandbox Apple Account… TestFlight also uses the sandbox backend, but with the tester's real Apple ID, and purchases there cannot be cleared. All three are free and renew subscriptions at an accelerated rate."
  → https://ptkd.com/journal/testflight-testing-iap-guide

### Bizim için sonuç
NumeraMatch iOS tarafında StoreKit 2 yolu RevenueCat üzerinden otomatik gelir. Ekip: App Store Connect'te abonelik grubunu **Türkçe + İngilizce** localize etmeli (grup adı dahil), paywall ekran görüntüsünü inceleme dosyasına eklemeli ve sandbox hesabıyla uçtan uca test yapmalı. "Restore Purchases" butonunu paywall'a koymayı unutmamalı (Guideline 3.1.1).

---

## 5. Tanışma (dating) uygulamaları için mağaza politikası gereksinimleri

### KISA CEVAP
**Google Play:**
- Dating/eşleştirme uygulamaları **"Restrict Declared Minors"** ayarını Play Console'da etkinleştirmek zorunda (Ocak 28, 2026'dan beri; 18 yaş altı kullanıcıların erişimini engeller). "Age-Restricted Content and Functionality" politikası kapsamındadır.
- **Child Safety Standards** politikası (Mart 2025'ten beri zorunlu): sosyal ve dating uygulamalar çocuk güvenliği standartlarını yayınlamalı ve bir çocuk güvenliği irtibat kişisi atamalı.
- Derecelendirme: Dating uygulamaları pratikte **"Mature 17+" / "18+" (IARC)** etiketiyle yayınlanıyor (ör. Dating.com "Rated for 18+", Vibe "Mature 17+").
- İçerik/şiddet kuralları yanında SMS/call log gibi hassas izinler için açıklama şart (Temmuz 2026 güncellemesi).

**Apple App Store:**
- Dating'e özel ayrı bir kategori kuralı yok; genel kurallar geçerli: 18+ yaş derecelendirmesi, kullanıcı içeriği için rapor/engelleme/denetim (1.1/1.2), ve **Abonelik şeffaflığı (Guideline 3.1.1 / 3.1.2)**:
  - Auto-renewable abonelik **en az 7 gün** olmalı ve sürekli değer sunmalı ("ongoing value") — 3.1.2(a).
  - Fiyat, yenileme dönemi, deneme süresi ve iptal yöntemi, satın alma öncesi kullanıcıya açıkça gösterilmeli; gizli fiyat/dark pattern reddedilir.
  - Paywall'da görünür "Restore Purchases" butonu zorunlu (3.1.1).
  - App Store metadata (fiyat!) ile uygulama içi fiyat tutarlı olmalı — uyuşmazlık red nedeni.
  - 2026'da ABD'de "click-to-cancel" / otomatik yenileme yasaları (FTC rule) abonelik iptal şeffaflığını güçlendirdi.

### KANIT
- **Google Play Help (dating gereksinimleri)**: "our Age-Restricted Content and Functionality policy requires dating and matchmaking apps to use the Restrict Minor Access feature in Play Console… It is your responsibility to ensure that your age-gating mechanism is robust and effective. Simple age gates that can be easily circumvented may not be considered reasonable."
  → https://support.google.com/googleplay/android-developer/answer/16838200
- **QAwerk (2026)**: "Since January 28, 2026, apps facilitating real-money gambling or dating must use the 'Restrict Declared Minors' setting in Play Console, blocking users under 18. The Child Safety Standards policy (mandatory since March 2025) requires social and dating apps to publish child abuse prevention standards and designate a safety point of contact."
  → https://qawerk.com/blog/google-play-age-verification-usa-state-laws/
- **eIDAS Pro (2026)**: "Since 28 January 2026, Google Play requires dating apps… to enable the Restrict Declared Minors setting in Play Console… builds on Google's Child Safety Standards policy, in force since 2025, which already obliges social and dating apps to publish child-safety standards and designate a child-safety point of contact."
  → https://www.eidas-pro.com/blog/google-play-dating-app-age-rules-eid
- **Apple App Review Guidelines**: "3.1.2(a) Permissible uses: If you offer an auto-renewable subscription, you must provide ongoing value to the customer, and the subscription period must last at least seven days and be available across all of the user's devices… Apps that attempt to scam users will be removed… trick users into purchasing a subscription under false pretenses."
  → https://developer.apple.com/app-store/review/guidelines
- **AppFollow (2026)**: "Make subscription pricing clear and upfront; Don't nudge users with 'dark pattern' UI (e.g. hiding the cancel button)… a single mismatch between your app's experience and what's written in your listing can break compliance."
  → https://appfollow.io/blog/app-store-review-guidelines
- **Google Play örneği (Dating.com)**: Content rating "Rated for 18+"; listing'de "Your subscription will renew automatically unless you cancel within 24 hours prior to the end of your current subscription" açıklaması zorunlu görünümde.
  → https://play.google.com/store/apps/details?id=com.dating.android

### Bizim için sonuç
NumeraMatch lansman kontrol listesi:
1. Play Console'da **Restrict Declared Minors** etkin + IARC derecelendirmesi **18+** (veya Mature 17+).
2. **Child Safety Standards** sayfası + çocuk güvenliği irtibatı (özellikle sosyal/chat özellikleri için — NumeraMatch mesajlaşma içeriyorsa kritik).
3. Apple: abonelik en az 7 gün (aylık ₺99,99 uygun), paywall'da şeffaf fiyat + yenileme + iptal bilgisi, Restore butonu, metadata fiyatıyla birebir tutarlılık.
4. Kullanıcı içeriği için rapor/engelleme/moderation akışı iki mağazada da incelemeden geçiş için hazır olmalı.
5. 7 gün deneme: Apple için serbest; Google'da da intro offer olarak tanımlanabilir — deneme sonrası otomatik yenileme bilgisi paywall'da açık olmalı.

---

## 6. Türkiye özel: fiyatlandırma, KDV, Türkçe ürün metinleri

### KISA CEVAP
- **KDV**: Türkiye'de standart KDV **%20**'ye yükseltildi (2023'te %18'den; Google Workspace kaynağı "recent VAT rate change in Turkey, Google increased the VAT rate on sales to customers from 18% to 20%"). Google Play ve App Store Türk kullanıcıya satışta KDV'yi **kendileri tahsil edip vergi dairesine öder** (merchant of record); geliştiriciye ödeme vergi dahil değildir. Geliştirici tarafından bu gelir genelde "hizmet ihracı" sayılır ve ihracat istisnası/indirimlerinden yararlanabilir — muhasebeciye danışılmalı.
- **Fiyatlandırma**: Play Console ülke başına serbest yerel fiyat kabul eder (TL değeri doğrudan girilir; otomatik dönüşüm var, ülke override yapılabilir). Apple ise TL için **fiyat noktası merdiveni** kullanır (≈900 tier; en yakın tier'ı seçersin). ₺99,99 gibi bir fiyat Apple'da birebir tier olmayabilir — en yakın tier kullanılır. İki mağazada da abonelik fiyatı kurulduktan sonra otomatik güncellenmez.
- **Türkçe ürün metinleri**: Her iki konsol da **Türkçe (tr) localization** destekler; Play Console'da mağaza listesi ve IAP ürün adları Türkçe eklenebilir (ücretsiz makine çevirisi de var). "Zorunlu mu?" sorusunun yanıtı: **teknik olarak zorunlu değil** (varsayılan dil ile yayın yapılabilir) ama pratik olarak zorunlu — Türkiye'ye yayınlayan bir dating uygulamasının listeleme ve IAP ürün adları Türkçe olmazsa dönüşüm kaybı olur; Apple'da abonelik grubunun localize adı zaten şart; IAP display name/description her dil için App Store Connect'te tanımlanır. Play Console'daki "Translate and localize your app" sayfası bunu açıklar.

### KANIT
- **Google (KDV)**: "Due to a recent VAT rate change in Turkey, Google increased the VAT rate on sales to customers from 18% to 20%."
  → https://knowledge.workspace.google.com/admin/billing/taxes-in-your-region
- **Global VAT Compliance**: "Turkey applies a standard VAT rate of 20%."
  → https://www.globalvatcompliance.com/vat-rates-in-turkey/
- **Türk oyun vergi rehberi**: "App Store, Google Play… typically include local VAT in the consumer price for Turkish users and handle VAT remittance themselves. The net payout to the developer is usually VAT-free from the developer's perspective… the income can be treated as an export of a service… developer does not charge VAT… Game sales, in-app purchases, subscriptions to Turkish users are subject to 18% VAT" (not: makale %18 yazıyor, güncel oran %20).
  → https://evrenozmen.com.tr/taxation-and-government-incentives-for-game-companies-in-turkey-a-comprehensive-guide
- **PricePush (Play ülke fiyatlandırması)**: "Google Play accepts arbitrary local-currency prices for in-app purchases and subscriptions on a per-country basis. There is no tier ladder… The console exposes per-country pricing under Monetize with Play > Products… Turkey… The lira and peso move enough that quarterly is too slow."
  → https://pricepush.app/blog/google-play-iap-pricing-by-country
- **Apple App Store Connect**: "App Store localizations… languages: …Turkish…" (Türkçe desteklenen diller listesinde); IAP localization: "Create a localized display name and description for an in-app purchase… shown to customers in a specific language."
  → https://developer.apple.com/help/app-store-connect/reference/app-information/app-store-localizations/ · https://developer.apple.com/documentation/appstoreconnectapi/in-app-purchase-localizations
- **Play Console Help (lokalizasyon)**: "If a user's language preference matches the translation languages you've added, they'll see the translated version of your app… Use Play Console's free machine translation service."
  → https://support.google.com/googleplay/android-developer/answer/9844778

### Bizim için sonuç
- Fiyat stratejisi: Google'da TL fiyatı direkt gir (₺99,99); Apple'da en yakın tier'ı seç (TL tier'ları dolar bazlı sabitlenir — fiyat farkı oluşabilir, ya tier'ı kabul et ya da ₺99,99'a en yakınını seçip paywall'da mağaza fiyatını göster; "fiyat: ₺99,99/ay" vaadi mağaza fiyatıyla birebir uyuşmalı).
- KDV: Fiyatlarımız KDV dahil görünen tüketici fiyatları; mağazalar KDV'yi kendi üstlenir. Geliştirici taraflı KDV/ihracat muafiyeti için muhasebeci onayı alınmalı.
- Tüm mağaza listeleme + IAP ürün adı + abonelik grubu metinleri Türkçe ve İngilizce iki dilli tanımlanacak.

---

## 7. Sunucu tarafı doğrulama: RevenueCat webhook → Cloud Functions → Firestore "premium" bayrağı

### KISA CEVAP (desen)
NumeraMatch için önerilen desen **RevenueCat resmî Firebase Extension**'ı kullanmaktır — kendi webhook endpoint'ini yazmaya gerek bırakmaz:

1. **Kurulum**: Firebase projesini Blaze planına al; RevenueCat dashboard > Integrations > Firebase > "Generate shared secret"; Extension'ı kur (`firebase ext:install` veya Console'dan) → `customers` koleksiyonu, `events` koleksiyonu ve **Custom Claims: ENABLED** seçenekleriyle. Extension'ın Cloud Function URL'sini RevenueCat webhook URL'sine yapıştır.
2. **Kimlik eşleme**: Uygulamada RevenueCat `app_user_id` = Firebase Auth UID olacak şekilde set edilir (Firebase auth durumu değişince `logIn`/`logOut`). Bu, extension'ın claims atabilmesi için şart.
3. **Veri akışı**: Kullanıcı satın alınca RevenueCat webhook'u extension'a düşer → `customers/{uid}` dokümanı güncellenir (subscriptions: expires_date vb.) ve/veya Firebase Auth token'ına `premium` custom claim'i yazılır.
4. **Sunucu tarafı "premium" doğrulama**: Cloud Function'larda `admin.auth().verifyIdToken()` sonrası `decodedToken.premium` (veya `customers/{uid}` Firestore okuma) kontrolü yapılır. Bu, client'ın söylediğine asla güvenmeyen güvenilir kaynaktır.
5. **Olaylara tepki**: `events` koleksiyonuna yazılan `BILLING_ISSUE`, `CANCELLATION`, `EXPIRATION` gibi olaylara Firestore-triggerlı Cloud Function ile tepki verilebilir (ör. ödeme sorunu push'u).
6. **İsteğe bağlı alternatif (tam kontrol)**: Kendi HTTPS Cloud Function'ın ile RevenueCat Webhooks entegrasyonu: webhook'u `express.raw()` ile al, `X-RevenueCat-Webhook-Signature` başlığını HMAC-SHA256 (`t=...,v1=...`; `hmac("t." + rawBody, secret)`; `hmac.compare_digest`; 5 dk replay penceresi) ile doğrula, **200'ü hızlı dön**, işlemi asenkron yap, event `id`'sini kaydederek idempotent ol, ardından tam senkron için RevenueCat REST `GET /subscribers/{id}` çağırıp Firestore'a `premium: true/false` + `expiresAt` yaz.

### KANIT
- **RevenueCat Firebase dökümanı**: "The Firebase Extension allows RevenueCat to store and update customer information in a Cloud Firestore collection and set custom claims on a user's auth token… Each part of the integration requires additional setup… (optional) Cloud Firestore, Cloud Functions… If set to 'ENABLED', the extension will consider the app_user_id of the user to match the user's Firebase Authentication UID and set a 'Custom Claim' with their current active entitlements."
  → https://www.revenuecat.com/docs/integrations/third-party-integrations/firebase-integration
- **Extension yapılandırması (GitHub)**: parametreler `REVENUECAT_EVENTS_COLLECTION`, `REVENUECAT_CUSTOMERS_COLLECTION`, `REVENUECAT_SHARED_SECRET` ("What is the webhook shared secret for the Firebase integration"), custom claims default DISABLED; webhook URL'si `${function:handler.url}`.
  → https://github.com/RevenueCat/firestore-revenuecat-purchases/blob/main/extension.yaml
- **POSTINSTALL.md (kullanım)**: "Listen to Firebase Authentication events and setting the RevenueCat app user ID to the Firebase UID… To list a user's active subscriptions… `getDoc(doc(db, "${param:REVENUECAT_CUSTOMERS_COLLECTION}", getAuth().currentUser.uid))` … `subscriptions.filter(subscription => new Date(subscription.expires_date) >= new Date())`… React to subscription lifecycle events… example: sending push notifications to customers with billing issues (`type === 'BILLING_ISSUE'`)."
  → https://github.com/RevenueCat/firestore-revenuecat-purchases/blob/main/POSTINSTALL.md
- **Firestore güvenlik kuralları** (RevenueCat docs): "Set your security rules so that only authenticated users can access customer information, and that each user can only access their own information: `match /your_customers_collection/{uid} { allow read: if request.auth.uid == uid; }`."
  → https://www.revenuecat.com/docs/integrations/third-party-integrations/firebase-integration
- **Webhook HMAC**: "When enabled, every delivery includes an X-RevenueCat-Webhook-Signature header… HMAC-SHA256 is computed over '<timestamp>.<raw_json_body>' using your integration's signing secret… verify the raw request body bytes, exactly as received… Parse t… Use a constant-time comparison… reject requests where abs(now - t) exceeds your tolerance (e.g. 5 minutes)… handle duplicate events: keep track of the event id."
  → https://www.revenuecat.com/docs/integrations/webhooks
- **REST senkron önerisi**: "We recommend calling the GET /subscribers REST API endpoint after receiving any webhook. That way, the customer's information is always in the same format and is easily synced to your database."
  → https://www.revenuecat.com/docs/integrations/webhooks
- **Firestore security rules örneği (resmi repo)**: events koleksiyonu için `allow read: if request.auth.uid == resource.data.app_user_id`.
  → https://www.revenuecat.com/docs/integrations/third-party-integrations/firebase-integration.md

### Bizim için sonuç
NumeraMatch: (1) Firebase Blaze + Auth + Firestore aktif; (2) RevenueCat Firebase Extension kurulur; (3) uygulama `app_user_id = Firebase UID`; (4) sunucu tarafında "premium" güvenilir kaynak = custom claim veya `customers/{uid}` dokümanı; (5) `events` koleksiyonu ile iptal/ödeme sorunu bildirimleri; (6) güvenlik kuralları: kullanıcılar yalnızca kendi dokümanını okuyabilir. Bu desen, "uydurulmuş" bir client bayrağına dayanmadığı için App Review/Play incelemesinde de güçlü bir cevaptır.

---

## NumeraMatch abonelik entegrasyon planı (adım listesi)

1. **Mağaza ön hazırlığı**
   - Apple Developer Program + Google Play geliştirici hesabı; App Store Connect'te uygulama kaydı (bundle ID) ve Play Console'da uygulama oluşturma (package name).
   - Play Console: IARC derecelendirme anketi (18+), Data Safety formu, gizlilik politikası URL'si, **Restrict Declared Minors** ayarı, Child Safety Standards sayfası.
   - App Store Connect: yaş derecelendirmesi (18+), gizlilik politikası.

2. **Ürün tanımlama**
   - Google Play: Monetize with Play > Products > Subscriptions → base plan (aylık, ₺99,99 TL, TR ülke fiyatı) + (opsiyonel) 7 gün deneme offer'ı; ürün adı/açıklaması Türkçe + İngilizce.
   - App Store Connect: auto-renewable subscription → subscription group (localize ad şart) → TL fiyat tier'ı → Türkçe + İngilizce localizasyon → paywall review screenshot.

3. **RevenueCat projesi**
   - app.revenuecat.com'da proje oluştur; Apple ve Google uygulamalarını bağla; aynı product ID'leri eşle.
   - Entitlement: `premium` oluştur; her iki mağazanın ürününü bağla; Offering + (opsiyonel) uzaktan yapılandırılabilir Paywall.

4. **Uygulama entegrasyonu (Expo SDK 57)**
   - `npx expo install expo-dev-client react-native-purchases` (+ `react-native-purchases-ui`).
   - Dev build (EAS) üzerinden başlat; `Purchases.configure({ apiKey })` platform bazlı; Firebase Auth sonrası `Purchases.logIn(firebaseUid)`.
   - Paywall: `getOfferings()` → `purchase()`; abonelik durumu: `getCustomerInfo()` → `entitlements.active.premium`.
   - Restore Purchases butonu (paywall'da görünür).

5. **Test**
   - iOS: Sandbox Apple Account (App Store Connect) ile satın alma/iptal/yenileme; TestFlight ile son kontrol.
   - Android: Play Console License testing + closed test track + "Test card, always approves"; emulator (Play services'li) hızlı test, gerçek cihazla final.
   - RevenueCat dashboard'dan sandbox olaylarını ve webhook teslimatlarını doğrula.

6. **Backend (Firebase)**
   - Firebase Blaze planı; RevenueCat Firebase Extension (customers + events koleksiyonları, custom claims ENABLED, shared secret); webhook URL'sini RevenueCat'e tanımla.
   - Firestore güvenlik kuralları: `customers/{uid}` ve `events` yalnızca sahibine okunur.
   - Cloud Function'larda premium kontrolü: `verifyIdToken()` → custom claim veya `customers/{uid}`.
   - `events` koleksiyonuna Firestore-trigger: BILLING_ISSUE → push, CANCELLATION/EXPIRATION → "premium" bayrağını kaldır / upsell.

7. **Lansman öncesi uyumluluk**
   - Paywall şeffaflığı: fiyat, deneme süresi, yenileme, iptal yolu; metadata ile fiyat tutarlılığı.
   - Kullanıcı içeriği için rapor/engelleme akışları (iki mağaza).
   - KDV/vergi: muhasebeci onayı (ihracat muafiyeti senaryosu); mağaza komisyonları (%30 Apple abonelik ilk yıl / %15+ sonrası; Google abonelik %10-15, RevenueCat %1 — MTR $2.5k üstü).

8. **Yayın ve sonrası**
   - Google Play: önce closed → open test, sonra production (Billing Library 8+ zorunluluğuna dikkat — RevenueCat SDK güncel tutularak karşılanır).
   - App Store: sürüme IAP ürünlerini bağla → App Review; sandbox'ın "Ready to Submit" durumda bile TestFlight'ta çalıştığını unutma.
   - RevenueCat webhook'ları ve yenileme/iptal olaylarını 2 hafta boyunca izle; fiyat güncellemelerini mağaza konsollarından yap (otomatik dönüşüme güvenme).

---

### Kaynak özeti (tümü 2026 itibarıyla erişildi)
| # | Konu | URL |
|---|------|-----|
| 1 | Expo resmi IAP rehberi | https://docs.expo.dev/guides/in-app-purchases |
| 2 | RevenueCat Expo kurulumu | https://www.revenuecat.com/docs/getting-started/installation/expo |
| 3 | RevenueCat Firebase entegrasyonu | https://www.revenuecat.com/docs/integrations/third-party-integrations/firebase-integration |
| 4 | RevenueCat Webhooks (HMAC) | https://www.revenuecat.com/docs/integrations/webhooks |
| 5 | RevenueCat fiyatlandırma | https://www.revenuecat.com/pricing |
| 6 | Google Play Billing ana sayfa (v8 zorunluluğu) | https://developer.android.com/google/play/billing |
| 7 | Google Play Billing test (license testing) | https://developer.android.com/google/play/billing/test |
| 8 | Google Play dating politikası | https://support.google.com/googleplay/android-developer/answer/16838200 |
| 9 | Apple App Review Guidelines (3.1.1/3.1.2) | https://developer.apple.com/app-store/review/guidelines |
| 10 | Apple StoreKit 2 | https://developer.apple.com/storekit/ |
| 11 | Apple sandbox testi | https://developer.apple.com/documentation/storekit/testing-in-app-purchases-with-sandbox |
| 12 | Google Play KDV Türkiye | https://knowledge.workspace.google.com/admin/billing/taxes-in-your-region |
| 13 | Expo SDK 57 changelog | https://expo.dev/changelog/sdk-57 |
| 14 | react-native-iap durumu | https://github.com/iaptic/react-native-iap · https://www.npmjs.com/package/react-native-iap · https://github.com/hyochan/expo-iap |
| 15 | RevenueCat Firebase extension repo | https://github.com/RevenueCat/firestore-revenuecat-purchases |
