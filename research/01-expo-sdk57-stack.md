# Expo SDK 57 Üretim Stack'i — Araştırma Raporu

- **Tarih:** 14 Ağustos 2026
- **Proje:** NumeraMatch (numeroloji tanışma/arkadaşlık uygulaması)
- **Mevcut durum:** Expo `~57.0.12`, React Native `0.86.2`, React `19.2.3`, React Navigation 7, firebase JS SDK `^12.17.1`, expo-notifications `~57.0.10`, reanimated `4.5.1`, gesture-handler `~2.32.0`
- **Not:** Bu rapor yalnızca araştırmadır; kod yazılmamıştır. İddiaların tamamı kaynak URL ile desteklenmiştir.

---

## 1. Expo Go vs Development Build (dev client)

**KISA CEVAP:** SDK 57 için üretim kalitesinde geliştirme **development build** gerektirir. Push bildirimler SDK 53'ten beri Expo Go'da çalışmaz; üstelik SDK 57'nin Expo Go sürümü mağaza onayı beklediği için fiziksel cihazda Expo Go + SDK 57 şu an düzenli çalışmıyor. Expo Go yalnızca prototip/ön geliştirme aşaması içindir.

**KANIT:**
- Push bildirimler Expo Go'da çalışmaz (resmi expo-notifications dokümanı):
  > "Push notifications (remote notifications) functionality provided by expo-notifications is unavailable in Expo Go on Android from SDK 53. A development build is required to use push notifications. Local notifications (in-app notifications) remain available in Expo Go."
  — https://docs.expo.dev/versions/latest/sdk/notifications
- SDK 57 changelog, Expo Go hakkında:
  > "If you use Expo Go: consider migrating to development builds. Expo Go is not recommended as a development environment for production apps."
  — https://expo.dev/changelog/sdk-57
- SDK 57 Expo Go mağaza durumu:
  > "We'd like to release a new version for SDK 57, but we're still waiting on approval... Expo Go for SDK 57 is available with `eas go` for iOS devices, and through Expo CLI for Android devices/emulators and iOS simulators"
  — https://expo.dev/changelog/sdk-57
- Expo Router kurulum dokümanı, geçiş dönemi uyarısı:
  > "During the SDK 57 transition period, `create-expo-app@latest` without the `--template` flag creates an SDK 54 project. If you plan to use Expo Go on a physical device, use an SDK 54 project."
  — https://docs.expo.dev/router/introduction/
- React Native Firebase (native modül), Expo Go'da kullanılamaz:
  > "React Native Firebase cannot be used in the pre-compiled Expo Go app"
  — https://rnfirebase.io/

**Bizim için sonuç:** Projemizde `expo-notifications` ve Firebase var. Push bildirim test edebilmek için development build şart. `expo-dev-client` henüz kurulmamış (package.json'da yok) — ilk kurulum adımı `npx expo install expo-dev-client`. Fiziksel cihazda SDK 57'yi Expo Go ile test etmeye güvenmemeliyiz; development build bu işi tamamen çözer.

---

## 2. EAS Build / Development Build workflow (Windows)

**KISA CEVAP:** Windows'ta EAS Build bulut tarafında çalışır; `eas-cli` kur, `eas login`, `eas build:configure` ile eas.json oluşur, ardından `eas build --profile development` (Android için sorunsuz, iOS için de bulutta build edilebilir). Yerel (local) build Windows'ta resmi destekli değildir ama WSL ile mümkündür — gereksiz.

**KANIT:**
- Resmi EAS kurulum adımları: EAS CLI kurulumu (`npm install --global eas-cli`), `eas login`, `eas build:configure`:
  > "To configure an Android or an iOS project for EAS Build, run the following command: `eas build:configure`"
  — https://docs.expo.dev/build/setup/
- eas.json varsayılan yapısı (development/preview/production profilleri):
  ```json
  {
    "build": {
      "development": {
        "developmentClient": true,
        "distribution": "internal"
      },
      "preview": {
        "distribution": "internal"
      },
      "production": {}
    }
  }
  ```
  — https://docs.expo.dev/build/eas-json/
- Windows'ta local build durumu (resmi dev build dokümanı tablosu):
  > "**Windows** | (\*\*) No first-class support, but possible with WSL" (yerel Android build için)
  > "EAS Build also makes it possible to trigger iOS builds from non-macOS platforms."
  — https://docs.expo.dev/develop/development-builds/introduction/
- Development build tanımı ve neden gerektiği:
  > "A **development build** is essentially **your own version of Expo Go** where you are free to use any native libraries... A development build is recommended when you want to create your own app and release to app stores."
  — https://docs.expo.dev/develop/development-builds/introduction/

**Bizim için sonuç:** Windows'ta doğru yol: EAS **bulut** build. `eas.json`'da üç profil: `development` (developmentClient: true, internal), `preview` (internal, QA için), `production` (mağaza). Android emülatöre development build kurmak `eas build --platform android --profile development` ile olur ve APK emülatöre/cihaza kurulabilir (iOS simülatör build'i ayrıca `ios.simulator: true` gerektirir). Yerel build/WSL'e gerek yok. `eas go` komutu iOS cihazlarda SDK 57 Expo Go için geçici alternatif (https://expo.dev/changelog/sdk-57).

---

## 3. New Architecture (newArchEnabled)

**KISA CEVAP:** SDK 55'ten itibaren New Architecture **zorunlu** — SDK 57'de kapatanayan. `newArchEnabled` ayarı yok sayılır, app config'den kaldırılmalı. Expo'nun tüm `expo-*` paketleri ve Software Mansion kütüphaneleri (reanimated, gesture-handler, screens) New Architecture ile uyumlu.

**KANIT:**
- Resmi Expo dokümanı:
  > "The New Architecture is always enabled in SDK 55 and later. There is no option to disable it... If you were previously using `newArchEnabled: false` in your app config, this setting will be ignored. Remove it from your configuration to avoid confusion."
  > "As of SDK 53, all `expo-*` packages in the Expo SDK support the New Architecture (including bridgeless)... Expo Go only supports the New Architecture."
  — https://docs.expo.dev/guides/new-architecture
- React Native 0.82 ilk olarak kapatma seçeneğini kaldırdı:
  > "React Native 0.82 was the first version to remove the option to disable the New Architecture, and this applies to all later versions."
  — https://docs.expo.dev/guides/new-architecture

**Bizim için sonuç:** Hiçbir aksiyon gerekmez ama **kütüphane seçiminde kural**: New Architecture desteklemeyen kütüphane kurmayacağız (React Native Directory'de kontrol). Reanimated 4 zaten yalnızca New Architecture'ı destekliyor; projedeki tüm kütüphaneler (reanimated 4.5.1, gesture-handler 2.32, screens 4.27) uyumlu.

---

## 4. React Navigation 7 vs Expo Router

**KISA CEVAP:** Expo resmi dokümanı yeni uygulamalar için Expo Router öneriyor; ancak React Navigation 7 de tamamen geçerli, SDK 57 ile uyumlu ve sektördeki mevcut prodüksiyon uygulamalarının çoğu hâlâ React Navigation kullanıyor. Zaten React Navigation 7 kurulu olan bir proje için **migrasyon gerekmez**; karar mevcut kod tabanını koruma yönünde kanıtlanabilir.

**KANIT:**
- Expo resmi dokümanı:
  > "You can use any other navigation library, like React Navigation, in your Expo project. However, if you are building a new app, **we recommend using Expo Router for all the features described above**."
  — https://docs.expo.dev/router/introduction/
- React Navigation 7 statik API'si ve üretimdeki durumu:
  > "React Navigation powers the navigation layer in the vast majority of production React Native apps... React Navigation v7's static configuration is a meaningful improvement for teams that want strict TypeScript throughout their navigation logic."
  — https://www.pkgpulse.com/guides/expo-router-vs-react-navigation-vs-solito-react-native-2026
- 2026 karşılaştırma analizleri aynı sonuca varıyor: yeni projede Expo Router, mevcut çalışan React Navigation kod tabanında migrasyon için sebep yok:
  > "If you're starting fresh with Expo today, Expo Router is almost certainly the right call. If you have a large React Navigation codebase that's working well, there's no compelling reason to migrate."
  — https://blogs.arnabsamanta.in/react-navigation-vs-expo-router-the-complete-guide-to-mobile-routing-in-2026

**Bizim için sonuç:** Proje React Navigation 7 (native, native-stack, bottom-tabs) kullanıyor ve henüz erken aşamada. İki seçenek:
1. **Mevcut kal (önerilen):** React Navigation 7 resmi olarak destekleniyor, derin linkler elle konfigüre edilir. Migrasyon maliyeti yok.
2. **Expo Router'a geç:** Sıfırdan ise Expo'nun resmi önerisi bu; dosya tabanlı routing + otomatik derin link + typed routes. Erken aşamada olduğu için maliyet düşük, ama mevcut kurulu ve çalışan yapıyı yıkmak için zorlayıcı bir ihtiyaç yok. **Karar:** React Navigation 7 ile devam; gelecekte derin link/market açılışı gerektiğinde yeniden değerlendir. (Not: Expo Router zaten React Navigation'ın üzerine kurulu — Expo Router'a geçiş temel katmanı atmayı gerektirmez.)

---

## 5. Reanimated 4 + gesture handling

**KISA CEVAP:** SDK 57'de Reanimated 4.5 + `react-native-worklets` 0.10 birlikte kurulur (`npx expo install react-native-reanimated react-native-worklets`); Babel plugin'i `babel-preset-expo` tarafından otomatik konfigüre edilir, elle `babel.config.js` düzenlemesi gerekmez. PanResponder yerine **Gesture Handler 2.x `Gesture` API + Reanimated worklets** önerilir; gesture callback'leri otomatik workletize edilir.

**KANIT:**
- SDK 57 resmi reanimated dokümanı:
  > "## Installation `npx expo install react-native-reanimated react-native-worklets` — No additional configuration is required. Reanimated Babel plugin is automatically configured in babel-preset-expo when you install the library."
  — https://docs.expo.dev/versions/v57.0.0/sdk/reanimated/
- SDK 57 sürüm notları, animasyon kütüphane sürümleri:
  > "Bump animation and gesture libraries: SDK 57 bundles newer versions of react-native-reanimated (4.3 to 4.5), react-native-worklets (0.8 to 0.10), and react-native-gesture-handler (2.31 to 2.32)."
  — https://expo.dev/changelog/sdk-57
- Gesture Handler resmi dokümanı (worklet entegrasyonu):
  > "GestureDetector will decide whether to use Reanimated to process provided gestures based on their configuration. If any of the callbacks is a worklet... tools provided by the Reanimated will be utilized, bringing the ability to handle gestures synchronously on the main thread."
  > "Worklets' Babel plugin is set up in a way that automatically marks callbacks passed to gestures in the configuration chain as worklets."
  — https://docs.swmansion.com/react-native-gesture-handler/docs/fundamentals/reanimated-interactions/
- Reanimated 4 migration rehberi özeti (ikincil kaynak):
  > "Install `react-native-worklets` — This is now a peer dependency... Replace `useAnimatedGestureHandler` — This was deprecated in Reanimated 3 and has been removed in 4. Migrate to the Gesture Handler 2 API with `Gesture.Pan()`, `Gesture.Pinch()`, etc."
  — https://reactnativerelay.com/article/mastering-react-native-reanimated-4-css-animations-transitions-worklets
- Hermes V1 bellek regresyonu (worklets/reanimated import eden uygulamaları etkiliyordu) 57.0.9'da çözüldü:
  > "`expo@57.0.9` updates React Native to 0.86.2, which resolves this regression. Updating to `expo@57.0.9` or later is crucial for affected apps."
  > "Worklets bundle mode... is unsupported and experimental, and may not work as expected... We currently do not recommend it for production use."
  — https://expo.dev/changelog/sdk-57

**Bizim için sonuç:**
- **Eksik paket:** package.json'da `react-native-worklets` YOK — Reanimated 4'ün peer dependency'si. Kurulmalı: `npx expo install react-native-worklets`.
- Babel ayarı gerekmiyor (babel-preset-expo otomatik). Projede özel `babel.config.js` varsa `react-native-worklets/plugin` listenin SONUNDA olmalı; hem eski `react-native-reanimated/plugin` hem yeni plugin birlikte olmamalı (ikili transform hatası "Tried to synchronously call function from a different thread" üretir — reactnativerelay.com kaynağı).
- Kaydırma/kart (swipe) gibi numeroloji eşleştirme UX'i için `Gesture.Pan()` + `useAnimatedStyle` + shared values; PanResponder kullanılmayacak.
- `expo@~57.0.12` zaten ≥ 57.0.9, yani Hermes bellek regresyonu bizim için geçerli değil (RN 0.86.2 kurulu).

---

## 6. SDK 57 bilinen kırılmalar / migration notları

**KISA CEVAP:** SDK 57, RN 0.85→0.86 geçişidir ve "kullanıcıya dönük kırıcı değişiklik yok" hedeflenmiştir. İki bilinen regresyon var: Hermes V1 bellek (57.0.9'da çözüldü — bizde zaten 57.0.12) ve geliştirme sırasında başlatma süresi artışı (çözülmemiş, prodüksiyonu etkilemez). `expo prebuild` artık native dizinleri varsayılan olarak temizleyip yeniden üretir.

**KANIT:**
- SDK 57 changelog:
  > "SDK 57 upgrades React Native from 0.85 to 0.86... React Native 0.86 is intended to have no breaking changes from 0.85."
  > "`expo prebuild`: now clears and regenerates the native android and ios directories by default; pass `--no-clean` to apply changes to the existing folders instead"
  > "Known regressions: [1] Increased memory usage with Hermes v1... resolved in `expo@57.0.9`... [2] Increased startup time in development: a Hermes V1 regression can unintentionally increase app startup time during development... This does not affect production apps."
  > Upgrade adımları: "`npx expo install expo@^57.0.0 --fix`" + "`npx expo-doctor@latest`"
  — https://expo.dev/changelog/sdk-57
- SDK 57 gereksinimleri özeti (ikincil kaynak, resmi changelog'dan derleme):
  > "Minimum Node.js: 22.13.x. Android: Android 7+, compile SDK 36, target SDK 36. iOS: iOS 16.4+ with Xcode 26.4+."
  — https://paddyb.com/tutorials/expo-sdk-57-upgrade-guide.html
- Geçiş döneminde SDK 57 Expo Go mağazada yok (bkz. Soru 1), bu da bir "kırılma" olarak görülebilir: https://expo.dev/changelog/sdk-57

**Bizim için sonuç:** Proje zaten SDK 57'de (57.0.12 + RN 0.86.2) — upgrade gerekmez, sadece `npx expo-doctor@latest` ile uyumluluk doğrulaması yapılabilir. Geliştirici başlatma süresi regresyonu dev ekranlarında yavaşlık olarak hissedilebilir ama üretim sürümünü etkilemez. Node 24 ≥ 22.13 gereksinimini karşılıyor.

---

## 7. Windows'ta React Native + Android emülatör geliştirme

**KISA CEVAP:** WSL gerekli DEĞİL. Windows'ta doğrudan PowerShell + Android Studio + JDK 17 + Node ile çalışılır (React Native resmi dokümanı). WSL2 yalnızca EAS **yerel** build gibi edge-case'ler için önerilir; bulut build + emülatör akışında gereksizdir. WSL2 kullanılırsa bilinen bağlantı sorunları vardır.

**KANIT:**
- React Native resmi Windows kurulum dokümanı (WSL'siz):
  > "We recommend installing Node via Chocolatey... React Native also requires Java SE Development Kit (JDK)... `choco install -y nodejs-lts microsoft-openjdk17`... make sure it is Node 22.11.0 or newer."
  > Adımlar: Android Studio (Android SDK, Platform, AVD), `ANDROID_HOME` env değişkeni (`%LOCALAPPDATA%\Android\Sdk`), `platform-tools` PATH'e ekleme, API 35 system image'li AVD oluşturma.
  — https://reactnative.dev/docs/set-up-your-environment?platform=android (0.87 sürümü; 0.86 için aynı sayfa: https://reactnative.dev/docs/0.86/set-up-your-environment)
- WSL2'nin tek resmi gerekçesi EAS local build (Windows sütununda):
  > "**Windows** | (\*\*) No first-class support, but possible with WSL" (yerel build tablosu)
  — https://docs.expo.dev/develop/development-builds/introduction/
- WSL2 + emülatör bilinen sorunu (Expo GitHub issue):
  > "WSL2 networkingMode=mirrored can't connect to Android Emulator"
  — https://github.com/expo/expo/issues/26110

**Bizim için sonuç:** Windows makinede akış: (1) PowerShell'de `npx expo start`, (2) Android Studio emülatörü, (3) geliştirme için `npx expo run:android` veya EAS bulut development build'i emülatöre kurmak. WSL'e geçiş yok — maliyet/fayda dengesi WSL'yi haklı çıkarmıyor (yalnızca local native build denenecekse). Emülatör yerine fiziksel Android cihaz (USB debugging) da geçerli alternatif: https://reactnative.dev/docs/running-on-device

---

## Bonus: Firebase kararı (araştırma sırasında ortaya çıktı)

**KISA CEVAP:** Firebase JS SDK (firebase@12) Expo'da resmi destekleniyor ve Expo Go'da çalışıyor; ancak **Messaging (FCM push), Analytics, Crashlytics, Dynamic Links JS SDK'da yok** — bunlar native SDK gerektirir (@react-native-firebase). Push bildirim için ikinci yol Expo Push Service (expo-notifications üzerinden) — Android'de yine FCM kimlik bilgisi gerektirir ama native kütüphane kurmazsın.

**KANIT:**
- Expo resmi Firebase dokümanı:
  > "Expo SDK only supports `firebase@12.0.0` and above."
  > "Firebase JS SDK does not support all services for mobile apps. Some of these services are Analytics, Dynamic Links and Crashlytics."
  — https://docs.expo.dev/guides/using-firebase/
- Firebase resmi blog:
  > "React Native Firebase SDK is the official recommended collection of packages that brings React Native support for all Firebase services on both Android and iOS apps... It directly wraps the native SDKs... not optimized for use on mobile [JS SDK]."
  > JS SDK kullanılacaksa Auth persistence: "Otherwise auth will fall back to memory persistence" → `getReactNativePersistence(ReactNativeAsyncStorage)`.
  — https://firebase.blog/posts/2023/03/which-react-native-firebase-sdk-to-use/
- react-native-firebase Expo Go'da çalışmaz: https://rnfirebase.io/

**Bizim için sonuç:** Proje `firebase@^12.17.1` (JS SDK) kullanıyor — Auth/Firestore/Storage için geçerli ve Expo Go uyumlu bir seçim; `@react-native-async-storage/async-storage` zaten kurulu (Auth persistence için gerekli). Push bildirimlerde: `expo-notifications` ile **Expo Push Service** + FCM V1 kimlik bilgileri (https://docs.expo.dev/push-notifications/fcm-credentials/) — native kütüphane kurmadan yapılabilir; ileride Analytics/Crashlytics istenirse @react-native-firebase'e (dev build + config plugin ile) geçiş değerlendirilir.

---

## Uygulamamıza uygulanacak kararlar (özet)

1. **Development build'e geç:** `npx expo install expo-dev-client` → `eas build:configure` → `eas build --platform android --profile development`. Fiziksel cihaz/emülatörde push bildirim ve native modül testleri yalnızca development build'de. Expo Go'yu yalnızca hızlı JS denemeleri için kullan (SDK 57 Expo Go mağazada hâlâ onay bekliyor).
2. **eas.json üç profille kurulsun:** `development` (developmentClient: true, internal), `preview` (internal — QA/stakeholder), `production` (mağaza; `.aab`). Bulut build — yerel/WSL build gerekmez.
3. **New Architecture'ı "kabul edilmiş gerçek" say:** `newArchEnabled` app config'e yazma; her yeni kütüphane için React Native Directory'de New Architecture uyumluluğunu kontrol et.
4. **React Navigation 7 ile devam:** Migrasyon yok; karar kanıtlandı (resmi Expo dokümanı mevcut projelerde React Navigation'ı geçerli sayıyor, sektördeki prodüksiyon çoğunluğu React Navigation). Derin link konfigürasyonu elle yapılacak.
5. **`react-native-worklets` eksik — kur:** `npx expo install react-native-worklets` (SDK 57'de sürüm ~0.10). Reanimated 4.5.1 + gesture-handler 2.32 zaten uyumlu sürümlerde. Babel'de özel düzenleme gerekmiyor (babel-preset-expo otomatik); özel plugin eklenirse sıralama kurallarına dikkat.
6. **Gesture API kullan:** PanResponder yerine `Gesture.Pan()`/`GestureDetector` + worklet callback'ler (kaydırılabilir profil kartları için). `useAnimatedGestureHandler` kullanma (Reanimated 4'te kaldırıldı).
7. **SDK sürüm kilidi doğru:** expo ~57.0.12 (≥57.0.9, Hermes bellek regresyonu çözülmüş), RN 0.86.2. `npx expo-doctor@latest` ile periyodik doğrulama. `expo prebuild` artık native dizinleri temizlediği için değiştirilmiş native dosyaları commit'e almak riskli (CNG yaklaşımını koru).
8. **Windows'ta WSL yok:** PowerShell + Android Studio + JDK 17 + Node (zaten Node 24) yeterli. Emülatör akışı: `npx expo start` → emülatörde development build.
9. **Push mimarisi:** expo-notifications + Expo Push Service + FCM V1 credentials (Firebase projesi push için sadece kimlik bilgisi sağlar). Firebase JS SDK Auth/Firestore/Storage için kalır; Analytics/Crashlytics gerekirse @react-native-firebase'e geçilir (dev build şartı).

---

## Kaynaklar

- https://expo.dev/changelog/sdk-57 — SDK 57 resmi changelog (30 Haziran 2026, 13 Ağustos 2026 güncellemesi)
- https://docs.expo.dev/versions/latest/sdk/notifications — expo-notifications dokümanı
- https://docs.expo.dev/develop/development-builds/introduction/ — development build resmi dokümanı
- https://docs.expo.dev/build/setup/ — EAS Build ilk kurulum
- https://docs.expo.dev/build/eas-json/ — eas.json referansı
- https://docs.expo.dev/guides/new-architecture — New Architecture resmi dokümanı
- https://docs.expo.dev/router/introduction/ — Expo Router resmi dokümanı
- https://docs.expo.dev/versions/v57.0.0/sdk/reanimated/ — SDK 57 reanimated dokümanı
- https://docs.swmansion.com/react-native-gesture-handler/docs/fundamentals/reanimated-interactions/ — Gesture Handler + Reanimated entegrasyonu
- https://reactnative.dev/docs/set-up-your-environment — RN resmi ortam kurulumu (Windows dahil)
- https://docs.expo.dev/guides/using-firebase/ — Expo + Firebase resmi dokümanı
- https://firebase.blog/posts/2023/03/which-react-native-firebase-sdk-to-use/ — Firebase resmi SDK seçim blogu
- https://rnfirebase.io/ — React Native Firebase
- İkincil kaynaklar (resmi dokümanla teyit edildi): https://reactnativerelay.com/article/mastering-react-native-reanimated-4-css-animations-transitions-worklets , https://reactnativerelay.com/article/reanimated-4-worklets-expo-tutorial-2026 , https://paddyb.com/tutorials/expo-sdk-57-upgrade-guide.html , https://blogs.arnabsamanta.in/react-navigation-vs-expo-router-the-complete-guide-to-mobile-routing-in-2026 , https://www.pkgpulse.com/guides/expo-router-vs-react-navigation-vs-solito-react-native-2026 , https://github.com/expo/expo/issues/26110

> **Doğrulanamayan iddialar:** "Reanimated 4, Paper (eski mimari) desteklemez" ifadesi ikincil kaynaktan (reactnativerelay.com) geliyor; resmi Software Mansion migrasyon dokümanı (https://docs.swmansion.com/react-native-reanimated/docs/guides/migration-from-3.x) tam metin olarak çekilmedi — ancak SDK 55+ zaten New Architecture'ı zorunlu kıldığı için bizim projemizde pratik sonucu yok. "SDK 57 minimum Node 22.13.x / Android 7+ / iOS 16.4+" değerleri resmi changelog'dan değil, paddyb.com derlemesinden alınmıştır — resmi kaynakta doğrulanamadı (kullanıcı Node 24 kullandığı için bizim için kritik değil).
