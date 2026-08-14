# 02 — Expo + Firebase Üretim Entegrasyonu Araştırması

> Tarih: Ağustos 2026 · Stack: Expo SDK 57 (RN 0.86.2, React 19.2.3), firebase JS SDK `^12.17.1`, `@react-native-async-storage/async-storage` 2.2.0, `expo-notifications ~57.0.10`
> Kapsam: NumeraMatch (ticari tanışma uygulaması) — Firebase Auth (email/password), Cloud Firestore, Cloud Functions v2, FCM push.
> Yöntem: Web araştırması (resmi dokümanlar + GitHub + SO) + projenin kurulu `node_modules`'ında doğrudan doğrulama.

---

## 1. İki yaklaşım: firebase JS SDK vs @react-native-firebase

### KISA CEVAP
2026'da **ikisi de resmi olarak destekleniyor**; seçim kullanılacak servislere bağlı. Resmi Expo kılavuzu ikisini de anlatır ve şöyle ayrıştırır:

- **JS SDK** (`firebase` npm paketi): Auth, Firestore, RTDB, Storage için — **Expo Go'da çalışır**, kurulumu hızlı, web + mobil tek kod tabanı.
- **@react-native-firebase (RNFB)**: native SDK'ları sarar — **Expo Go'da çalışmaz**, dev build/EAS Build + config plugin ister. Avantajı: Crashlytics, Analytics, App Check (cihaz seviyesi attestation), Messaging (arka plan teslimatı, app'i ölüyken uyandırma), Storage arka plan indirme.

Firebase'in kendi blogu (2023) RNFB'yi "en iyi seçenek" der; ancak RNFB'nin kendi baş geliştiricisi Mike Hardy (Ocak 2026) native'e özgü servislere ihtiyaç yoksa **JS SDK'yı öneriyor** ve RNFB + Expo kombinasyonunun bakım maliyetini açıkça itiraf ediyor.

### KANIT

**Expo resmi kılavuzu** — https://docs.expo.dev/guides/using-firebase/ (2026-07-17 güncelli):
> "You can consider using the Firebase JS SDK when you: Want to use Firebase services such as Authentication, Firestore, Realtime Database, and Storage in your app and want to develop your app with **Expo Go**. Want a quick start with Firebase services. Want to create a universal app for Android, iOS, and the web."
> Caveat: "Firebase JS SDK does not support all services for mobile apps. Some of these services are Analytics, Dynamic Links and Crashlytics."
> RNFB için: "React Native Firebase requires custom native code and cannot be used with Expo Go." + kurulum: `expo-dev-client` gerekir, `npx expo install @react-native-firebase/app`.

**Firebase resmi blog** — https://firebase.blog/posts/2023/03/which-react-native-firebase-sdk-to-use/:
> "React Native Firebase SDK is the best option for using Firebase in a React Native app. It's optimized for use with React Native and will provide the best performance and experience in your app. On the other hand, the Firebase JavaScript SDK is optimized for use on the web, and while it may lack select mobile features..."
> JS SDK ne zaman: "If you are using Expo Go" / "If your app targets Android, iOS, and the Web with one React Native codebase".

**RNFB FAQ (resmi)** — https://rnfirebase.io/faqs-and-tips:
> "the main benefits come with the access to native code… Some of the modules that are both in the web SDK and native SDK have a great deal more functionality when they can harness native APIs, like messaging (with background delivery that can start your app if not running), like App Check where you can tie the attestation to device-level providers, Storage where you can do background downloads…"

**GitHub discussion #8845 (Ocak 2026, RNFB maintainer mikehardy yanıtı)** — https://github.com/invertase/react-native-firebase/discussions/8845:
> "If you don't need the native-specific functionality (crashlytics, perf, messaging, etc) then the JS libs will of course be easier and I'd recommend them. Most people do need some of the native functionality in a full-featured app though"
> Ayrıca: "Unfortunately, with all the extra native layers… there is just some irreducible complexity."

**JS SDK'nın RN'de bilinen sorunları (resmi kaynaklar):**
- Auth persistence: memory persistence'a düşer, uyarı basar; AsyncStorage manuel verilmezse oturum kalıcı olmaz (https://firebase.google.com/support/release-notes/js — v10.3.0 notu; ayrıca https://github.com/firebase/firebase-js-sdk/issues/8798).
- Bundling: "Expo SDK only supports `firebase@12.0.0` and above. Versions before this version cause ES module resolution errors." (https://docs.expo.dev/guides/using-firebase/)
- Storage upload'ları için `base-64` polyfill gerekir: "For React Native and Expo if you are uploading a base-64 encoded string… import { decode } from 'base-64'; if (typeof atob === 'undefined') { global.atob = decode; }" (https://firebase.google.com/docs/web/environments-js-sdk)
- App Check, Analytics, Performance, Messaging, Remote Config mobilde JS SDK ile tam desteklenmez: "If you need Firebase functionality not fully supported by the Firebase JavaScript SDK in non-web environments including App Check, Analytics, Performance, Messaging, and Remote Config" (https://firebase.blog/posts/2023/03/which-react-native-firebase-sdk-to-use/)

**2026 sektör görüşü** — https://www.shipnative.dev/blog/supabase-vs-firebase-react-native-2026:
> "Auth-only setups can limp along on the JS SDK, but most production apps end up on React Native Firebase and eat the native-build workflow."

### Bizim için sonuç
NumeraMatch şu an Expo Go'dan ziyade dev build'e doğru gidiyor olsa da, kullanılan servisler (Auth email/password, Firestore, Functions, push) **RNFB'nin native avantajlarını gerektirmiyor**: push `expo-notifications` ile (Expo push service üstünde FCM) karşılanıyor, Crashlytics/Analytics şu an planda değil. Kilit soru App Check ve Crashlytics'in yol haritasında olup olmadığı (bkz. "Firebase'e geçiş planı" bölümü).

---

## 2. firebase/auth React Native persistence: `getReactNativePersistence` + AsyncStorage

### KISA CEVAP
**Evet, firebase v12'de hâlâ destekleniyor.** Doğru import yolu `firebase/auth`'tan:

```ts
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
const auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
```

v10.0.0'dan beri ayrı `firebase/auth/react-native` entry point **yok** — RN bundle otomatik çözülür. v12.12.0 (Nisan 2026) ile async-storage v2 ve v3 desteği eklendi; **v3'te artık `createAsyncStorage('app')`** çağrısı gerekir. Bilinen "Module 'firebase/auth' has no exported member 'getReactNativePersistence'" hatası **tip çözümlemesi sorunudur, runtime sorunu değildir** — projemizde bu zaten çalışıyor.

### KANIT

**Resmi sürüm notları** — https://firebase.google.com/support/release-notes/js:
> v10.0.0: "Removed explicit `firebase/auth/react-native` entry point. The React Native bundle should be automatically picked up by React Native build tools which recognize the `react-native` fields in `package.json`"
> v10.3.0: "10.3.0 will break React Native users who have converted to using `getAuth()` to initialize Authentication. React Native users who want persistent auth state must now explicitly import `@react-native-async-storage/async-storage` and provide it to `initializeAuth()` as an option":
> ```js
> import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
> import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
> const auth = initializeAuth(app, { persistence: getReactNativePersistence(ReactNativeAsyncStorage) });
> ```
> v12.12.0: "Updated the peer dependency range for @react-native-async-storage/async-storage to support both v2 and v3."

**Firebase resmi blog (aynı kurulum)** — https://firebase.blog/posts/2023/03/which-react-native-firebase-sdk-to-use/:
> "Otherwise auth will fall back to memory persistence, which means auth state won't persist when you close and reopen the app. The auth SDK will warn you about memory persistence…"

**AsyncStorage v3 kullanımı (firebase 12.17.1'in kendi tip dosyasından, doğrudan node_modules doğrulaması)** — `node_modules/@firebase/auth/dist/rn/index.js`:
> "For @react-native-async-storage/async-storage v3: `import { createAsyncStorage } from '@react-native-async-storage/async-storage'; const appStorage = createAsyncStorage('app');` For v2: `import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';`"

**Yerinde doğrulama (proje, firebase 12.17.1):**
- `@firebase/auth` package.json exports → `"react-native": { types: "./dist/rn/index.rn.d.ts", default: "./dist/rn/index.js" }` → `getReactNativePersistence` export ediliyor.
- Üst paket `firebase`'in `./auth` exports'unda **react-native koşulu yok** → TS bazen browser tiplerine bakar ve hata verir; runtime'da `firebase/auth` → browser esm → `export * from '@firebase/auth'` → Metro `@firebase/auth`'ı RN koşuluyla çözer → çalışır.
- Projede `src/services/firebase.ts:2-3` zaten bunu `// @ts-ignore` ile `@firebase/auth`'tan import ediyor — çalışan doğru desen.

**Konuyla ilgili açık TS hatası tartışmaları:**
- https://stackoverflow.com/questions/79652019/cannot-find-getreactnativepersistence-when-using-firebase-auth-with-asyncstorage (v12'de tip hatası + `// @ts-ignore` ile çalıştığının teyidi; Dec 2025 yanıtı: "Strangely, the persistent logic appears to work")
- https://github.com/firebase/firebase-js-sdk/issues/8020 (AsyncStorage verilmezse memory persistence uyarısı)
- https://ishwar-rimal.medium.com/... (aynı hatanın "false-positive" olduğu: "the editor's TypeScript definitions are missing a mobile-specific function, even though the function exists in the React Native bundle")

### Bizim için sonuç
Mevcut kurulum doğru ve güncel. Tek iyileştirme: `@ts-ignore` yerine tsconfig'e path eklemek veya `initializeAuth` dışında `getAuth()` çağrılarının doğru sırayla yapıldığından emin olmak (v10.3.0 sonrası `getAuth()` kalıcılığı otomatik sağlamaz). AsyncStorage 2.2.0 (v2) kullanıldığı için default import geçerli. **Not:** async-storage v3'e geçilirse `createAsyncStorage('app')` gerekecek.

---

## 3. Firebase Auth + Firestore güvenlik kuralları (tanışma uygulaması deseni)

### KISA CEVAP
Temel desen: (1) her doküman kimin sahibi olduğuyla kilitlenir (`request.auth.uid` eşleşmesi), (2) "rules are not filters" kuralı gereği **query'ler de kurallarla kısıtlanmalıdır** (aday listesi gibi koleksiyon okumaları için kuralların izin verdiği koşullu sorgu yapısı), (3) yazma işlemlerinde alan tip doğrulaması (`is string`, `hasOnly`, boyut limitleri), (4) match gibi çapraz-doküman mantığı için `get()`/`exists()` kullanımı (her `get()` bir okuma maliyeti + gecikme — dikkatli kullan).

Tanışma uygulaması için somut desen:
- `users/{uid}`: okuma → herkese (kayıtlı kullanıcılara) sadece **public alanlar** (public_fields map'inden okuma), yazma → yalnızca kendi dokümanı + alan whitelist.
- `likes/{likeId}`: create → `request.resource.data.from == request.auth.uid`; diğer yazımlar red.
- `matches/{matchId}`: create → iki yönlü like'ın `exists()` ile kanıtı (veya daha sağlamı: match'ler sadece Cloud Function/transaction ile yazılır).
- Koleksiyon listeleme (aday keşfi): sorgu koşuluna zorlanmış kural (`allow list: if ... && query.where("visible", "==", true)` gibi).

### KANIT

**Resmi kurallar dokümanı** — https://firebase.google.com/docs/firestore/security/rules-conditions:
> "Another common pattern is to make sure users can only read and write their own data… `allow read, update, delete: if request.auth != null && request.auth.uid == userId;`"
> "**Rules are not filters**… Cloud Firestore security rules evaluate each query against its potential result and fails the request if it could return a document that the client does not have permission to read."

**2026 güncel kurallar rehberi** — https://oneuptime.com/blog/post/2026-02-17-how-to-write-firestore-security-rules-for-user-based-access-control/view:
> "Users can only read and write their own profile" + yazma doğrulaması: "validate field types, required fields, and value ranges" + uyarı: "**Leaving rules wide open during development.** It is tempting to set `allow read, write: if true;`… Start with restrictive rules from day one." + "Over-using get() calls. Each `get()` in your rules adds latency and counts as a read."

**Gerçek dünya örnekleri (alan tip doğrulama, exists() koşulları)** — https://www.sentinelstand.com/article/firestore-security-rules-examples:
> "Check if another document exists — Only allow a document to be created if another document exists (in this case, a document in the `users` collection with an ID equal to the authenticated user's)."

**Tanışma uygulamasına özel kurallar tartışması** — https://stackoverflow.com/questions/54097772/simple-dating-app-security-rules-specified-to-a-path:
> "The write process in the female's (generally /Matches/{documents}) shall only be allowed when the male ID exists in her /Likes/{documents}." — yani match create'i iki yönlü like'ın varlığına bağlamak.

**Veri doğrulama ve get() maliyeti uyarısı** — https://www.sentinelstand.com/article/firestore-security-rules-examples + Firebase blog (Map.diff ile sadece belirli alan değişikliklerine izin):
> "Map.diff() can solve some verbose patterns like checking which fields changed before and after a request… `allow update: if request.resource.data.diff(resource.data).changedKeys().hasOnly(['maxLevel']);`" (https://firebase.blog/posts/2020/06/new-firestore-security-rules-features)

### Bizim için sonuç
`src/services/firebase.ts`'deki mevcut model (users/{uid}, likes/{from}_{to}, matches/{id}, chats/{id}/messages) kurallarla şöyle eşleşmeli:
- `users`: `allow read: if request.auth != null` (public alanlar için ayrı map deseni düşünülebilir; özel alanlar `email`, `birth` vb. — **client'lara email/birth döndürmek istemiyorsak ya alan bazlı `get` kısıtlaması ya da public_profile ayrışması** şart, çünkü kurallar alan bazlı kısıtlama yapamaz, doküman bazlıdır).
- `likes`: `allow create: if request.resource.data.from == request.auth.uid && request.resource.data.to != request.auth.uid;` — delete yok/yalnızca kendi gönderdiği.
- `matches`: create yalnızca karşılıklı like varsa (`get()` ile) veya daha iyisi: match yazımını transaction'lı bir Cloud Function'a almak (çünkü `sendLike` şu an iki dokümanı ardışık okuyup yazıyor — atomik değil, yarış koşulu riski var).
- `chats/{id}/messages`: yalnızca match dokümanında `users` içinde olan kullanıcılar okuyup yazabilir (`get(/databases/$(database)/documents/matches/$(chatId)).data.users.hasAny([request.auth.uid])`).

---

## 4. Cloud Functions v2: Expo'dan callable çağrısı

### KISA CEVAP
Callable (`onCall`) kullanın — **auth token'ı client SDK otomatik ekler**, elle token taşımak gerekmez. Client tarafı (JS SDK): `getFunctions(app)` + `httpsCallable(functions, "fnName")`. v2 imzası:

```ts
// firebase-functions v2 (functions/ dizini)
import { onCall } from "firebase-functions/v2/https";
export const likeUser = onCall(async (request) => {
  const uid = request.auth?.uid;          // doğrulanmış kullanıcı
  const { targetUid } = request.data;     // client payload
  ...
});
```

İki üretim tuzağı: (1) **v2 callable'lar Cloud Run üstünde çalışır ve `allUsers`'a "Cloud Run Invoker" rolü verilmezse 401 döner** — Firebase Auth kullanıcısı ≠ GCP IAM kullanıcısı; (2) `enforceAppCheck: true` ile App Check zorlanabilir.

### KANIT

**Resmi doküman** — https://firebase.google.com/docs/functions/callable:
> "With callables, Firebase Authentication tokens, FCM tokens, and App Check tokens, when available, are automatically included in requests." — v2 örneği `request.auth.uid` üzerinden: "Authentication / user information is automatically added to the request. const uid = request.auth.uid;"

**v2 callable imzası (kaynak kod)** — https://github.com/firebase/firebase-functions/blob/master/src/v2/providers/https.ts:
> `export interface CallableOptions<T> extends HttpsOptions { enforceAppCheck?: boolean… }` — v2'de `onCall({region, enforceAppCheck}, (request: CallableRequest<T>) => ...)`.

**401/Cloud Run invoker tuzağı** — https://stackoverflow.com/questions/79716058/firebase-functions-v2-oncall-returns-401-unauthorized-even-though-request-auth (Frank van Puffelen yanıtı):
> "Yes. allUsers is required in order to open up the function to invocation from anywhere on the internet that your client application might be running. allUsers has nothing to do with Firebase Auth." — yani v2'de `allUsers` + sunucu tarafı `request.auth` kontrolü standart yol; App Check ikinci katman olarak öneriliyor.

**App Check enforcement** — https://firebase.google.com/docs/app-check/cloud-functions:
> `onCall({ enforceAppCheck: true }, (request) => {...})` — "Reject requests with missing or invalid App Check tokens."

**Emulator + callable notu:** Functions emulator callable'ları destekler; ama RNFB ile emulator'da `request.auth` null gelme bug'ı raporlanmış (JS SDK'ta bu sorun yok): https://github.com/invertase/react-native-firebase/issues/8492.

### Bizim için sonuç
Expo + JS SDK tarafında `httpsCallable` düz çalışır; auth otomatik. Plan: beğeni/match/mesaj bildirimi gibi kritik yazımları callable'lara almak (kurallar + atomik transaction), v2 deploy'unda **europe-west1 için `allUsers` invoker rolünü CLI/console'dan vermeyi unutmamak**. FCM push gönderimi de admin SDK ile callable içinden yapılabilir (bkz. soru 5).

---

## 5. FCM push: doğrudan FCM mi, Expo push service mi?

### KISA CEVAP
Ticari tanışma uygulaması için **Expo push service (`getExpoPushTokenAsync`)** önerilir: tek token formatı iki platformda da çalışır (iOS'ta doğrudan FCM token'ı alamazsınız — `getDevicePushTokenAsync` iOS'ta APNs token döner), ücretsiz, rate limit 600/sn, gönderim tek API ile Expo sunucusu üzerinden FCM/APNs'e dağıtılır. **Doğrudan FCM (`getDevicePushTokenAsync`)** yalnızca platforma özel payload/kontrol ihtiyacında tercih edilir — o zaman iOS'ta APNs→FCM eşlemesi ek iş ister.

Android'de FCM için gerekenler: `google-services.json` (`app.json` → `android.googleServicesFile`), FCM v1 servis hesabı anahtarının `eas credentials` ile yüklenmesi, `expo-notifications` config plugin'i. **"expo-firebase" diye bir config plugin yok** — eski `expo-firebase-analytics` / `expo-firebase-recaptcha` paketleri kaldırıldı/deprecated; native Firebase servisleri için RNFB modüllerinin kendi config plugin'leri kullanılır (`@react-native-firebase/app` vb.). Expo SDK 53'ten beri **push, Expo Go'da çalışmaz** — dev build şart.

### KANIT

**Expo resmi FAQ** — https://docs.expo.dev/push-notifications/faq/:
> "Using Expo push notification service is not mandatory. You can use any push notification service for Expo projects. The `getDevicePushTokenAsync` method from `expo-notifications` allows you to get the native device push token, which you can then use with other services, or even send your notifications directly through FCM and APNs."
> "There is no cost associated with sending notifications through Expo push notification service." + limit: "600 notifications per second per project."

**Expo dokümanı (token API'leri)** — https://docs.expo.dev/versions/latest/sdk/notifications:
> `getDevicePushTokenAsync()`: "Returns a native FCM, APNs token or a PushSubscription data that can be used with another push notification service."
> `getExpoPushTokenAsync()`: "Returns an Expo token that can be used to send a push notification to the device using Expo's push notifications service."

**Doğrudan FCM/APNs rehberi** — https://docs.expo.dev/push-notifications/sending-notifications-custom:
> "If you instead want to send notifications via FCM or APNs, you need to obtain the native device token with `getDevicePushTokenAsync`." (Expo push token'ı FCM'e çevrilemez.)

**iOS'ta FCM token alamama (kritik kısıt)** — https://stackoverflow.com/questions/67428366/:
> "getDevicePushTokenAsync on iOS returns a token that's not FCM." + yorum: "Apparently, this fetches the APNs token, NOT an FCM token. So if you want to use FCM alone, this won't work. You will need to get the token from react-native-firebase, for example." (https://stackoverflow.com/questions/78854481)

**2026 karar rehberi** — https://www.courier.com/blog/expo-notifications (Feb 2026):
> "Use the Expo push service unless you have a specific reason not to. It delivers to both iOS and Android through one API and one token, and it's free. Choose direct FCM or APNs when you need platform-specific features Expo doesn't expose, or you already run an FCM pipeline. Because Expo push sits on top of FCM and APNs, it isn't an either/or decision."
> "In SDK 53+, no — you need a development build… This is the most common source of 'it stopped working after upgrading' reports." (Expo Go desteği SDK 53'te kaldırıldı)

**Android Firebase kurulumu (google-services.json + FCM v1)** — https://docs.expo.dev/push-notifications/fcm-credentials + https://gist.github.com/Xansiety/5e8d264c5391b7e287705efbca70b80f:
> app.json: `"android": { "package": "...", "googleServicesFile": "./google-services.json", "useNextNotificationsApi": true }` + plugins: `["expo-notifications"]` + FCM v1 servis hesabı anahtarı `eas credentials` → "Google Service Account Key for Push Notifications (FCM V1)".

**Config plugin durumu** — https://rnfirebase.io/ (Expo kurulum bölümü):
> "A React Native Firebase module has Config Plugin support if it contains an `app.plugin.js` file in its package directory (e.g. `node_modules/@react-native-firebase/app/app.plugin.js`)." — RNFB modülleri kendi plugin'lerini taşır; ayrıca iOS'ta static linking için `expo-build-properties` (`useFrameworks: "static"`) gerekebilir.

**Eski expo-firebase paketleri** — https://expo.fyi/firebase-migration-guide:
> "Migrate from expo-firebase-analytics or expo-firebase-recaptcha packages to React Native Firebase." — bu paketler ölmüştür, "expo-firebase" adlı güncel bir config plugin yoktur.

### Bizim için sonuç
**Karar: Expo push service (`getExpoPushTokenAsync`) + `expo-notifications`.** Gerekçe: iOS'ta doğrudan FCM token alamama kısıtı, tek token/tek API basitliği, ücretsiz olması. "Match bulundu" bildirimleri FCM data payload'ına ihtiyaç duyuyorsa bile, bildirim içeriği (title/body/data) Expo push API ile gönderilebilir. Sunucu tarafı `expo-server-sdk` ile Functions v2'den gönderim yapılır. RNFB messaging'e gerek yok. FCM'den vazgeçersek (ör. özel data mesajları, image payload'ı, büyük hedefli kampanyalar) ileride `getDevicePushTokenAsync`'e geçiş mümkün ama iOS'ta APNs yönetimi + FCM konfigürasyonu ek yük getirir.

---

## 6. Firestore veri modeli: likes / matches / chats

### KISA CEVAP
Mevcut model (`src/services/firebase.ts`) kanonik desenle büyük ölçüde uyumlu:
- **`likes/{fromUid}_{toUid}`**: deterministik doküman ID'si, karşılıklı beğeniyi tek `getDoc` ile atomik tespit. **Kritik iyileştirme:** mevcut `sendLike` ardışık `getDoc`+`setDoc` yapıyor (yarış koşulu); bunun yerine **Firestore transaction** (`runTransaction`) veya callable içinde transaction kullanın.
- **`matches/{id}`** + `users: [a, b]` dizisi: "eşleşmelerim" sorgusu `where("users", "array-contains", uid)` ile çalışır. `orderBy("createdAt","desc")` ile birleşince **composite index gerekir** (Firebase konsolu hata mesajında otomatik oluşturma linki verir).
- **`chats/{matchId}/messages`**: doküman başına subcollection — resmi veri modeli dokümanının önerdiği desen (chat mesajları ana dokümanda tutulmaz).
- Kısıtlar: **`array-contains-any` en fazla 10 değer**, sorgu başına **tek** array-contains, `array-contains` + `orderBy` kombinasyonu composite index ister.
- `matchedWith` dizisi kullanıcı dokümanında büyür — doküman boyut limiti (1 MiB) riski; `matches` koleksiyonu tek doğruluk kaynağı olmalı.

### KANIT

**Resmi veri modeli** — https://firebase.google.com/docs/firestore/data-model:
> "You might not want to store them in the chat room's document… a chat room could contain a large number of messages. However, you can create additional collections within your chat room's document, as subcollections." — mesajlar için subcollection deseni.

**Resmi sorgu dokümanı** — https://firebase.google.com/docs/firestore/query-data/queries:
> `array-contains` ve `array-contains-any` örnekleri: "This query returns every city document where the `regions` field is an array that contains `west_coast` or `east_coast`… Results from `array-contains-any` are de-duped."

**array-contains kısıtları + index gereksinimi (2026 güncel özet)** — https://www.rapidevelopers.com/firebase-tutorial/how-to-filter-documents-by-array-contains-in-firestore:
> "array-contains-any with an array of up to 10 values… you cannot use array-contains and array-contains-any in the same query, and you can only have one array-contains clause per query."
> "When combining array-contains with orderBy or range filters, Firestore requires a composite index. Click the error link in the console to create it, or add it to firestore.indexes.json."

**Tinder-benzeri model tartışması** — https://stackoverflow.com/questions/52661546/firestore-data-modeling-and-querying-for-a-tinder-like-app:
> Sınırsız büyüyecek map/array alanlarının dokümanda tutulmaması, subcollection'a alınması gerektiği; ama sorgu ihtiyacı olanlarda array denormalizasyonunun kabul edilebilir olduğu tartışması. ("unfollowedBy in a post doc does not scale since the size is proportional to the userbase… should be a subcollection" — buna karşılık `users: [a,b]` gibi **sabit boyutlu (2 elemanlı)** array'ler sorun değildir.)

**Chat modeli** — https://groups.google.com/g/firebase-talk/c/ywqentH_T2s:
> Mesajların grup dokümanının subcollection'ında tutulması; `sentBy`, `sentAt`, `messageContent` alanları — mevcut `chats/{chatId}/messages` deseniyle birebir örtüşüyor.

### Bizim için sonuç
- `sendLike`'ı transaction'a alın (çift beğeni tespiti + match oluşturma atomik olmalı; aksi halde iki istemci aynı anda beğeni atarsa çift match oluşabilir).
- `getMyMatches`: `where("users","array-contains",uid)` + `orderBy("createdAt","desc")` → Firestore konsolundan **composite index** oluşturun (emulator'da otomatik önerilir; prod'a dağıtım `firestore.indexes.json`'a yazılmalı).
- Aday keşfi (`getCandidates`) şu an `uid != currentUid` + client-side filtreleme yapıyor; `seenUids` boyutu büyürse `not-in` (10 limitli) veya "zaten görülenler" subcollection'ı desenine geçin. `limit(20)` + `orderBy` olmadan belirsiz sıralama riski var.
- `matches` dokümanında `lastMessage`/`lastMessageAt` güncellemesi (mevcut `sendMessage`) ölçeklenir; sohbet listesi için yaygın desen budur.

---

## 7. Firebase Emulator + Expo yerel geliştirme

### KISA CEVAP
**Evet, sorunsuz kullanılır.** JS SDK ile Expo'da en kolay yol: `__DEV__` blokunda `connectAuthEmulator`, `connectFirestoreEmulator`, `connectFunctionsEmulator` çağrıları. Android emülatöründe `localhost` yerine **`10.0.2.2`**, fiziksel cihazda (Expo Go/dev build) makinenin **LAN IP'si** kullanılır. RNFB'de de `useEmulator('localhost', 8080)` aynı desen. Functions emulator callable'ları ve firestore trigger'larını destekler; kurallar `firebase emulators:start` ile canlı uygulanır.

### KANIT

**Resmi emulator dokümanı** — https://firebase.google.com/docs/emulator-suite:
> "The Cloud Functions emulator supports HTTP functions, callable functions, and background functions triggered by Cloud Firestore…" + "you can connect your app directly to these emulators to perform integration testing or QA without touching production data."

**Expo + emulator kurulumu (SO, güncel yanıt)** — https://stackoverflow.com/questions/64531588/using-local-emulator-for-firebase-with-expo:
> ```js
> if (__DEV__) {
>   const origin = Platform.OS === 'android' ? `10.0.2.2` : 'localhost';
>   connectAuthEmulator(auth, `http://${origin}:${firebaseConfig.emulators.auth.port}`);
> }
> ```

**RNFB Firestore emulator dokümanı** — https://rnfirebase.io/firestore/emulator:
> ```js
> if (__DEV__) {
>   connectFirestoreEmulator(getFirestore(), 'localhost', 8080);
> }
> ```

**Emulator + Expo + RNFB'de yaşanan sorun** — https://github.com/invertase/react-native-firebase/issues/8049 (mikehardy): `useEmulator('localhost', 8080)` doğrudan bağlantının yeterli olduğu, ek koşul gerekmediği açıklaması; ayrıca RNFB'de callable emulator'da `request.auth` null bug'ı: https://github.com/invertase/react-native-firebase/issues/8492 (JS SDK'ta görülmez).

**Kuralları emulator'da test etme** — https://firebase.google.com/docs/firestore/security/test-rules-emulator + kuralların emulator'da canlı uygulandığı (https://firebase.google.com/docs/emulator-suite).

### Bizim için sonuç
Proje JS SDK kullandığı için emulator desteği zahmetsiz: `firebase emulators:start --only auth,firestore,functions` + `__DEV__`'de connect çağrıları. Fiziksel cihazda test için LAN IP kullanılacak (Firebase emulator'ın `--host 0.0.0.0` ile başlatılması gerekir). Kurallar `firestore.rules` dosyasından deploy edilmeden emulator'da test edilebilir — üretime geçmeden kuralların emulator'da test edilmesi önerilir.

---

## 8. Firebase'e geçiş planı: JS SDK'dan @react-native-firebase'a geçmek gerekli mi?

### KISA CEVAP (KANITLI KARAR)
**Şu an HAYIR — geçiş gereksiz. JS SDK yeterli ve 2026 itibarıyla desteklenen, çalışan bir yol.**

Kanıt zinciri:
1. **RNFB'nin kendi maintainer'ı, native servis yoksa JS SDK öneriyor**: "If you don't need the native-specific functionality (crashlytics, perf, messaging, etc) then the JS libs will of course be easier and I'd recommend them." (https://github.com/invertase/react-native-firebase/discussions/8845, Ocak 2026)
2. **Kullanılan servislerin tamamı JS SDK'ta destekli**: Auth, Firestore, Functions callable resmi dokümanda destekleniyor (https://docs.expo.dev/guides/using-firebase/; https://firebase.google.com/docs/functions/callable). FCM push ihtiyacı `expo-notifications` + Expo push service ile karşılanıyor (https://docs.expo.dev/push-notifications/faq/) — RNFB messaging gerekmiyor.
3. **Proje zaten doğru kurulmuş**: firebase 12.17.1 + `initializeAuth` + `getReactNativePersistence` + AsyncStorage v2 — v12'de desteklenen desen (https://firebase.google.com/support/release-notes/js; node_modules doğrulaması).
4. **Geçişin maliyeti yüksek, kazanımı şu an sıfır**: RNFB, Expo Go'yu bırakıp dev build akışı (expo-dev-client, `google-services.json`, `app.plugin.js` config plugin'leri, iOS static linking için `expo-build-properties`) ister (https://rnfirebase.io/; https://docs.expo.dev/guides/using-firebase/); tüm `firebase/*` importları değişir. RNFB+Expo sürüm uyumu bakım yükü yaratır: "The pain of dependency upgrades does not justify the benefits" + mikehardy'nin "irreducible complexity" itirafı (https://github.com/invertase/react-native-firebase/discussions/8845).

### Ne zaman geçilir (tetikleyiciler)
- **Crashlytics** gerektiğinde (üretim hata izleme): JS SDK'ta yok (https://docs.expo.dev/guides/using-firebase/ caveat).
- **App Check (Play Integrity / App Attest) zorunluluğunda**: JS SDK'da App Check mobilde tam desteklenmez (https://firebase.blog/posts/2023/03/which-react-native-firebase-sdk-to-use/); tanışma uygulamasında bot/script saldırılarına karşı ciddi aday. O güne kadar callable'larda `enforceAppCheck` planı + kurallarla servis tarafı koruma devam eder.
- **Firebase Analytics** (oturum/olay ölçümü) istendiğinde.

### Önerilen yol haritası (sıralı)
1. **Şimdi (JS SDK ile kal):** Auth+Firestore+Functions çalışmaya devam; `sendLike`'ı transaction'a al; composite index'i oluştur; Firestore kurallarını yaz (soru 3); emulator akışını kur (soru 7).
2. **Push:** `expo-notifications` + Expo push service (soru 5); dev build'e geçiş zaten planlanıyorsa `google-services.json` + FCM v1 anahtarı eklenir — bu adımlar RNFB'ye geçiş gerektirmez.
3. **İlk native ihtiyaç (Crashlytics veya App Check) geldiğinde:** dev build akışına geçişle birlikte RNFB'ye göç — tek seferde, tüm `firebase/*` importlarının `@react-native-firebase/*` karşılıklarıyla değiştirilmesi planlanır; bu geçiş günü değil, planlı bir sprint işidir.

---

### Kaynak özeti (tüm URL'ler)
- https://docs.expo.dev/guides/using-firebase/ — Expo resmi Firebase kılavuzu (2026-07)
- https://rnfirebase.io/ + https://rnfirebase.io/faqs-and-tips + https://rnfirebase.io/firestore/emulator — RNFB resmi
- https://firebase.blog/posts/2023/03/which-react-native-firebase-sdk-to-use/ — Firebase resmi SDK seçim blogu
- https://firebase.google.com/support/release-notes/js — JS SDK sürüm notları (v10.0.0, v10.3.0, v12.0.0, v12.12.0)
- https://firebase.google.com/docs/functions/callable + https://firebase.google.com/docs/app-check/cloud-functions
- https://firebase.google.com/docs/firestore/security/rules-conditions + https://firebase.google.com/docs/firestore/query-data/queries + https://firebase.google.com/docs/firestore/data-model
- https://firebase.google.com/docs/web/environments-js-sdk — RN polyfill gereksinimleri
- https://firebase.google.com/docs/emulator-suite — Emulator Suite
- https://docs.expo.dev/push-notifications/faq/ + https://docs.expo.dev/push-notifications/sending-notifications-custom + https://docs.expo.dev/versions/latest/sdk/notifications + https://docs.expo.dev/push-notifications/fcm-credentials — Expo push
- https://expo.dev/changelog/sdk-57 — SDK 57 sürüm notları
- https://expo.fyi/firebase-migration-guide — eski expo-firebase paketleri
- https://github.com/invertase/react-native-firebase/discussions/8845 — RNFB maintainer görüşü (Ocak 2026)
- https://github.com/invertase/react-native-firebase/issues/8492 — emulator callable auth bug'ı
- https://github.com/expo/expo/blob/main/packages/expo-notifications/src/getExpoPushTokenAsync.ts — Expo token akışı
- https://www.courier.com/blog/expo-notifications — 2026 Expo push karar rehberi
- https://www.shipnative.dev/blog/supabase-vs-firebase-react-native-2026 — 2026 karşılaştırma
- https://www.sentinelstand.com/article/firestore-security-rules-examples + https://oneuptime.com/blog/post/2026-02-17-how-to-write-firestore-security-rules-for-user-based-access-control/view — kurallar örnekleri
- https://stackoverflow.com/questions/79716058/… — v2 allUsers invoker tuzağı
- https://stackoverflow.com/questions/79652019/… + https://github.com/firebase/firebase-js-sdk/issues/8020 + /8798 — getReactNativePersistence tip/runtime durumu
- https://stackoverflow.com/questions/64531588/… — Expo + emulator (10.0.2.2)
- https://stackoverflow.com/questions/67428366/… + https://stackoverflow.com/questions/78854481/… — iOS'ta FCM token kısıtı
- https://stackoverflow.com/questions/54097772/… — tanışma uygulaması kuralları deseni
- https://stackoverflow.com/questions/52661546/… — Tinder-benzeri veri modeli
- https://www.rapidevelopers.com/firebase-tutorial/how-to-filter-documents-by-array-contains-in-firestore — array-contains kısıtları
- https://gist.github.com/Xansiety/5e8d264c5391b7e287705efbca70b80f — SDK 54+ FCM kurulumu
- Yerinde doğrulama: `C:\Users\Casper\source\NumeraMatch\node_modules\@firebase\auth\package.json` (react-native koşulu), `dist/rn/index.rn.d.ts` (getReactNativePersistence export), `node_modules\firebase\auth\dist\esm\index.esm.js` (`export * from '@firebase/auth'`)