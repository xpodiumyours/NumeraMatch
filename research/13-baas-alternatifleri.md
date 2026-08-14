# 13. Firebase Alternatifleri (BaaS) — 2026 Araştırması

> **Bağlam:** NumeraMatch — Expo SDK 57 + React Native 0.86, Firebase JS SDK v12 (Auth email/password, Firestore CRUD, likes/matches, Cloud Functions v2), Expo push planlı. Türkiye pazarı, Türkçe arayüz, premium abonelik.
> **Tarih:** Ağustos 2026. **Kapsam:** Supabase, Appwrite, PocketBase, Convex, AWS Amplify, Nhost (Firebase referans).
> **Yöntem:** Resmi dokümanlar, 2026 tarihli karşılaştırma/pricing yazıları, GitHub durumu. Her iddia kaynaklıdır.

---

## 0. Özet karşılaştırma tablosu

| Özellik | **Firebase** (referans) | **Supabase** | **Appwrite** | **PocketBase** | **Convex** | **AWS Amplify** | **Nhost** |
|---|---|---|---|---|---|---|---|
| Veri modeli | Firestore (NoSQL doküman) | PostgreSQL (SQL, RLS) | MariaDB + doküman soyutlama | SQLite | Özel reaktif doküman DB | DynamoDB / Aurora | PostgreSQL + Hasura (GraphQL) |
| Auth (email/password) | ✅ yerleşik | ✅ GoTrue | ✅ yerleşik | ✅ yerleşik | ❌ Clerk/özel JWT gerekli | ✅ Cognito | ✅ yerleşik (+WebAuthn, MFA) |
| Mobil auth persistence | ✅ `getReactNativePersistence` | ✅ AsyncStorage/SecureStore adapter | ✅ oturum (secure storage) | ✅ `AsyncAuthStore` | ✅ (Clerk/JWT) | ✅ native keychain | ✅ nhost-js RN |
| Realtime sohbet | ✅ Firestore onSnapshot (olgun offline) | ✅ postgres_changes + broadcast + presence | ✅ WebSocket kanallar | ✅ SSE abonelikler | ✅ en doğal (reaktif) | ✅ AppSync subscriptions + DataStore | ✅ Hasura GraphQL subscriptions |
| Coğrafi sorgu | ✅ native geopoint | ✅ PostGIS (ST_DWithin, GIST) | ✅ spatial point + distanceLessThan | ✅ GeoPoint + `distance()` (v0.27+) | ⚠️ @convex-dev/geospatial bileşeni | ❌ native yok (DynamoDB geohash manuel) | ✅ PostGIS (Postgres tabanı) |
| Sunucu kodu | ✅ Cloud Functions v2 + Scheduler | ✅ Edge Functions + pg_cron + webhooks | ✅ Functions + cron schedule | ✅ JS/Go hooks + cronAdd | ✅ functions + crons (yerleşik) | ✅ Lambda + EventBridge | ✅ Functions + Hasura event/cron triggers |
| Push bildirim | ✅ FCM + Expo push (yerleşik) | ⚠️ yok; Edge Function + webhook ile kurulur | ✅ Messaging (FCM/APNs, topic, schedule) | ❌ yok; hook → harici servis | ❌ yok; action içinden fetch | ✅ Pinpoint/SNS + Lambda | ⚠️ yok; event trigger → function → FCM |
| Ücretsiz tier | ✅ Spark (50K okuma/gün vb.) | ✅ (2 proje, 500MB, 50K MAU — 1 hafta duraklama) | ✅ (75K MAU, 5GB) | ✅ tamamen (self-host) | ✅ (1M fonksiyon çağrısı) | ✅ AWS Free Tier (12 ay) | ✅ (1GB DB, 1 proje — duraklama) |
| Ücretli başlangıç | Blaze (kullandıkça öde) | $25/ay (Pro) | $25/ay (Pro, Eyl 2025'ten beri) | sadece sunucu maliyeti | $25/geliştirici/ay (Prof.) | kullandıkça öde | $25/ay (Pro) |
| Self-host | ❌ (emülatör hariç) | ✅ Docker/K8s | ✅ Docker | ✅ tek binary | ✅ OSS (2025'ten beri) | ❌ | ✅ Docker Compose |
| Veri kilidi | 🔴 yüksek | 🟢 çok düşük (Postgres) | 🟡 orta | 🟢 çok düşük (SQLite dosyası) | 🔴 yüksek (özel motor) | 🟡 orta (AWS içi) | 🟡 orta (Hasura metadata) |
| Olgunluk (2026) | en olgun | 78k+★, $10.5B değerleme, ~10M dev | 55k+★, v1.6/1.7 stabil, Cloud GA | v0.39 (v1.0 öncesi! uyumsuzluk uyarısı) | genç, hızla büyüyor | çok olgun | orta (aktif geliştirme) |
| Bölge seçeneği | AB/ABD (Türkiye yok) | Frankfurt, Zürih, Londra vb. (Türkiye yok) | Frankfurt, NYC, Sydney, Singapur vb. | kendin seç (her yer) | AB (EU West), ABD | küresel (Türkiye'ye en yakın eu-central-1 Frankfurt) | AB varsayılan (Stockholm) |
| Kaynak | firebase.google.com | supabase.com/docs | appwrite.io/docs | pocketbase.io/docs | convex.dev/docs | aws.amazon.com/amplify | nhost.io/docs |

**Genel 2026 trendi:** Firebase artık tek seçenek değil; Supabase "2 numara" konumuna yerleşti. Firebase'in mobil/offline olgunluğu hâlâ en iyisi; Supabase Postgres/PostGIS ile veri modeli ve fiyat öngörülebilirliğinde önde; PocketBase tek kişilik işler için, Appwrite self-host için, Convex gerçek-zamanlılık için, Amplify AWS ekosistemi için, Nhost GraphQL için öne çıkıyor.
([youngju.dev BaaS 2026](https://www.youngju.dev/blog/culture/2026-05-14-baas-comparison-2026-supabase-firebase-pocketbase-appwrite-convex-instantdb-deep-dive.en), [hafencity.dev Haz 2026](https://hafencity.dev/en/blog/best-firebase-alternatives), [encore.dev Nis 2026](https://encore.dev/articles/firebase-alternatives))

---

## Soru 1 — Kimlik doğrulama: email/password + mobil persistence

### Firebase
**KISA CEVAP:** `initializeAuth` + `getReactNativePersistence(AsyncStorage)` ile oturum kalıcılığı sağlanır; zaten mevcut kodda var.
**KANIT:** [Firebase Auth RN persistence dokümanı](https://firebase.google.com/docs/auth/web/auth-state-persistence)
**Bizim için sonuç:** Çalışıyor, değişiklik gerekmez.

### Supabase
**KISA CEVAP:** supabase-js `auth.storage` adapter'i ile AsyncStorage (basit) veya AES-256 şifreli `LargeSecureStore` (Expo SecureStore + aes-js; SecureStore 2048 bayt limiti nedeniyle bu desen resmi öneri) kullanılır. `persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: false`. Firebase'deki `getReactNativePersistence` ile aynı işi görür — sadece manuel storage adapter yazılır.
**KANIT:** [supabase.com/docs/reference/javascript/initializing (RN AsyncStorage örneği)](https://supabase.com/docs/reference/javascript/initializing?example=react-native-options-async-storage), [supabase.com/blog/react-native-authentication](https://supabase.com/blog/react-native-authentication), [RN quickstart](https://supabase.com/docs/guides/auth/quickstarts/react-native)
**Bizim için sonuç:** Kolay; email/password + token yenileme + SecureStore ile güvenli persistence mümkün. Tek dikkat: token boyutu 2048 baytı geçerse şifreleme katmanı şart (Google ID token ile bilinen sorun — [GitHub issue #14523](https://github.com/supabase/supabase/issues/14523)).

### Appwrite
**KISA CEVAP:** Oturum tabanlı auth; Client SDK mobilde oturumu güvenli depoda saklar, yeniden başlatmada kalıcıdır. Email/password yerleşik. 10 auth yöntemi var (email/password, SMS, magic URL, OTP, OAuth2, anonim, JWT, SSR, custom token, MFA).
**KANIT:** [appwrite.io/blog/post/appwrite-auth-methods](https://appwrite.io/blog/post/appwrite-auth-methods), [appwrite.io/blog/post/appwrite-server-sdk-vs-client-sdk](https://appwrite.io/blog/post/appwrite-server-sdk-vs-client-sdk) ("The session is maintained automatically (as a cookie in browsers, or in secure storage on mobile)")
**Bizim için sonuç:** Çalışır; Firebase'den farklı oturum modeli (sunucu oturumları) var ama RN SDK hazır.

### PocketBase
**KISA CEVAP:** JWT tabanlı, sunucuda oturum saklamaz; istemcide `pb.authStore`. RN için `AsyncAuthStore` (AsyncStorage tabanlı) resmi; realtime için `react-native-sse` polyfill gerekir.
**KANIT:** [pocketbase/js-sdk (AsyncAuthStore + RN SSE)](https://github.com/pocketbase/js-sdk/), [pocketbase.io/docs/authentication/](https://pocketbase.io/docs/authentication/)
**Bizim için sonuç:** Mümkün ama token+SSE polyfill yönetimi Firebase'e göre elle; küçük ekip için ekstra iş.

### Convex
**KISA CEVAP:** Yerleşik auth yok; Clerk entegrasyonu veya custom JWT. Email/password için Clerk gibi dış servis şart.
**KANIT:** [kanopylabs.com Convex karşılaştırması](https://kanopylabs.com/blog/convex-vs-supabase-vs-appwrite) ("Convex: Integrates with Clerk, Auth0, or custom JWT. No built-in auth UI")
**Bizim için sonuç:** Email/password'ü kendimiz kurmak zorunda kalırız — Firebase'e göre geri adım.

### AWS Amplify
**KISA CEVAP:** Cognito email/password + MFA + sosyal login yerleşik; oturum iOS Keychain / Android EncryptedStorage'da saklanır.
**KANIT:** [AWS Amplify features](https://aws.amazon.com/amplify/features/), [AWS prescriptive guidance RN örneği (Cognito)](https://docs.aws.amazon.com/prescriptive-guidance/latest/patterns/build-a-serverless-react-native-mobile-app-by-using-aws-amplify.html)
**Bizim için sonuç:** Çalışır; Cognito yapılandırması Firebase'e göre daha karmaşık.

### Nhost
**KISA CEVAP:** Email/password, magic link, SMS OTP, OAuth, WebAuthn/FIDO2, MFA yerleşik; nhost-js RN'de çalışır; oturum istemcide saklanır.
**KANIT:** [unsubbed.co Nhost incelemesi (auth özellikleri)](https://unsubbed.co/tools/nhost/), [nhost.io](https://nhost.io/)
**Bizim için sonuç:** Yeterli; GraphQL auth akışına alışmak gerekir.

---

## Soru 2 — Gerçek zamanlı sohbet (tanışma uygulaması 1:1 sohbeti yeterli mi?)

### Firebase
**KISA CEVAP:** Firestore `onSnapshot` + offline önbellek; chat için kanıtlanmış en olgun çözüm.
**KANIT:** [Firestore realtime docs](https://firebase.google.com/docs/firestore/query-data/listen)
**Bizim için sonuç:** Mevcut standart; sorun yok.

### Supabase
**KISA CEVAP:** Evet, yeterli. Üç kanal tipi var: (1) **Postgres Changes** — DB'ye INSERT olan mesajları dinleme (RLS'e tabi), (2) **Broadcast** — istemciler arası düşük gecikme mesajı (yazma izi, "yazıyor..." göstergesi), (3) **Presence** — kim çevrimiçi. Resmi doküman chat'i ilk kullanım senaryosu olarak listeliyor. Ölçek için Broadcast öneriliyor; ayrıca 1:1 sohbette odabaşı kanal + `filter` ile pratik limit 500 eşzamanlı bağlantı (Pro).
**KANIT:** [supabase.com/docs/guides/realtime](https://supabase.com/docs/guides/realtime), [Postgres Changes docs](https://supabase.com/docs/guides/realtime/postgres-changes), [realtime chat rehberi (DEV, Nis 2026)](https://dev.to/kanta13jp1/build-a-realtime-chat-with-supabase-presence-broadcast-and-db-changes-2028), [supabase.com/pricing (realtime limitleri)](https://supabase.com/pricing)
**Bizim için sonuç:** 1:1 chat + "yazıyor..." + çevrimiçi durumu tam karşılıyor. Dikkat: bağlantı/mesaj limitleri ücretlendiriliyor; Firestore gibi otomatik offline kuyruk yok — bozuk ağda mesaj kaçırmaya karşı elle `created_at` tabanlı yeniden çekme gerekir (üstteki rehberde de belirtilmiş).

### Appwrite
**KISA CEVAP:** Evet; WebSocket tabanlı kanal abonelikleri (tablo/doküman/row seviyesinde), Nis 2026'dan itibaren sunucu-tarafı event filtreleme (`Query.equal` vb.) var. Nisan 2026'dan beri gerçek kullanım ölçülüp ücretlendiriliyor: Free 2M mesaj/ay + 250 eşzamanlı bağlantı, Pro 6M + 500.
**KANIT:** [Appwrite realtime docs](https://appwrite.io/docs/apis/realtime/queries), [changelog 2026-03-19 (limit yürürlüğü)](https://appwrite.io/changelog/entry/2026-03-19), [changelog 2026-02-16 (server-side filtre)](https://appwrite.io/changelog/entry/2026-02-16)
**Bizim için sonuç:** Chat için yeterli; ama uçtan uca bir tanışma uygulaması örneği ve olgunluk Firestore'un gerisinde.

### PocketBase
**KISA CEVAP:** Kısmen; SSE ile kayıt (collection/record) bazlı create/update/delete olayları + `$app.subscriptionsBroker()` ile özel mesaj topic'leri. Tek sunucu/SQLite — aynı sohbet odasında on binlerce eşzamanlı bağlantı ölçeği hedeflenmiyor.
**KANIT:** [pocketbase.io/docs/js-realtime/](https://pocketbase.io/docs/js-realtime/), [pocketbase.io/docs/api-realtime/](https://pocketbase.io/docs/api-realtime/)
**Bizim için sonuç:** Küçük kullanıcı sayısında çalışır; büyüme hedefinde darboğaz olur.

### Convex
**KISA CEVAP:** En doğal çözüm burada; her sorgu varsayılan olarak reaktif, abonelik kodu yazılmaz, WebSocket altyapısı platformda. Chat ve multiplayer için ilk tercih olarak öneriliyor.
**KANIT:** [kanopylabs.com](https://kanopylabs.com/blog/convex-vs-supabase-vs-appwrite) ("Choose Convex when: Real-time is core to your product... chat"), [lavx.hu karşılaştırması](https://news.lavx.hu/article/best-backend-as-a-service-platforms-2026-supabase-vs-appwrite-vs-convex-vs-firebase)
**Bizim için sonuç:** Chat için en iyi geliştirici deneyimi; ama özel DB motoru kilitlenme riskiyle gelir.

### AWS Amplify
**KISA CEVAP:** Evet; AppSync GraphQL subscriptions + DataStore offline-first sync (Firestore'a en yakın model). Fiyat: $4/M sorgu işlemi, $2/M realtime güncelleme, $0.08/M bağlantı-dakikası.
**KANIT:** [AWS AppSync pricing](https://aws.amazon.com/appsync/pricing/), [AWS Amplify features (DataStore)](https://aws.amazon.com/amplify/features/)
**Bizim için sonuç:** Offline sync dahil en Firebase-benzeri; maliyet modeli ve GraphQL öğrenme eğrisi var.

### Nhost
**KISA CEVAP:** Evet; Hasura GraphQL subscriptions ile her sorgu realtime'a çevrilebilir (bir anahtar kelime değişikliği), rol tabanlı yetkilendirme yerleşik.
**KANIT:** [europeanstack.com Nhost](https://www.europeanstack.com/software/nhost) ("Any GraphQL query can be converted to a subscription with a single keyword change")
**Bizim için sonuç:** GraphQL seviliyorsa güçlü; REST/Firestore zihniyetinden uzaklaşmak gerekir.

---

## Soru 3 — Coğrafi sorgular ("yakınındaki kişiler" eşleşmesi)

### Firebase
**KISA CEVAP:** Firestore native geopoint + `near`/`within` geosorguları (uygulama tarafı geo sorguları) veya geohash alanı.
**KANIT:** [Firestore geoqueries](https://firebase.google.com/docs/firestore/solutions/geoqueries)
**Bizim için sonuç:** Mevcut kodda kullanılıyorsa devam edilebilir; PostGIS kadar zengin değil (kutucuk + mesafe sıralaması yeterli ama küresel indeks zayıf).

### Supabase
**KISA CEVAP:** PostGIS: `location geography(point)` + GIST indeksi + `ST_DWithin`/`<->` ile yarıçap ve mesafeye göre sıralama; SQL fonksiyonu `supabase.rpc('nearby_users', ...)` ile çağrılır. Aynı modeli kullanan canlı örnekler var (konum bazlı sosyal uygulamalar).
**KANIT:** [supabase.com/docs/guides/database/extensions/postgis](https://supabase.com/docs/guides/database/extensions/postgis), [Stack Overflow ST_DWithin örneği](https://stackoverflow.com/questions/77424611/supabase-postgis-sql-function-to-return-records-within-given-distance-from-user), [7Span BakLOL vaka (ST_DWithin, ms-cevap)](https://7span.com/work/baklol), [tribeFIND (RN + Supabase + PostGIS)](https://github.com/jfuginay/tribeFIND)
**Bizim için sonuç:** PostGIS "yakınındaki kişiler" için Firestore'dan daha güçlü: gerçek mesafe hesaplama, indeksli yarıçap sorgusu, burç/numeroloji filtreleriyle birleştirme (SQL) birinci sınıf.

### Appwrite
**KISA CEVAP:** Native spatial tipler (Point/Line/Polygon) + spatial indeks + `Query.distanceLessThan()`; Uber klonu eğitiminde aynen bizim kullanımımız (yarıçap içi sorgu) örneklendirilmiş. Self-host'ta sadece MariaDB ile çalışır (MongoDB yok).
**KANIT:** [appwrite.io/docs/products/databases/geo-queries](https://appwrite.io/docs/products/databases/geo-queries), [Uber klonu blog (Nis 2026)](https://appwrite.io/blog/post/uber-clone-nextjs-appwrite)
**Bizim için sonuç:** Yeterli ve kanıtlı; MariaDB spatial altyapısı PostGIS kadar olgun değil.

### PocketBase
**KISA CEVAP:** v0.27+ ile native `geoPoint` alan tipi + `distance(field, lat, lon)` filtre fonksiyonu (büyük daire mesafesi, km). Küçük veri setlerinde "yakınındaki kişiler" için yeterli; büyük ölçekte indeksli spatial sorgu yok.
**KANIT:** [pocketbase/token_functions.go (geoDistance)](https://github.com/pocketbase/pocketbase/blob/aeb78e51/tools/search/token_functions.go), [gerçek proje örneği (geoPoint + distance filtresi)](https://github.com/grantstephens/gather/issues/19)
**Bizim için sonuç:** MVP aşaması için yeterli; 100K kullanıcıda tablo taramasına döner (GIST gibi indeks yok).

### Convex
**KISA CEVAP:** Resmi `@convex-dev/geospatial` bileşeni: dikdörtgen/daire/polygon içi sorgu + `nearest(point, maxDistance)`; reaktif aboneliklerle birlikte çalışır. Bileşen seviyesinde (üçüncü taraf katkılı) — çekirdekte değil.
**KANIT:** [convex.dev/components/geospatial](https://www.convex.dev/components/geospatial), [github.com/get-convex/geospatial](https://github.com/get-convex/geospatial)
**Bizim için sonuç:** Çalışır ama topluluk bileşeni; uzun vadeli sahiplenme riski.

### AWS Amplify
**KISA CEVAP:** Yok. DynamoDB'de native geo sorgu yok; Amplify Geo ürünü sadece harita/yer aramadır. Yakınlık eşleşmesi için geohash + elle indeksleme (üçüncü parti kütüphane) veya Aurora/Postgres tarafına geçmek gerekir.
**KANIT:** [AWS Amplify features (Geo = harita)](https://aws.amazon.com/amplify/features/), [DynamoDB pricing sayfası (geo özelliği yok)](https://aws.amazon.com/dynamodb/pricing/)
**Bizim için sonuç:** Bu özellik tek başına Amplify'ı eler: konum bazlı eşleşme ana özelliğimiz.

### Nhost
**KISA CEVAP:** Nhost bir managed Postgres çalıştırıyor; Hasura üzerinden PostGIS fonksiyonları/veri tipleri kullanılabilir (GraphQL üzerinden RPC benzeri). GeoType zaten Postgres'te.
**KANIT:** [europeanstack.com (Postgres tabanı)](https://www.europeanstack.com/software/nhost), [nhost.io](https://nhost.io/)
**Bizim için sonuç:** PostGIS gücü mevcut; ama Supabase'deki kadar hazır doküman/örnek yok.

---

## Soru 4 — Sunucu kodu: günlük 08:00 push + çift beğeni (match) trigger

### Firebase
**KISA CEVAP:** Cloud Functions v2 trigger'ları (Firestore onWrite) + Cloud Scheduler. Match/like trigger ve 08:00 push için birebir mevcut.
**KANIT:** [Firebase Cloud Functions](https://firebase.google.com/docs/functions)
**Bizim için sonuç:** Zaten kurulu; sıfırdan kurulum maliyeti yok.

### Supabase
**KISA CEVAP:** Evet. Edge Functions (Deno) + **pg_cron/pg_net** ile dakikalık zamanlama + **Database Webhooks** (tabloya INSERT/UPDATE'te Edge Function çağırma — match trigger'ı için birebir). Çift beğeni kontrolü transaction içinde SQL trigger veya webhook'ta yapılabilir.
**KANIT:** [supabase.com/docs/guides/functions/schedule-functions](https://supabase.com/docs/guides/functions/schedule-functions), [supabase.com/docs/guides/functions/push-notifications (webhook + push)](https://supabase.com/docs/guides/functions/examples/push-notifications)
**Bizim için sonuç:** Cloud Functions v2'nin eşdeğeri ve yeterli; trigger yaklaşımı (webhook) Firestore trigger'dan farklı ama aynı derecede uygulanabilir.

### Appwrite
**KISA CEVAP:** Evet. Functions çoklu runtime (Node, Python...), **cron schedule** (dakikada bir hassasiyet, `0 0 * * *` vb.) ve **event trigger** (platform olaylarına bağlı) yerleşik. 08:00 push için schedule + Messaging; match için event trigger.
**KANIT:** [appwrite.io/docs/products/functions/execute (schedule)](https://appwrite.io/docs/products/functions/execute), [Functions API reference (schedule alanı)](https://appwrite.io/docs/references/cloud/server-rest/functions)
**Bizim için sonuç:** Birebir karşılıyor.

### PocketBase
**KISA CEVAP:** Evet. JS hooks: `onRecordAfterCreateSuccess` (match trigger), `cronAdd(id, expr, handler)` (08:00 işi). Hook içinden `$http.send()` ile harici push servisine çağrı.
**KANIT:** [pocketbase.io/docs/js-event-hooks/](https://pocketbase.io/docs/js-event-hooks/), [pocketbase.io/docs/js-jobs-scheduling/](https://pocketbase.io/docs/js-jobs-scheduling/)
**Bizim için sonuç:** Mümkün; ama tek süreçte çalıştığı için uzun süren işler ve ölçek riskli.

### Convex
**KISA CEVAP:** Evet — bu Convex'in güçlü yanı: fonksiyonlar + yerleşik **crons** (zamanlama) + scheduled functions. 08:00 push ve match sorguları doğal olarak yazılır.
**KANIT:** [convex.dev/pricing (Crons özelliği)](https://www.convex.dev/pricing), [docs.convex.dev/production/state/limits (scheduled jobs)](https://docs.convex.dev/production/state/limits)
**Bizim için sonuç:** En temiz fonksiyon deneyimi.

### AWS Amplify
**KISA CEVAP:** Evet. Lambda + EventBridge (cron) veya AppSync resolver'lar; DynamoDB Streams → Lambda ile match trigger. Kurulum parçalı (birden çok AWS servisi).
**KANIT:** [AWS Amplify pricing (backend AWS servisleri)](https://aws.amazon.com/amplify/pricing/)
**Bizim için sonuç:** Yapılabilir ama en çok yapılandırma gerektiren.

### Nhost
**KISA CEVAP:** Evet. Nhost Functions (JS/TS) + Hasura **event triggers** (satır değişimi → webhook) + **cron triggers** (dashboard'dan yönetilir). Zamanlanmış broadcast örneği resmi dokümanlarda.
**KANIT:** [docs.nhost.io/products/events/event-triggers](https://docs.nhost.io/products/events/event-triggers), [docs.nhost.io/products/events/guides/broadcast-notifications (zamanlanmış)](https://docs.nhost.io/products/events/guides/broadcast-notifications)
**Bizim için sonuç:** Karşılıyor; GraphQL tabanlı.

---

## Soru 5 — Push bildirim (FCM / Expo push)

### Firebase
**KISA CEVAP:** FCM yerleşik; Expo push servisiyle de çalışır. En düşük sürtünmeli yol.
**KANIT:** [Expo push docs](https://docs.expo.dev/push-notifications/overview/), [Firebase Cloud Messaging](https://firebase.google.com/docs/cloud-messaging)
**Bizim için sonuç:** Mevcut plan (Expo push) bozulmadan kalır.

### Supabase
**KISA CEVAP:** Yerleşik push yok ("Supabase doesn't send push notifications automatically... there's no supabase.notifications.send()"). Resmi yol: `notifications` tablosuna INSERT → **Database Webhook** → Edge Function → Expo Push API (resmi örnek) veya FCM v1. Kurulum tek seferlik; token tablosu, temizlik ve retry elle yazılır.
**KANIT:** [supabase.com/docs/guides/functions/examples/push-notifications (Expo ve FCM)](https://supabase.com/docs/guides/functions/examples/push-notifications), [dev.to Tem 2026 ("no native push")](https://dev.to/entrig/push-notifications-for-supabase-2b1a), [örnek repo: expo-push-notifications](https://github.com/supabase/supabase/tree/master/examples/user-management/expo-push-notifications)
**Bizim için sonuç:** Çalışır ve resmi Expo örneği var; ama Firebase'deki hazır FCM entegrasyonu yok — 1-2 günlük ekstra iş.

### Appwrite
**KISA CEVAP:** En iyi paketlenmiş alternatif: **Appwrite Messaging** — FCM + APNs provider'ları, kullanıcıya cihaz token bağlama (`createPushTarget`), kullanıcı/topic/cihaz hedefli ve zamanlanmış push, Console'dan test. RN SDK mevcut. Expo push token'ları yerine doğrudan FCM token kullanılır (Expo dev build'lerde `getDevicePushTokenAsync`).
**KANIT:** [appwrite.io/docs/products/messaging/send-push-notifications](https://appwrite.io/docs/products/messaging/send-push-notifications), [appwrite.io/blog/post/appwrite-messaging-push-email](https://appwrite.io/blog/post/appwrite-messaging-push-email), [FCM provider docs](https://appwrite.io/docs/products/messaging/fcm), [RN SDK](https://github.com/appwrite/sdk-for-react-native/)
**Bizim için sonuç:** Push konusunda Firebase'e en yakın rakip; tek eksik Expo push servisi yerine FCM/APNs token yönetimi.

### PocketBase
**KISA CEVAP:** Yok. Yaygın desen: hook içinde `$http.send()` ile harici bir push servisi (FCM Admin SDK, Expo API) çağırmak — Medium'da tam örnek var (PocketBase hook → Firebase Admin → push).
**KANIT:** [xettrialeen.medium.com (PocketBase + FCM pipeline)](https://xettrialeen.medium.com/building-real-time-push-notifications-a-complete-guide-to-integrating-firebase-with-pocketbase-f1c9d318e937)
**Bizim için sonuç:** Elle kurulur; Appwrite/Supabase'in hazır akışından fazla iş.

### Convex
**KISA CEVAP:** Yok. Action fonksiyonlarından `fetch` ile Expo Push API / FCM çağrılır; cron'la 08:00 gönderimi doğal. Token yönetimi ve retry elle.
**KANIT:** [Convex pricing (actions + crons)](https://www.convex.dev/pricing), [docs.convex.dev/production/state/limits (actions fetch imkanı)](https://docs.convex.dev/production/state/limits)
**Bizim için sonuç:** Kurulabilir ama rehberlik Firebase/Appwrite kadar hazır değil.

### AWS Amplify
**KISA CEVAP:** Evet; Pinpoint/SNS üzerinden FCM + APNs kanalları, `@aws-amplify/backend-notifications` ile Lambda tabanlı push delivery. Expo push servisi yerine doğrudan FCM/APNs kullanılır; yapılandırma çok parçalı.
**KANIT:** [npm: @aws-amplify/backend-notifications (FCM service JSON, APNs .p8)](https://www.npmjs.com/package/@aws-amplify/backend-notifications), [AWS Amplify features (Pinpoint)](https://aws.amazon.com/amplify/features/)
**Bizim için sonuç:** Çalışır ama kurulum/dokümantasyon yoğunluğu yüksek.

### Nhost
**KISA CEVAP:** Yok. Hasura event trigger → Nhost Function → FCM/APNs (boilerplate mevcut). Zamanlanmış broadcast (in-app bildirim insert) resmi rehberde.
**KANIT:** [docs.nhost.io/products/events/event-triggers](https://docs.nhost.io/products/events/event-triggers), [Hasura push örneği (FCM)](https://hasura.io/docs/2.0/event-triggers/samples/)
**Bizim için sonuç:** Supabase'e benzer elle kurulum.

---

## Soru 6 — Fiyatlandırma 2026 (ücretsiz tier, 1K/10K/100K kullanıcı, Türkiye'den ödeme)

| | Firebase | Supabase | Appwrite | PocketBase | Convex | Amplify | Nhost |
|---|---|---|---|---|---|---|---|
| Ücretsiz tier | Spark: 50K okuma/gün, 20K yazma/gün, 1GiB, 10GB egress | 2 proje, 500MB DB, 50K MAU, 5GB egress, 2M realtime mesaj, 500K edge fn (7 gün duraklama) | 75K MAU, 5GB bant, 2GB depolama, 750K execution, 2M realtime mesaj, 250 bağlantı | tamamen ücretsiz (self-host) | 1M fonksiyon çağrısı, 0.5GB DB, 20 GB-sa action, 6 geliştirici | AWS Free Tier 12 ay ($200 kredi) | 1GB DB, 1GB depolama, 5GB egress, 1 proje (7 gün duraklama) |
| Ücretli başlangıç | Blaze kullandıkça öde | Pro $25/ay (+compute) | Pro $25/ay | sunucu maliyeti (~$5-15) | Professional $25/**geliştirici**/ay | kullandıkça öde | Pro $25/ay |
| ~1K kullanıcı | ~$0-12/ay | $0 (Free) | $0 (Free) | $5-15 VPS | $0-25 | ~$0-10 | $0 |
| ~10K kullanıcı | ~$25-35/ay | Free→Pro geçiş ($25-50) | $0-25 | $5-15 VPS (yeterli) | $25-75 (ekip) | ~$20-60 | $25 |
| ~100K kullanıcı | ~$130-300/ay (okuma ağırlıklı) | $25-50 (100K MAU dahil; aşım $0.00325/MAU) | $25+ (200K MAU dahil) | tek sunucu riskli; ölçek sınırı | $100-300+ (fonksiyon/I-O sayaçları) | $100-500+ (öngörülemez) | $25-50 (Pro, 10GB DB limitine dikkat) |
| Türkiye'den ödeme | USD, Google ödemeler (TR kart kabul) | USD, Stripe tabanlı (TR kredi kartı genelde kabul edilir; TL yok) | USD, Stripe tabanlı | yok (kendi sunucun) | USD | USD, AWS | USD, Stripe (docs: "Stripe Customer Portal") |

**Kanıtlar:**
- Firebase: [firebase.google.com/pricing](https://firebase.google.com/pricing), [budgetforge.dev Firebase 2026](https://www.budgetforge.dev/tools/firebase-pricing-2026) (5K DAU ≈ $12/ay, 50K DAU ≈ $134/ay, harcama tavanı yok), [Firestore billing örneği](https://firebase.google.com/docs/firestore/billing-example)
- Supabase: [supabase.com/pricing](https://supabase.com/pricing), [docs billing-on-supabase](https://supabase.com/docs/guides/platform/billing-on-supabase), [costbench.com Tem 2026](https://costbench.com/software/database-as-service/supabase/free-plan/), [toolpick.dev Tem 2026](https://www.toolpick.dev/blog/supabase-pricing-2026-real-costs) (gerçek üretim $30-50/ay)
- Appwrite: [appwrite.io/pricing](https://appwrite.io/pricing), [realtime limit changelog](https://appwrite.io/changelog/entry/2026-03-19), [hafencity.dev (Pro $25, Eyl 2025)](https://hafencity.dev/en/blog/best-firebase-alternatives)
- PocketBase: [devtoolreviews (VPS $5-15)](https://www.devtoolreviews.com/reviews/supabase-vs-firebase-vs-appwrite-vs-pocketbase-2026), [PB GitHub](https://github.com/pocketbase/pocketbase)
- Convex: [convex.dev/pricing](https://www.convex.dev/pricing), [budgetforge.dev Convex Tem 2026](https://www.budgetforge.dev/tools/convex-pricing-2026) (DB I/O tarama ücreti uyarısı), [enterprise-pricing.pdf](https://www.convex.dev/enterprise-pricing.pdf)
- Amplify: [aws.amazon.com/amplify/pricing](https://aws.amazon.com/amplify/pricing/), [AppSync pricing](https://aws.amazon.com/appsync/pricing/)
- Nhost: [nhost.io/pricing](https://nhost.io/pricing), [frontdeskreview.com Haz 2026](https://frontdeskreview.com/software/backend-as-a-service/nhost/), [docs.nhost.io/platform/cloud/billing](https://docs.nhost.io/platform/cloud/billing/)

**Bizim için sonuç:** 1K-10K kullanıcıda hemen hepsi ucuza biner (Firebase/Supabase/Appwrite free tier'lari yeterli). 100K'ya doğru: Firebase okuma bazlı şişer ve **harcama tavanı yok** (en büyük riski); Supabase/Appwrite sabit tabanlı ($25) ve 100K MAU'ya kadar dahil — en öngörülebilir. PocketBase en ucuz ama tek sunucu; Convex geliştirici başına $25 ile ekip büyüdükçe pahalanır; Amplify karmaşık ve öngörülemez. TL ödeme hiçbirinde yok — hepsi USD/Stripe tabanlı (TR kredi kartı genel kabul görür; bu varsayım doğrulama gerektirir).

---

## Soru 7 — Üretim olgunluğu (bakım, topluluk, veri kaybı riski, self-host, yedekleme)

| | Firebase | Supabase | Appwrite | PocketBase | Convex | Amplify | Nhost |
|---|---|---|---|---|---|---|---|
| Bakım durumu | Google, maksimum | Çok aktif; Haz 2026'da $10.5B değerleme, ~10M geliştirici | Aktif; Cloud GA; v1.6/1.7 stabil | Tek geliştirici (ganigeorgiev), **v1.0 öncesi uyumsuzluk uyarısı** | Aktif; genç | AWS, maksimum | Aktif (PG 18.1 destek, Şub 2026) |
| Topluluk | En büyük | 78k+ ★, en büyük açık kaynak | 55k+ ★ | 60k ★ ama tekil bakım | Orta, ekosistem yeni | Çok büyük | Küçük/orta |
| Veri kaybı riski | Çok düşük | Çok düşük (Pro: günlük yedek 7 gün; Free: yedek yok) | Düşük (Cloud yedekleme; self-host sende) | Orta: yedekleme tamamen sende (`pb_data`); Nis 2026'da SQLite sürücü hatası olayı (#7627) | Düşük (cloud), self-host sende | Çok düşük | Düşük (Pro: günlük yedek + PITR) |
| Self-host | ❌ (emülatör) | ✅ Docker Compose/K8s (orta zorluk) | ✅ Docker (kolay) | ✅ tek binary (1 dakika) | ✅ OSS (2025'ten beri) | ❌ | ✅ Docker Compose |
| Free tier yedeği | ✅ (GCP managed) | ❌ (Free'de indirilebilir yedek/PITR yok, 7 gün duraklama) | n/a | ❌ (kendin) | n/a | ✅ (AWS) | ❌ (Pro'da yedek) |

**Kanıtlar:** [youngju.dev 2026](https://www.youngju.dev/blog/culture/2026-05-14-baas-comparison-2026-supabase-firebase-pocketbase-appwrite-convex-instantdb-deep-dive.en), [hafencity.dev (Supabase $10.5B, ~10M dev)](https://hafencity.dev/en/blog/best-firebase-alternatives), [pocketbase.io/docs (v1.0 öncesi uyarısı)](https://pocketbase.io/docs/), [PB GitHub (60k ★, tek yazar)](https://github.com/pocketbase/pocketbase), [PB issue #7627 (SQLite sürücü hatası)](https://github.com/pocketbase/pocketbase/issues/7627), [PB discussion #2827 (tek geliştirici, production tavsiyesi değil)](https://github.com/pocketbase/pocketbase/discussions/2827), [jetadmin.io Supabase (Pro yedekleri)](https://www.jetadmin.io/blog/supabase-pricing-2026-guide-to-plans-limits-and-real-world-costs/), [unsubbed.co Nhost](https://unsubbed.co/tools/nhost/)

**Bizim için sonuç:** Ticari bir uygulama için PocketBase'in "v1.0 öncesi, tek bakımcı, yedekleme sende" profili en riskli. Firebase/Supabase/Amplify en düşük risk. Supabase'in Free'de yedeksiz olması ve 7 gün duraklaması üretimde Pro'yu zorunlu kılıyor ($25/ay). Self-host cazibesi (veri egemenliği/maliyet) operasyon yükü getirir: yedek, izleme, güvenlik yaması — 1 kişilik ekip için gerçek maliyet.

---

## Soru 8 — Firebase JS SDK'dan geçiş zahmeti (auth + Firestore CRUD + likes/matches)

**KISA CEVAP (genel):** Orta-büyük. Kaynaklara göre tipik bir orta ölçekli uygulama için **2-4 hafta**, karmaşık uygulamalar için bir çeyrek. En zor parçalar: (1) NoSQL→SQL şema yeniden tasarımı, (2) güvenlik kuralları→RLS (birebir çevrilmez, yeniden yazılır; unutulan tabloda RLS kapalıysa veri herkese açık — bilinen göç tuzağı), (3) auth şifrelerinin taşınması (Firebase scrypt hashi Supabase'e doğrudan taşınmaz → şifre sıfırlama/magic link kampanyası), (4) Cloud Functions→Edge Functions/trigger yeniden yazımı, (5) realtime API desenleri (`onSnapshot` → `postgres_changes`).
**KANIT:** [supabase.com/docs/guides/platform/migrating-to-supabase/firestore-data](https://supabase.com/docs/guides/platform/migrating-to-supabase/firestore-data) (resmi araçlar), [rapidevelopers.com (2-4 hafta tahmini)](https://www.rapidevelopers.com/firebase-tutorial/how-to-migrate-from-firebase-to-supabase), [ossalt.com (2-4 hafta, görev puanları)](https://ossalt.com/guides/how-to-migrate-from-firebase-to-supabase-2026), [ptkd.com (dörtlü göç + güvenlik uyarısı)](https://ptkd.com/journal/migrate-firebase-to-supabase-guide), [frontendhorizon.com (gerçek vaka: 6 hafta, $580→$25)](https://www.frontendhorizon.com/blog/migrating-from-firebase-to-supabase-the-real-cost-and-the-step-by-step-plan)

**Alternatiflere göre farklar:**
- **Supabase:** En kısa yol (SDK deseni Firebase'e benzer, resmi göç araçları var). Yine de 2-4 hafta.
- **Appwrite:** Doküman modeli Firestore'a yakın (MariaDB üstüne soyutlama); CRUD çevirisi mekanik, ama auth oturum modeli ve permissions sistemi farklı. SDK deseni benzer ([encore.dev](https://encore.dev/articles/firebase-alternatives)).
- **PocketBase:** API basit, geçiş hızlı olur; ama veri modeli ve ölçek farkı yüzünden orta vadede tekrar göç riski.
- **Convex:** Client kodun tamamı yeniden yazılır (sorgular fonksiyona döner); veri motoru özel → göç tek yönlü ([encore.dev](https://encore.dev/articles/firebase-alternatives)).
- **Amplify:** En büyük eşik: Firestore→DynamoDB (aynı doküman tipi ama query dili tamamen farklı), Security Rules→IAM/AppSync auth, GraphQL öğrenme.
- **Nhost:** Firestore→GraphQL; resolver yok ama GraphQL şeması ve Hasura metadata'sı öğrenilir; JWT/session modeli değişir.

**Bizim için sonuç:** Mevcut kodda auth + Firestore CRUD + likes/matches koleksiyonları var. Firebase'de kaldığımız sürece göç maliyeti sıfır. Geçiş kararı verilirse **tek gerçekçi hedef Supabase** (en kısa, resmi araçlı, en çok örnekli yol); yine de ~2-4 hafta + şifre sıfırlama + RLS yeniden yazımı beklenmeli. Şu anki uygulama lansman öncesi olduğu için "göç için en uygun zaman şimdi" denebilir — ama karşılığında 2-4 hafta geliştirme durur.

---

## Soru 9 — Türkiye / KVKK: verinin yaşadığı yer, sunucu konumu

**Yasal çerçeve (2026):** Türkiye'de özel sektör için **zorunlu veri yerelleştirme yok**. 7499 sayılı Kanun (12.03.2024, yürürlük 01.06.2024) ile KVKK m.9 yenilendi; yurt dışı aktarım üç aşamalı: (1) Kurul'un "yeterlilik kararı" (henüz hiçbir ülke için ilan edilmedi), (2) **uygun güvenceler** — Standart Sözleşme (SCC; 10.07.2024 yönetmeliği ile 4 senaryo için metinler yayınlandı), BCR veya taahhütname, (3) arızi haller. SCC imzalanınca **5 iş günü içinde KVKK'ya bildirim zorunlu**. İhlal cezaları: bildirim ihlali 90.308–1.806.177 TL; hukuka aykırı aktarım 17 milyon TL sınırını aşabiliyor (2026 yeniden değerleme ile).
**KANIT:** [kvkk.gov.tr Yurt Dışına Aktarım](https://www.kvkk.gov.tr/Icerik/2053/Yurtdisina-Aktarim), [KVKK Rehber PDF](https://www.kvkk.gov.tr/Icerik/8142/Kisisel-Verilerin-Yurt-Disina-Aktarilmasi-Rehberi), [abk.av.tr 2026 analizi](https://abk.av.tr/kvkk-yurt-disi-veri-aktarimi-2026/), [bilalalyar.av.tr 2026](https://bilalalyar.av.tr/yurt-disina-veri-aktarimi-kvkk-2026/), [mondaq 2026](https://www.mondaq.com/turkey/privacy-protection/1740066/kvkk-yurt-d%C4%B1%C5%9F%C4%B1na-veri-aktar%C4%B1m%C4%B1-rehberi-2026-g%C3%BCncel-d%C3%BCzenlemeler)

**Sunucu konumu seçenekleri:**
- **Firebase/Firestore:** bölge seçilebilir — Türkiye'ye en yakın `europe-west` (Belçika) / `europe-west3` (Frankfurt). Türkiye'de Firebase veri merkezi yok.
- **Supabase:** Frankfurt (`eu-central-1`), Zürih, Londra, Stockholm dahil somut bölge seçimi; veri o bölgede saklanır; DPA + SCC mevcut. [supabase.com/docs/guides/platform/regions](https://supabase.com/docs/guides/platform/regions), [GDPR rehberi](https://supabase.com/docs/guides/security/gdpr-compliance), [DPA](https://supabase.com/legal/customer-resources/data-processing-addendum)
- **Appwrite Cloud:** Frankfurt (FRA) hazır, Amsterdam/Londra "yakında"; veri bölgede kalır. [appwrite.io/docs/products/network/regions](https://appwrite.io/docs/products/network/regions)
- **PocketBase / Appwrite self-host:** veriyi **Türkiye'de** bir VPS'e koyabilirsin — KVKK açısından en temiz konum (hiç aktarım yok), ama operasyon riski sende.
- **Convex:** AB (EU West) ve ABD bölgeleri ([enterprise-pricing.pdf](https://www.convex.dev/enterprise-pricing.pdf)).
- **Amplify:** eu-central-1 (Frankfurt) dahil tam AWS bölge kontrolü; veri bölgede tutulabilir.
- **Nhost:** AB varsayılan (Stockholm merkezli şirket; EU data hosting). [europeanstack.com](https://www.europeanstack.com/software/nhost)

**Bizim için sonuç:** Seçilen BaaS ne olursa olsun veri yurt dışında kalacak (Türkiye veri merkezi hiçbirinde yok) ve SCC + KVKK bildirimi ile uyum sağlanacak — bu tümünde aynı iş. KVKK açısından tek fark yaratan senaryo: self-host (PocketBase/Appwrite) ile veriyi Türkiye'de tutmak. Aydınlatma metni, açık rıza (özel nitelikli veri — burç/numeroloji sayılabilecek veriler için dikkat), VERBİS kaydı ve veri işleme sözleşmeleri her iki durumda da gerekli. 2026'da yürürlükte olan rejim GDPR-uyumlu SCC'lerle paralel olduğundan Firebase'de kalmanın KVKK açısından alternatiflere göre dezavantajı yoktur.

---

## Sonuç — NumeraMatch için öneri

### Karar: **Firebase'de kal.** (En azından şu aşamada; koşullu geçiş planı aşağıda.)

**Gerekçe:**

1. **Göç maliyeti şu anki kazanımdan büyük.** Uygulama zaten Firebase JS SDK v12 üzerinde: auth (email/password), Firestore CRUD, likes/matches koleksiyonları, Cloud Functions v2. Tüm kaynaklar Firebase→Supabase tipi göç için **2-4 hafta** + şifre sıfırlama/RLS yeniden yazımı diyor ([ossalt](https://ossalt.com/guides/how-to-migrate-from-firebase-to-supabase-2026), [rapidevelopers](https://www.rapidevelopers.com/firebase-tutorial/how-to-migrate-from-firebase-to-supabase)). Lansman öncesi bu haftalar ürün geliştirmeden çalınır; karşılığında kazanılacak şey şu an için fiyat (Firebase 1K-10K kullanıcıda ≈ $0-35/ay) ve SQL esnekliği (PostGIS) — ikisi de 100K kullanıcıdan önce kritik değil.

2. **Uygulamanın üç kilit özelliği Firebase'in en güçlü olduğu alanda.** (a) Mobil/offline sync: Firestore `onSnapshot` + offline önbellek hâlâ sınıfının en iyisi — Supabase dahil hiçbiri bu olgunlukta değil ([youngju.dev](https://www.youngju.dev/blog/culture/2026-05-14-baas-comparison-2026-supabase-firebase-pocketbase-appwrite-convex-instantdb-deep-dive.en): "For mobile + offline sync? Firebase first"). (b) Push: FCM yerleşik + Expo push planı bozulmadan devam eder; Supabase/Appwrite'da push kurulur ama Appwrite hariç hepsi elle. (c) Coğrafi sorgu: Firestore native geopoint mevcut kodda çalışıyor; PostGIS daha güçlü ama "yakınındaki kişiler" MVP'si için fark belirleyici değil.

3. **Fiyat modeli 100K'ya kadar lehte.** Firebase'in Blaze modeli okuma başına ücretlendirme ile 50K DAU ≈ $134/ay, 5K DAU ≈ $12/ay ([budgetforge](https://www.budgetforge.dev/tools/firebase-pricing-2026)); Supabase Pro sabit $25-50/ay. Aradaki fark bu kullanıcı ölçeğinde küçük; Firebase'in **harcama tavanının olmaması** tek gerçek risk — bunu "budget alerts + sorgu denetimi" ile yönetmek göçten ucuz.

4. **KVKK tarafında Firebase dezavantajlı değil.** Türkiye'de yerelleştirme zorunluluğu yok; veri ister ABD ister AB'de olsun SCC + 5 iş günü bildirimi ile uyum sağlanır ([KVKK](https://www.kvkk.gov.tr/Icerik/2053/Yurtdisina-Aktarim)). Seçeneklerin hiçbirinde Türkiye veri merkezi yok — bu eksen karar değiştirmez.

5. **Supabase, geçiş gerekirse tek gerçekçi hedef** — SDK deseni Firebase'e yakın, resmi `firebase-to-supabase` araçları, PostGIS, sabit fiyat ve self-host kaçış yolu ile kilit riski en düşük olan alternatif ([encore.dev](https://encore.dev/articles/firebase-alternatives), [supabase migration docs](https://supabase.com/docs/guides/platform/migrating-to-supabase/firestore-data)). Bu yüzden bugün yapılacak doğru şey **göç değil, "göçe hazır olma"**:

### Önerilen aksiyonlar (şimdi)
- Blaze'de **budget alerts ve sorgu sınırları** kur; Firestore sorgularında `limit` disiplini (göç yazılarındaki $5.400/ay'lık sınırsız sorgu vakası dersi — [budgetforge](https://www.budgetforge.dev/tools/firebase-pricing-2026)).
- KVKK dosyasını şimdi kur: aydınlatma metni, açık rıza akışları (burç/numeroloji = özel nitelikli veriye yakın), VERBİS, veri işleme sözleşmesi; Firebase bölgesini `europe-west` (Belçika) olarak sabitle.
- Veri modelini **Postgres'e taşınabilir** şekilde tutmaya başla: likes/matches/chat mesajlarında ilişkisel düşün (bir koleksiyon = bir tablo ilkesi); Firestore'a gömülü array-of-documents'tan kaçın — bu, 2-4 haftalık göçü ileride 1 haftaya indiren en ucuz sigorta.

### Tetikleyiciler (geçiş kararı verilecek anlar)
- 🔴 Aylık Firebase faturası ~$100'ü geçerse (Blaze modeli orada konforlu olmaktan çıkar).
- 🔴 Kullanıcı tabanı 50K+ MAU'ya yaklaşırsa (Supabase Pro'nun 100K MAU dahil olduğu sabit fiyat net avantaja döner).
- 🟡 PostGIS gücüne ihtiyaç duyulan bir özellik gündeme gelirse (karmaşık konum eşleştirme, "bölgemdeki uyum oranları" analitiği).
- 🟡 Firestore'un otomatik indeks/karmaşık sorgu sınırına takılırsa.
- ⚠️ PocketBase ve Convex'e geçiş önerilmez: PocketBase v1.0 öncesi + tek bakımcı + ticari ölçek riski ([PB docs](https://pocketbase.io/docs/)); Convex özel DB motoru ile en yüksek kilitlenme ve veri göçü maliyeti ([encore.dev](https://encore.dev/articles/firebase-alternatives)). Amplify geo özelliği olmadığı için elenir (Soru 3). Nhost GraphQL eğrisi ve küçük toplulukla araya girecek bir avantaj sunmuyor.
