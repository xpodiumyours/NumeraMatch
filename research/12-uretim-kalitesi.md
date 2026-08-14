# NumeraMatch — Üretim Kalitesi Araştırması (Demo → Mağaza Yayını)

**Tarih:** Ağustos 2026 · **Kapsam:** Expo SDK 57 / React Native 0.86, ticari tanışma uygulaması
**Amaç:** "Çalışan demo"dan "mağazada yayınlanabilir ürün"e geçişte mobil uygulamalara özgü üretim kalitesi gereksinimlerini belirlemek.

---

## 1. Expo uygulamasını mağazaya gönderme 2026: EAS Submit ve inceleme gereksinimleri

### KISA CEVAP
EAS Submit, `.aab`'yi Play Console'a ve `.ipa`'yı App Store Connect'e yükleyen resmi yol; metadata, ekran görüntüsü, gizlilik politikası ve Data safety formu **EAS Submit'in işi değil** — bunlar Play Console / App Store Connect'te elle tamamlanır. Apple tarafında ön koşullar: ücretli Apple Developer hesabı, bundle identifier, privacy policy URL'si, destek URL'si, şifreleme/export compliance anketi, demo hesap (login varsa). Google tarafında: privacy policy zorunlu (veri toplamasanız bile), Data safety formu her uygulama için zorunlu. 2026'da yeni kişisel Play hesabı olanlar üretime geçmeden önce 14 gün boyunca 12 kapalı test kullanıcısı tamamlamalı.

### KANIT
- **Expo Docs — Submit to app stores** (https://docs.expo.dev/deploy/submit-to-app-stores/): *"EAS Submit uploads your **.aab** to Google Play Console and places it in the track you choose (internal, alpha, beta, or production). … EAS Submit uploads your **.ipa** to App Store Connect, where it becomes available in TestFlight after processing (usually 10-15 minutes)."*
- **Expo Docs — EAS Submit FAQ**: *"EAS Submit uploads your binary but does not manage store listing metadata, screenshots, or release notes. For Google Play Store, configure your store listing directly in Google Play Console before submitting."*
- **ShipNative — Expo EAS App Store Submission Checklist (2026)** (https://www.shipnative.dev/blog/expo-eas-app-store-submission-checklist): *"Privacy policy URL + support URL live; Export compliance / encryption questionnaire completed; Sign-in demo account provided if auth exists."* Ayrıca: *"What breaks review most often for MVPs? Placeholder privacy policy links, missing account deletion paths if you collect emails, and broken demo credentials."*
- **GMI Software — RN App Store launch checklist** (https://gmi.software/blog/react-native-app-store-launch-checklist): *"New personal developer accounts created after November 13, 2023 must complete closed testing with at least 12 testers opted in for 14 continuous days before applying for production access."*
- **Google Play Help — Data safety** (https://support.google.com/googleplay/android-developer/answer/10787469): *"Even developers with apps that do not collect any user data must complete this form and provide a link to their privacy policy."*
- **Apple App Review Guidelines 5.1.1(i)** (https://developer.apple.com/app-store/review/guidelines/): *"All apps must include a link to their privacy policy in the App Store Connect metadata field and within the app in an easily accessible manner."*

### Bizim için sonuç
- EAS Build/Submit hattını kur; ama mağaza tarafı işleri (Data safety, privacy label, screenshot'lar, gizlilik politikası URL'si, demo hesap) ayrı bir "store readiness" listesi olarak takip et.
- Privacy policy + destek URL'si yayında olmadan ve uygulama içinden erişilebilir olmadan submit etme; login akışı varsa **çalışan demo hesap** ver (en sık ret sebebi).
- Play'de 12 kullanıcılı 14 günlük kapalı test gereksinimini takvime koy; kişisel hesap geçişini erkenden başlat.

---

## 2. Üretim kalitesi temelleri: hata yakalama, boş/hata/yükleme durumları, ağ/offline, ekran uyumu, aksesibilite

### KISA CEVAP
Tek bir mekanizma her hatayı yakalamaz; 4 katman gerekir: (1) React Error Boundary — yalnızca render/lifecycle hataları, (2) `ErrorUtils.setGlobalHandler` — render dışı senkron hatalar, (3) promise rejection takibi — async/await hataları, (4) event handler'larda try/catch. Expo Router, her route için `ErrorBoundary` export'u ile hazır destek sunar. Boş/yükleme/hata durumları ekran başına tasarlanmalı; "beyaz ekran" asla gösterilmemeli, her boundary "Tekrar Dene" içeren anlamlı bir fallback render etmeli. Offline için ayrı sinyaller gerekiyor: bağlantı var mı vs sunucu ulaşılabilir mi vs kuyrukta bekleyen işlem var mı. Safe area için `react-native-safe-area-context`, dinamik tip için font ölçeklemeyi asla kapatmama + en büyük yazı boyutunda test.

### KANIT
- **React Native Relay — Error Handling Guide (2026)** (https://reactnativerelay.com/article/react-native-error-handling-error-boundaries-global-handlers-sentry-crash-reporting-expo): *"No single mechanism catches every error type. Use Error Boundaries, global handlers, promise trackers, and a crash reporter together."* ve *"Error Boundaries explicitly do not catch errors thrown inside event handlers… For these, you need good old `try/catch` blocks."*
- **Expo Router — Error handling and loading states** (https://docs.expo.dev/router/error-handling/): *"You can export a nested `ErrorBoundary` component from any route to intercept and format component-level errors… When `ErrorBoundary` is not present, the error will be thrown to the nearest parent's `ErrorBoundary` and accepts `error` and `retry` props."*
- **reactnative.live — Offline-First Guide** (https://reactnative.live/react-native-offline-first-guide-storage-sync-conflict-handling-and-ux-patterns): *"A device being online does not mean sync is complete… Maintain separate signals for: Connectivity available or unavailable; Server reachable or not; Pending operations count."* Ayrıca: *"Good UX does not mean hiding system truth; it means presenting it calmly and clearly."*
- **reactnative.live — RN Production Readiness Checklist** (https://reactnative.live/react-native-production-readiness-checklist): *"Test cold start, background and foreground transitions, interrupted network requests, poor connectivity, empty data, expired sessions, and denied permissions."*
- **react-native-safe-area-context (Expo docs)** (https://docs.expo.dev/versions/latest/sdk/safe-area-context/): *"This allows you to position your content appropriately around notches, status bars, home indicators, and other such device and operating system interface elements."*
- **Apple — Larger Text evaluation criteria** (https://developer.apple.com/help/app-store-connect/manage-app-accessibility/larger-text-evaluation-criteria/): *"Testing your app at the largest sizes helps you catch issues such as truncated or overlapping text."*
- **RN Docs — Accessibility** (https://reactnative.dev/docs/accessibility): VoiceOver/TalkBack test yöntemleri; *"it's always best to test with a device as macOS's VoiceOver may result in varied experiences."*
- **VP0 — Dynamic Type Scaling UI in React Native** (https://vp0.com/blogs/dynamic-type-scaling-ui-react-native): *"never disable font scaling, and test at the largest setting"*; sabit yükseklikli container'lar büyük yazıda kırpılmaya yol açar.

### Bizim için sonuç
- Root layout'a catch-all `ErrorBoundary` (Expo Router) + `ErrorUtils.setGlobalHandler` + promise rejection tracker kur; Sentry bunları otomatik raporlasın.
- Ortak bileşen kütüphanesi oluştur: `LoadingSkeleton`, `EmptyState`, `ErrorState (retry'li)`, `OfflineBanner` — demo'daki spinner/beyaz ekran kalıntılarını sök.
- Safe area'yı tüm ekranlarda (özellikle modallar ve bottom sheet'ler) doğru kur; dinamik tipi kapatma, en büyük fontta ana akışları test et.
- Tanışma akışında offline nadiren kritik ama profil düzenleme/beğeni kuyruğu için "bekleyen eşitleme" sinyali ileride gerekebilir; şimdilik sadece bağlantı hali banner'ı yeterli.

---

## 3. Kilitlenme ve izleme: crash raporlama, analytics, loglama, "no crash left behind"

### KISA CEVAP
RN/Expo için standart: **Sentry** (`@sentry/react-native` + `expo` config plugin'i). Crashlytics bedava ama RN source map desteği zayıf — JS hataları anlamsız native stack'e dönüşür; Sentry hem JS hem native katmanı sembolize eder, EAS dashboard ile entegre çalışır. Hermes çağında JS hataları process'i öldürmez; bu yüzden "native crash-free" yanıltıcıdır, **session crash-free** (Sentry'nin ölçüsü) takip edilmeli. Analytics: Firebase Analytics (ücretsiz, sınırsız, Crashlytics/BigQuery entegre) vs PostHog (gerçek zamanlı, session replay + feature flag + A/B tek SDK'da, 1M event/ay ücretsiz). 2026 pratiği: Firebase zaten varsa Firebase; yoksa PostHog. "No crash left behind": her crash gruplandırılmış, release'e bağlı, sahibi belli olmalı; screen-level error boundary ile kilitlenme yerine kurtarılabilir fallback.

### KANIT
- **Expo Docs — Using Sentry** (https://docs.expo.dev/guides/using-sentry): *"Sentry is a crash reporting platform that provides you with real-time insight into production deployments with info to reproduce and fix crashes."* EAS Build/Update ile source map otomatik yüklenir; EAS dashboard'da crash + session replay görüntülenebilir.
- **Sentry RN docs** (https://docs.sentry.io/platforms/react-native/): *"In addition to error monitoring, here are some of the features you can configure… Logs: Send, view, and query logs from your app alongside your errors."* `Sentry.GlobalErrorBoundary` render dışı fatal hatalar için fallback UI verir.
- **72Technologies — RN Crash-Free Rate 99.9%** (https://www.72technologies.com/blog/react-native-crash-free-rate-99-percent): *"With Hermes as the default engine… a JS error doesn't kill the process… Your native crash rate will look great because most JS errors never reach the native layer. Your session crash-free rate (Sentry's default) is the one users actually feel."* Ayrıca: *"The single biggest structural fix we made was wrapping every navigator screen in an error boundary that reports to Sentry and renders a recoverable fallback. Not a global app-level boundary — those just turn a crash into a white screen of death."*
- **Drizz — Best Mobile Error Tracking Tools 2026** (https://www.drizz.dev/post/best-mobile-error-tracking-tools): *"Crashlytics does not support source maps from React Native, so it was always difficult trying to understand exactly where a crash originated."* Öneri matrisi: ücretsiz → Crashlytics (Firebase ekosistemi), cross-platform sembolizasyon + triage → Sentry.
- **PocketHog — PostHog vs Firebase Analytics** (https://pockethog.com/blog/posthog-vs-firebase-analytics): Firebase: *"Unlimited events (sampled at scale)"*, *"Reports delayed by hours"*; PostHog: *"Real-time data, not delayed by hours", "1M events/month" ücretsiz, session replay, feature flags.*
- **Goodspeed — Analytics that actually help** (https://www.goodspeed.app/guides/app-analytics): *"For most indie developers, PostHog is the best starting point. One tool for events, funnels, retention, and feature flags. The free tier covers most indie apps indefinitely."* Ayrıca PII uyarısı: *"Never track names, email addresses, phone numbers, or other PII in analytics events."*

### Bizim için sonuç
- **Sentry kur** (DSN `EXPO_PUBLIC_` değil, sensitive env; source map upload'u EAS'e bırak) ve ana akışları `ScreenBoundary` ile sarmala.
- Hedef: **%99,5+ crash-free session**; ilk 2 haftada çıkan crash'leri sıfırla (Pareto: 5 issue grubu ~%78 crash).
- Analytics için: zaten Firebase kullanılıyorsa Firebase Analytics (ücretsiz, BigQuery çıkışı); ürün içgörüsü istiyorsan PostHog. Event'lerde asla PII (isim/e-posta/telefon) yok; KVKK/GDPR için opt-out ekle.
- Uygulama içi loglama: `console.log` production'da ya kaldır ya Sentry `enableLogs` ile yönlendir; kullanıcı token'ları asla loglanmasın.

---

## 4. Performans: liste virtualizasyonu, görsel optimizasyonu, başlatma süresi, bundle boyutu

### KISA CEVAP
Listeler: `FlatList` virtualizasyonu varsayılan ama ayar ister — `keyExtractor` (kararlı key), `getItemLayout` (sabit yükseklik), `React.memo` item, `windowSize`/`maxToRenderPerBatch` platforma göre, `removeClippedSubviews` Android'de. Görseller listedeki en büyük darboğaz: RN `Image`'ın kalıcı disk cache'i yok — `expo-image` (SDK 57'de `cachePolicy`, `recyclingKey`; yeni `writeToCacheAsync`/`readFromCacheAsync` API'leri eklendi) veya `react-native-fast-image` kullan; listelerde küçük thumbnail, detayda tam boyut. Başlatma: 2026 hedefi orta seviye Android'de TTI < 1.5 sn; `inlineRequires: true` (Expo'da varsayılan kapalı!), tree-shaking, Hermes bytecode ve TurboModules lazy init en yüksek ROI. Bundle parse süresi cold start'ı domine eder (her 100KB ~25-40ms). Hermes V1 (RN 0.84+) ve New Architecture SDK 55+ zorunlu, üstüne iş yok — ama SDK 57'deki Hermes V1 bellek regresyonu için `expo@57.0.9+` şart.

### KANIT
- **RN Docs — Optimizing FlatList Configuration** (https://reactnative.dev/docs/optimizing-flatlist-configuration): *"Avoid heavy images (use a cropped version or thumbnail for list items, as small as possible)… providing the getItemLayout prop removes the need for your FlatList to manage async layout calculations."* Ayrıca: *"You can use the community packages (such as @d11/react-native-fast-image) for more performant images."*
- **MetaMask PR #31928 — expo-image cache** (https://github.com/MetaMask/metamask-mobile/pull/31928): *"RN Image has no persistent disk cache, so as the FlatList recycles cells during fast scrolling, each avatar is re-fetched over the network and re-decoded on every cell reuse."* Çözüm: `expo-image` + `cachePolicy="memory-disk"` + `recyclingKey`.
- **RN Docs — Optimizing JavaScript loading** (https://reactnative.dev/docs/optimizing-javascript-loading): *"In particular, in Expo projects, `require` calls are not inlined by default. You can enable this optimization by editing your project's Metro config and setting `inlineRequires: true`."* Hermes: *"JavaScript code is fully compiled to bytecode ahead of time."*
- **RN Relay — Startup Time Guide (2026)** (https://reactnativerelay.com/article/react-native-startup-time-optimization-tti-hermes-2026): *"JS bundle parse dominates cold start. Every 100KB of bundle adds ~25-40ms of parse time… inlineRequires alone cut TTI by 280-540ms across five different apps… target under 1.5 seconds on a mid-range Android device."*
- **Expo SDK 57 changelog** (https://expo.dev/changelog/sdk-57): *"`expo@57.0.9` updates React Native to 0.86.2, resolving the Hermes V1 memory regression… that could drastically increase memory usage in apps importing react-native-worklets or react-native-reanimated. Updating to expo@57.0.9 or later is crucial."*
- **reopt Handbook — New Architecture Deep Dive** (https://handbook.reopt.ai/en/books/expo-enterprise-production/new-architecture-deep-dive): Bütçe önerisi: *"Cold launch P95: No more than 10% worse than previous production; Native crash-free sessions: 99.5% or higher."*

### Bizim için sonuç
- Profil kartları/beğeni akışı `FlatList` (muhtemelen swipable card'larla) — `getItemLayout` ve memo'lu item'lar şart; kart resimleri **her zaman thumbnail + expo-image** (disk cache).
- `inlineRequires: true` aç; dev modunda kalan dev-only modülleri (devtools, logger) üretim dışında tut; bundle büyüklüğünü izle (hedef: 2-3MB civarı JS).
- Cold start TTI'yı orta seviye Android'de ölç (Hermes profiler) ve 1.5 sn hedefle; splash'ı `preventAutoHideAsync` + `onLayout` ile gerçek içeriğe kadar tut.
- SDK 57'de `expo@57.0.9+` sürümünde kalmak zorunlu (Hermes V1 bellek regresyonu).

---

## 5. Güvenlik: API anahtarları, secret yönetimi, hassas veri, fotoğraf güvenliği, veri silme hakkı

### KISA CEVAP
Temel kural: **client'ta gizli hiçbir şey yok.** `EXPO_PUBLIC_` değişkenleri ve `app.json`'daki `extra` alanı bundle'a düz metin gömülür — herkes okuyabilir (Stripe secret, OpenAI key vb. ASLA buraya). EAS environment variables üç görünürlük sunar: `plaintext`, `sensitive`, `secret` (secret sadece build worker'da). Çalışma zamanı sırları (kullanıcı token'ı) `expo-secure-store` (iOS Keychain / Android Keystore) içinde; iOS'ta keychain verisi silme sonrası bile kalır (bundle ID aynıysa) — bunu silme akışında hesaba kat. Ücretli 3. parti API çağrıları cihazdan değil kendi backend'in üzerinden yapılmalı (kısa ömürlü session token). Veri silme: Apple, hesap oluşturan her uygulamada **uygulama içinden hesap silmeyi** zorunlu kılıyor (sadece devre dışı bırakma yetmez, tüm veri silinmeli); Google Play User Data policy de aynısını ister (dondurma = silme değil). KVKK/GDPR kapsamında erişim/silme taleplerine yanıt mekanizması ve silme onayı zorunlu.

### KANIT
- **Expo Docs — Environment variables** (https://docs.expo.dev/guides/environment-variables/): *"Do not store sensitive info, such as private keys, in `EXPO_PUBLIC_` variables. These variables will be visible in plain-text in your compiled application."*
- **PTKD — Does the Expo extra field leak secrets?** (https://ptkd.com/journal/expo-app-json-security-risks): *"The extra block is serialized into the JavaScript bundle that ships in every Expo build… Anyone who downloads the binary… and searches the bundle text will see the literal value of every extra key."* Doğru kullanım tablosu: kullanıcı access token → Keychain/Keystore; Stripe secret / OpenAI key → sadece sunucu; Sentry authToken → EAS secret (build-time).
- **Expo Docs — EAS env visibility** (https://docs.expo.dev/eas/environment-variables/manage): *"Use secret for values that should never leave EAS servers… Do not put secrets in EXPO_PUBLIC_ variables. Everything in client bundles is readable by end users."*
- **Expo Docs — SecureStore** (https://docs.expo.dev/versions/latest/sdk/securestore): *"On iOS, values are stored using the keychain services… data stored with expo-secure-store will persist across app uninstallations when the app is reinstalled with the same bundle ID."*
- **Apple — Offering account deletion** (https://developer.apple.com/support/offering-account-deletion-in-your-app): *"apps submitted to the App Store that support account creation must also let users initiate deletion of their account within the app… only offering to temporarily deactivate or disable an account is insufficient."* Ayrıca: *"People expect that all data associated with their account will be deleted… This includes user-generated content that's shared with others, such as photos."*
- **Google Play — User Data policy** (https://support.google.com/googleplay/android-developer/answer/10144311): *"For apps that offer account creation, you are also required to provide users with a clear and accessible method to delete their account. Importantly, you must delete all associated user data upon receiving an account deletion request, rather than merely freezing the account."*

### Bizim için sonuç
- Envanter çıkar: hangi değer nereye gider (public → `EXPO_PUBLIC_`; build-time → EAS `secret`; runtime → `expo-secure-store`; hiçbiri → backend). Sentry DSN public olabilir ama authToken secret.
- Fotoğraflar: kullanıcı yüklediği fotoğraflar uygulama içinde gösterilmeden önce backend'de moderasyon/boyut sınırı; medya URL'leri imzalı (signed URL) olsun.
- Hesap silme: uygulama içinde, erişilebilir bir buton (Apple bunu reddetme sebebi yapıyor); silme fotoğrafları da kapsasın; KVKK talepleri için iletişim kanalı + makul süre (örn. 30 gün) tanımla; silme sonrası doğrulama bildirimi göster.
- iOS Keychain kalıcılığı: hesap silme sonrası token temizliği yap ama "kalıcı olarak silindi" iddiasında dikkatli ol.

---

## 6. Güncelleme stratejisi: EAS Update (OTA), kod push riskleri, sürüm politikası

### KISA CEVAP
EAS Update yalnızca JS + asset'leri değiştirebilir; native değişiklik (yeni native modül, permission, app.json native alanı, SDK upgrade, icon/splash) → yeni binary + mağaza onayı gerekir. `runtimeVersion` uyumsuz update'i eski binaire yüklemeyi engeller; her native değişiklikte runtime version artır (appVersion policy veya fingerprint). Riskler: (a) schema/AsyncStorage değişikliği yapan update'i rollback etmek tehlikeli (eski kod yeni state'i okuyamaz), (b) `expo-updates` error recovery ilk render'dan önceki crash'leri yakalar ama 10 saniyeden sonrasını ve state bozulmasını yakalamaz. Üretim pratiği: `production-canary` kanalı (%5 trafik, 30 dk), rollout'u Sentry crash-free drop'a göre duraklat, tam rollout sonrası rollback yerine fix-forward. Sürüm politikası: user-facing version (1.2.3) + native build number (`autoIncrement`) + runtimeVersion üçlüsü; JS-only değişiklikte version sabit kalır.

### KANIT
- **Expo Docs — Runtime versions** (https://docs.expo.dev/eas-update/runtime-versions/): *"Builds can be thought of as two layers: a native layer that's built into the app's binary, and an update layer, that is swappable with other compatible updates."* ve *"any time native code is updated, we're required to make a new build before publishing an update."*
- **Expo Docs — Error recovery** (https://docs.expo.dev/eas-update/error-recovery): *"your broken update may… have modified persistent state (such as data stored in AsyncStorage) in a non-backwards-compatible way. It's important to test in a staging environment… then roll back."* ve *"If more than 10 seconds have elapsed between your app's first render and the time a fatal error is thrown, expo-updates will not catch this error."*
- **Expo Blog — Production playbook for OTA updates** (https://expo.dev/blog/the-production-playbook-for-ota-updates): *"Reverting a rollout or rolling back to a previous update assumes that older code can still run correctly with any persisted state created by the newer update. If an update introduces non-backwards-compatible changes… returning users to an older update may cause crashes."*
- **RN Relay — OTA Updates Guide** (https://reactnativerelay.com/article/react-native-ota-updates-eas-update-rollouts-rollbacks-cicd): OTA yapılabilecekler: *"JavaScript business logic, React component trees, styles and layouts, static images and assets, navigation structure, API endpoint URLs"*; yeni binary gerekenler: *"New native modules or libraries, changes to app.json native fields (permissions, scheme), app icon or splash screen changes, Expo SDK major version upgrades."*
- **72Technologies**: *"We run a production-canary channel that gets 5% of traffic for 30 minutes before the full rollout. If Sentry's crash-free rate on that release drops more than 0.2 points versus the previous one, we auto-pause the rollout."*

### Bizim için sonuç
- `runtimeVersion` politikasını erkenden kur (appVersion); native değişiklikte version artır → yeni build → OTA'lar otomatik uyumsuz kalır.
- Canary/rollout disiplini: her OTA'yı %5-10'a aç, Sentry crash-free'yi 30 dk izle, sonra tam rollout. Rollback'ten önce "state uyumluluğu" kontrolü (özellikle AsyncStorage/MMKV schema değişikliği).
- Native sürüm + JS sürüm ayrımını zorla: hotfix'ler OTA, özellikler/izin değişiklikleri mağaza sürümü. Kod imzalama (code signing) production update'ler için açık olsun.

---

## 7. Google Play + Apple inceleme özel gereksinimleri (tanışma uygulamaları, 2026)

### KISA CEVAP
Play: Çekirdek işlevi eşleşme/tanışma olan uygulamalar **Restrict Minor Access (RDM)** kullanmak **zorunda** — target audience 18+ + RDM kutusu; 18 yaş altı Google hesabı tespit edilirse uygulama indirilemez. "İncidental dating" olanlar için etkili age-gating yeterli (kolayca aşılabilen yaş kapısı kabul edilmez). Social & Dating kategorisi ayrıca **Child Safety Standards** sertifikasyonu ister: yayınlanmış CSAE standartları (web), uygulama içi geri bildirim/rapor mekanizması, CSAM ele alma, çocuk güvenliği iletişim noktası. Apple: 17+ derecelendirme muhtemel (frequent/intense sexual content veya nudity); 2026 itibarıyla 1.2.1(a) gereği yaş sınırı mekanizması; UGC'li uygulamalar (chat) 1.2 guideline'a tabi (rapor/engelleme + moderasyon); hesap silme (5.1.1 v); privacy nutrition label tüm SDK'lar dahil veri envanteri ister. Her iki mağaza: privacy policy hem mağazada hem uygulama içinde; veri silme mekanizması beyanı.

### KANIT
- **Play Console Help — Age-Restricted Content and Functionality** (https://support.google.com/googleplay/android-developer/answer/16302250): *"Apps whose core functionality is to facilitate matchmaking or dating… are required to use the Play Console functionality and tools to block minors."* (kapsam 26 Ağustos 2026'da anonim/random chat'e genişliyor)
- **Play Console Help — Restrict Minor Access** (https://support.google.com/googleplay/android-developer/answer/9867159): *"When this feature is enabled, users determined to be under 18 will not be able to search for, download or purchase the app."*
- **Play Console Help — Incidental dating requirements** (https://support.google.com/googleplay/android-developer/answer/16838200): *"We do not mandate specific age-gating technologies… Simple age gates that can be easily circumvented may not be considered reasonable."*
- **Play Console Help — Child Safety Standards** (https://support.google.com/googleplay/android-developer/answer/14747720): *"We require Anonymous and Random Chat apps, and apps in the Social and Dating categories to comply with our Child Safety Standards policy."* Gereksinimler: yayınlanmış CSAE standartları, uygulama içi geri bildirim mekanizması, CSAM ele alma, iletişim noktası.
- **Apple App Review Guidelines 1.2.1(a)** (https://developer.apple.com/news/?id=ey6d8onl): *"creator apps must provide a way for users to identify content that exceeds the app's age rating, and use an age restriction mechanism based on verified or declared age to limit access by underage users."*
- **Apple — Age ratings (17+)** (https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions): 17+ tanımı: *"Frequent or intense sexual content or nudity… Frequent or intense mature or suggestive content."*
- **Apple — Account deletion** (https://developer.apple.com/support/offering-account-deletion-in-your-app): silme uygulama içinde, erişilebilir, zorlaştırılamaz.
- **Apple — Privacy Nutrition Labels** (https://developer.apple.com/app-store/app-privacy-details/): *"You'll need to provide information about your app's privacy practices, including the practices of third-party partners whose code you integrate into your app, in App Store Connect. This information is required to submit new apps and app updates."* Expo notu: `expo-updates` kullanıyorsan *"Yes, we collect data from this app"* + **Crash Data** seçmelisin (https://docs.expo.dev/distribution/app-stores).
- **Play — Data safety** (https://support.google.com/googleplay/android-developer/answer/10787469): *"As part of completing the Data safety form, you are required to indicate if you provide such a mechanism [data deletion requests]."*

### Bizim için sonuç
- Play'de **18+ tek hedef yaş grubu + Restrict Minor Access** kutucuğu (zorunlu); e-posta/yaş doğrulama akışı ve 18 altı içerik kapısı zaten demo'da varsa belgele.
- **Child Safety Standards sertifikasyon paketini** hazırla: topluluk kuralları/CSAE standartları sayfası (yayında, erişilebilir URL), uygulama içi **rapor + engelleme** (olduğunu doğrula), CSAM/ihbar politikası, iletişim noktası (Play Console'da isim + iletişim).
- Apple tarafı: 17+ derecelendirme; UGC (mesajlaşma) moderasyon + rapor/engelleme; yaş sınırlama mekanizması beyanı; privacy nutrition label'da **tüm SDK'ların** (Sentry, analytics, expo-updates) veri topladığını beyan et — tutarsızlık ret sebebi.
- KVKK notu: Türkiye kullanıcıları için gizlilik politikasında veri saklama/silme, KVKK erişim-silme talebi kanalı (e-posta/başvuru formu) ve aydınlatma metni yer almalı.

---

## 8. Test cihazı matrisi: hangi cihaz/işletim sistemi kombinasyonları

### KISA CEVAP
Resmi destek: RN, Android 7.0 (API 24)+ ve iOS 15.1+ destekler; Expo SDK 57 pratikte Android 7+/iOS 16.4+. **Minimumsuz test yapma** — gerçek pazar dağılımı: Android'de en çok kullanılan sürüm 16 (%24-25), 15 (%16-17), 14 (%13), 13 (%13-15), 12 (%10-11); Android 8 ve altı ~%2. iOS'ta cihazların %79'u iOS 26'da. Strateji: (1) **en düşük desteklenen sürüm** (Android 8/API 26 — minimumu sen seç ama RN 0.81+ hedef SDK 36 ve 16KB page size zorunluluğu var), (2) **en yüksek** (Android 16, iOS 26), (3) **pazarın çoğunluğu** (Android 12-15, iOS 24-26), (4) **düşük uç cihaz** (3GB RAM Android — "orada akıyorsa her yerde akar"). Emülatör: geliştirme ve ilk smoke test için yeterli; **biyometri, izin diyalogları, push, kamera, gerçek ağ davranışı, VoiceOver emülasyonu ve düşük RAM davranışı için gerçek cihaz şart**. Play Console'da cihaz/Android sürüm dağılımı (Vitals) gerçek kullanıcı bazını gösterir.

### KANIT
- **Expo SDK 57 upgrade guide** (https://paddyb.com/tutorials/expo-sdk-57-upgrade-guide.html): *"Android: Android 7+, compile SDK 36, target SDK 36. iOS: iOS 16.4+ with Xcode 26.4+."*
- **React Native 0.81 — Android 16 support** (https://reactnative.dev/blog/2025/08/12/react-native-0.81): *"Android apps built with React Native 0.81 will now default to targeting Android 16 (API level 36)… Starting November 1, 2025, all Google Play app submissions must meet the 16 KB page size requirement… React Native is already 16KB page size compliant."*
- **AppBrain — Android OS market share (Tem 2026)** (https://www.appbrain.com/stats/top-android-sdk-versions): *"In July 2026 the most popular Android OS version is 16 (Android 16) with a market share of 24.3%"*; 15: %16.2; 14: %13.7; 13: %13.0; 12: %11.0; 8.x: %1.7.
- **Apple — App Store support** (https://developer.apple.com/support/app-store): *"86 of all devices introduced in the last four years use iOS 26. 79 of all devices use iOS 26."* (7 Haziran 2026 ölçümü)
- **RN Docs — Accessibility** (https://reactnative.dev/docs/accessibility): *"VoiceOver isn't available via the simulator… it's always best to test with a device."*
- **Expo Docs — SecureStore** (https://docs.expo.dev/versions/latest/sdk/securestore): *"This library requires a real device for testing since emulators/simulators do not require biometric authentication when retrieving secrets."*
- **72Technologies**: *"Test on a cheap Android device with 3 GB of RAM. If it survives there, it'll survive most places."*

### Bizim için sonuç
- Minimum Android hedefini bilinçli seç: API 26 (Android 8) → pazarın ~%98'ini kapsar; test matrisi: Android 8, 12, 14, 16 + 3GB RAM düşük uç cihaz; iOS: 16.4 (min), 24-25 (çoğunluk), 26 (en yeni) + eski bir iPhone (örn. X/XR).
- Emülatör/simülatör: günlük geliştirme + hızlı smoke test; **release build'in** gerçek cihazda smoke testi, push, kamera/izinsel akışlar, biyometri, VoiceOver/TalkBack ve düşük RAM testleri gerçek cihazda.
- Play Vitals (ANR/crash) ve EAS/Sentry cihaz dağılımını ilk haftalardan izle, matrisi gerçek kullanıcı bazına göre güncelle.

---

## NumeraMatch üretim geçiş planı (10 adım)

1. **Observability kurulumu (1-2 gün):** Sentry'yi `@sentry/react-native` + Expo config plugin ile kur; DSN'i sensitive env'e al, EAS Build/Update source map otomatik yüklemesini doğrula; root `ErrorBoundary` + `ErrorUtils` global handler + promise rejection takibi; hedef metrik: crash-free session ≥ %99,5.
2. **Hata durumu tasarım sistemi:** Ortak `LoadingSkeleton`, `EmptyState`, `ErrorState (retry)`, `OfflineBanner` bileşenlerini oluştur; demo'daki tüm spinner/beyaz ekran/`console.log` kalıntılarını sök; her ekranın boş/hata/yükleme hali tanımlı olsun.
3. **Güvenlik denetimi:** Secret envanteri (public / EAS secret / secure-store / sunucu) çıkar; `EXPO_PUBLIC_` ve `app.json extra`'da gizli değer kalmadığını doğrula; token'lar `expo-secure-store`'a taşın; ücretli 3. parti API'lerin backend proxy'sini kur.
4. **Performans geçişi:** `inlineRequires: true`; resimler `expo-image` (disk cache + thumbnail'ler); profil kart listesi `FlatList` optimizasyonu (getItemLayout, memo, keyExtractor); cold-start TTI ölçümü (Hermes profiler, orta seviye Android, hedef <1.5 sn); `expo@57.0.9+` sürümüne sabitlen.
5. **Güncelleme hattı:** `runtimeVersion` politikası (appVersion) + `production` ve `production-canary` kanalları; OTA rollout/rollback/error-recovery dokümantasyonu; canary'de Sentry crash-free eşiği ile otomatik duraklatma kuralı.
6. **Mağaza hesabı ve ön koşullar (erken başla):** Apple Developer (ücretli) + App Store Connect app kaydı; Google Play: kişisel hesap için 12 kullanıcı / 14 gün kapalı test sürecini başlat; privacy policy + destek URL'si yayınla (uygulama içinden de erişilebilir).
7. **Compliance paketi (tanışma uygulaması):** Play'de 18+ tek hedef yaş + Restrict Minor Access; yaş doğrulama/age-gating'i sağlamlaştır; Child Safety Standards paketi (CSAE standartları sayfası, uygulama içi rapor/engelleme, iletişim noktası); Apple 17+ derecelendirme + UGC moderasyon/rapor akışı + yaş sınırı beyanı.
8. **Veri hakları:** Uygulama içi **hesap silme** akışı (Apple 5.1.1 v) — fotoğraflar dahil tüm veri silinsin; KVKK erişim/silme talep kanalı ve gizlilik politikasında saklama/silme süreleri; Data safety formu ve Privacy Nutrition Label için SDK veri envanteri (Sentry, analytics, expo-updates crash data).
9. **Test matrisi + beta:** Gerçek cihaz matrisi (Android 8/12/14/16 + 3GB RAM; iOS 16.4/24/26 + eski iPhone); TestFlight + Play kapalı test ile 2-3 tur beta; ana akışlar (kayıt, profil, beğeni/eşleşme, mesajlaşma) + boş/hata/offline/izin-reddi senaryoları; en büyük font + VoiceOver/TalkBack walkthrough.
10. **Yayın ritüeli ve sonrası:** Release build'den (production profile, imzalı) submit; EAS Submit ile önce TestFlight/Play internal, sonra üretim; phased release; ilk 2 hafta: crash'leri Pareto sırasıyla kapat, mağaza yorumlarına yanıt, OTA ile hızlı düzeltme, her 2-3 haftada küçük güncelleme ritmine geç; Expo SDK yılda 2 kez upgrade planı.

---

### Kaynak özeti (tüm URL'ler)
- https://docs.expo.dev/deploy/submit-to-app-stores/ · https://docs.expo.dev/submit/ios/ · https://www.shipnative.dev/blog/expo-eas-app-store-submission-checklist · https://gmi.software/blog/react-native-app-store-launch-checklist
- https://support.google.com/googleplay/android-developer/answer/10787469 · https://developer.android.com/privacy-and-security/declare-data-use · https://support.google.com/googleplay/android-developer/answer/10144311
- https://developer.apple.com/app-store/review/guidelines/ · https://developer.apple.com/support/offering-account-deletion-in-your-app · https://developer.apple.com/app-store/app-privacy-details/ · https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions · https://developer.apple.com/news/?id=ey6d8onl
- https://support.google.com/googleplay/android-developer/answer/16302250 · https://support.google.com/googleplay/android-developer/answer/9867159 · https://support.google.com/googleplay/android-developer/answer/16838200 · https://support.google.com/googleplay/android-developer/answer/14747720
- https://reactnativerelay.com/article/react-native-error-handling-error-boundaries-global-handlers-sentry-crash-reporting-expo · https://docs.expo.dev/router/error-handling/ · https://docs.sentry.io/platforms/react-native/ · https://docs.expo.dev/guides/using-sentry/ · https://www.72technologies.com/blog/react-native-crash-free-rate-99-percent
- https://reactnative.dev/docs/optimizing-flatlist-configuration · https://reactnative.dev/docs/optimizing-javascript-loading · https://reactnativerelay.com/article/react-native-startup-time-optimization-tti-hermes-2026 · https://expo.dev/changelog/sdk-57
- https://docs.expo.dev/guides/environment-variables/ · https://docs.expo.dev/eas/environment-variables/manage · https://docs.expo.dev/versions/latest/sdk/securestore · https://ptkd.com/journal/expo-app-json-security-risks
- https://docs.expo.dev/eas-update/runtime-versions/ · https://docs.expo.dev/eas-update/error-recovery · https://expo.dev/blog/the-production-playbook-for-ota-updates · https://reactnativerelay.com/article/react-native-ota-updates-eas-update-rollouts-rollbacks-cicd
- https://reactnative.dev/docs/accessibility · https://docs.expo.dev/versions/latest/sdk/safe-area-context/ · https://developer.apple.com/help/app-store-connect/manage-app-accessibility/larger-text-evaluation-criteria/ · https://reactnative.live/react-native-offline-first-guide-storage-sync-conflict-handling-and-ux-patterns
- https://www.appbrain.com/stats/top-android-sdk-versions · https://developer.apple.com/support/app-store · https://reactnative.dev/blog/2025/08/12/react-native-0.81 · https://paddyb.com/tutorials/expo-sdk-57-upgrade-guide.html
- https://pockethog.com/blog/posthog-vs-firebase-analytics · https://www.goodspeed.app/guides/app-analytics · https://www.drizz.dev/post/best-mobile-error-tracking-tools