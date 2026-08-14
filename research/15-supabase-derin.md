# Supabase Derin Araştırma — NumeraMatch (Expo SDK 57 / RN 0.86 / Firebase → Supabase değerlendirmesi)

> Tarih: 14 Ağustos 2026 | Amaç: Firebase JS SDK v12 (Auth + Firestore + Cloud Functions v2) üzerine kurulu tanışma uygulamasının Supabase'e geçişinin mümkün/akıllıca olup olmadığını web araştırmasıyla belgelemek.
> Kapsam: yalnızca araştırma. Her başlıkta **KISA CEVAP + KANIT (URL + alıntı) + Bizim için sonuç**.

---

## 1. supabase-js: Expo/React Native kurulumu, Auth persistence (AsyncStorage), tuzaklar

**KISA CEVAP:** Çalışır ve resmî olarak desteklenir. `@supabase/supabase-js` + `@react-native-async-storage/async-storage` (ya da Expo SecureStore + AES şifreli "LargeSecureStore" deseni) Firebase'deki `persistence = AsyncStorage` ile birebir aynı işi yapar. Bilinen tuzaklar: (a) `react-native-url-polyfill` gereklidir, (b) mobilde `detectSessionInUrl: false` şart, (c) `autoRefreshToken` + AppState'e göre start/stopAutoRefresh yönetimi önerilir, (d) email doğrulaması varsa deep-link dönüşü kurulmalı, (e) Expo SDK 52+ sonrası localStorage polyfill (`expo-sqlite/localStorage/install`) alternatifi de resmî olarak öneriliyor.

**KANIT:**

- Expo resmî rehberi (29 Tem 2026 güncellemeli): https://docs.expo.dev/guides/using-supabase/
  > "Install and initialize the Supabase TypeScript SDK ... `npx expo install @supabase/supabase-js expo-sqlite` ... `auth: { storage: localStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }`"
- Supabase resmî Expo quickstart: https://supabase.com/docs/guides/getting-started/quickstarts/expo-react-native
  > "The code below uses Expo's localStorage polyfill to persist authentication sessions ... `import 'expo-sqlite/localStorage/install'`" — ve AsyncStorage varyantı: `npx expo install @supabase/supabase-js @react-native-async-storage/async-storage`
- supabase-js resmî "React Native options with AsyncStorage" örneği: https://supabase.com/docs/reference/javascript/initializing?example=react-native-options-async-storage
  > "auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }"
- SecureStore + AES şifreli session önerisi (resmî): https://supabase.com/docs/guides/getting-started/tutorials/with-expo-react-native
  > "If you wish to encrypt the user's session information, you can use `aes-js` and store the encryption key in Expo SecureStore ... A new 256-bit encryption key is generated ... stored inside Expo's SecureStore, while the value is encrypted and placed inside AsyncStorage." (SecureStore limiti 2048 bayt — bu yüzden bu desen var.)
- Topluluk üretim rehberi (May 2026) — AppState deseni: https://www.applighter.com/blog/the-complete-guide-to-supabase-auth-in-react-native-email-o-auth-apple-sign
  > "AppState.addEventListener('change', (state) => { if (state === 'active') supabase.auth.startAutoRefresh() else supabase.auth.stopAutoRefresh() })" — ayrıca: "email and password sign-in may require email verification before a session is created, so you need deep linking in place"
- Supabase RN Auth quickstart: https://supabase.com/docs/guides/auth/quickstarts/react-native
  > "Note: By default Supabase Auth requires email verification before a session is created ... implement deep link handling"

**Türkçe kaynaklar:** Resmî Türkçe döküman yok; ancak Türkçe kapsamlı rehberler mevcut:
- https://burakbalki.com.tr/blog/221/supabase-nihai-2026-rehberi-adim-adim-kurulum-ve-kullanim (May 2026 — CLI, migrasyon, RLS, auth örnekli, Türkçe)
- https://medium.com/devopsturkiye/vibe-coding-ile-otonom-i%CC%87%C3%A7erik-platformu-geli%C5%9Ftirmek-dc87c6fa998d (DevOps Türkiye Medium — Supabase + Vercel pratik tecrübesi: "ücretsiz planında bile sınırsız API isteği ... sürpriz fatura risklerini ortadan kaldırmaktadır")

**Bizim için sonuç:** Firebase Auth (email/password + AsyncStorage persistence) karşılığı birebir kurulabilir; kod taşınabilirliği yüksek. Firebase'de zaten AsyncStorage persistence kullandığımız için supabase-js'in `storage: AsyncStorage` ayarına geçiş mekanik. Tek gerçek iş: `signInWithPassword` çağrılarını ve session dinleyicilerini değiştirmek. Email doğrulama akışı Firebase'de nasılsa Supabase'de de aynı derinlikte düşünülmeli (deep link).

---

## 2. Realtime: sohbet kanalı için presence / broadcast / postgres_changes — 2026 durumu ve kotalar

**KISA CEVAP:** Üç mod da olgun ve üretimde kullanılıyor; ama **"kotasız" değil**. Fatura birimi "realtime mesajı": Free 2M, Pro 5M mesaj/ay, aşımı $2.50/milyon. Eşzamanlı bağlantı: Free 200, Pro 500, spend cap kaldırılırsa 10.000. Presence: kanal başına 100 kullanıcı, istemci başına 30 saniyede 5 çağrı (2026'da per-client rate limit eklendi). Kanallar bağlantı başına 100. Broadcast payload: Pro'da 3MB. postgres_changes'te RLS ile 3000 bağlı istemci civarında ~3000 mesaj/sn tavan — bunun üstünde "public tablo + broadcast'a yeniden yayın" deseni öneriliyor.

**KANIT:**

- Realtime Limits (resmî, güncel): https://supabase.com/docs/guides/realtime/limits
  > "| Concurrent connections | Free 200 | Pro 500 | Pro (no spend cap) 10,000 | ... | Presence calls per client, per 30 seconds | 5 | 5 | 5 |" ve "Presence keys per object: 10", "Channels per connection: 100"
- Realtime mesaj faturalaması (resmî): https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages
  > "Free: 2 million ... Pro: 5 million, Over-Usage: $2.50 per 1 million messages" ve fan-out kuralı: "if a database change occurs and 5 clients listen to that event, it counts as 5 messages"
- Realtime benchmarks (resmî): https://supabase.com/docs/guides/realtime/benchmarks
  > "If you are using Postgres Changes at scale, you should consider using a separate 'public' table without RLS ... or re-stream the changes to your clients using a Realtime Broadcast." RLS açıkken: 3,000 bağlı istemci → toplam ~3,000 mesaj/sn tavan, p95 ~616ms (medium instanceda).
- 2026 üretim deneyimi: https://www.agilesoftlabs.com/blog/2026/05/supabase-realtime-in-production-what
  > "Leaked channels are the #1 cause of hitting connection limits. Always call supabase.removeChannel(channel) on unmount" / "Presence has a stale-state bug after tab visibility changes" / "Postgres Changes (50–200ms), Broadcast (<50ms), Presence (CRDT-based)"
- Per-client presence rate limiting (Şub 2026 PR, v2.76.0): https://github.com/supabase/realtime/pull/1705
  > "Each client is limited to a configurable number of presence calls within a time window (defaults to 5 calls per 30 seconds)"
- Broadcast replay: yalnızca DB'den broadcast edilenler 72 saat saklanır, limit 25 mesaj: https://supabase.com/docs/guides/realtime/broadcast

**Bizim için sonuç:** Sohbet için doğru desen: mesajlar `messages` tablosuna INSERT (kalıcılık) + `postgres_changes` ile abonelik (50–200ms gecikme kabul edilebilir), "yazıyor..." gibi yüksek frekanslı olaylar için `broadcast`, çevrimiçi durumu için `presence`. 10K kullanıcılı bir uygulamada eşzamanlı bağlantı 500'ü geçmezse Pro plan (500 bağlantı) yeterli; mesaj kotası 5M/ay — mesaj başına 2 teslimat (alıcı+DB) sayarsak 1M sohbet mesajı/ay içinde rahat. Kanal sızıntısı (removeChannel yapmamak) en büyük operasyonel risk — kod incelemesinde bunu kural yapmalıyız.

---

## 3. PostGIS: konum tabanlı yakınlık sorgusu (ST_DWithin) vs Firebase geoquery

**KISA CEVAP:** Supabase'de PostGIS hazır gelir; "yakındaki kullanıcılar" sorgusu tek SQL fonksiyonu (`ST_DWithin` + `<->` KNN sıralama) ve GIST index ile yapılır. Firebase'in `geopoint` + `geohash`/arangodaki "native lat/lng sorgusu" aslında emülasyondu (Firestore'da native mesafe sorgusu yoktur, range üzerinden geohash önek sorgusu yapılır). PostGIS bireysel mesafe filtreleri, sıralama, sınır kutusu gibi yetenekleri tek sorguda sunar ve doğru. Fark: iki basit nokta sorgusu yerine SQL fonksiyonu yazıp RPC ile çağırmak gerekir.

**KANIT:**

- Supabase resmî PostGIS rehberi: https://supabase.com/docs/guides/database/extensions/postgis
  > "Sorting datasets from closest to farthest ... PostGIS can handle it with the use of the `<->` operator ... uses the spatial index when used within order by clause" (yakın sıralama fonksiyonu örneği: `nearby_restaurants(lat, long)`)
- StackOverflow (ST_DWithin sınırlı sorgu): https://stackoverflow.com/questions/77424611/supabase-postgis-sql-function-to-return-records-within-given-distance-from-user
  > "Use `st_dwithin()` directly instead of measuring the distance ... it'll first check this range quickly at bounding box level before proceeding to apply the actual distance filter" + GIST index: `create index ... using GIST (location)`
- KNN + radius örneği (2025): https://heiko.rothkranz.net/posts/querying-postgis-columns-with-supabase-and-typescript/
  > "extensions.st_dwithin(...) — 1km radius filter via PostgREST-callable function"
- Tanışma uygulaması şablonu (boilerplate olarak geolocation+PostGIS+plv8): https://github.com/saidheerajv/supabase-geodb
  > "used as a boilerplate for Business listing applications, real estate applications, local dating apps, Local socialising applications"

**Bizim için sonuç:** Firebase'in geo sorgusu "docun içinde lat/lng + geohash range" emülasyonuydu; Supabase'de bu iş gerçek bir DB yeteneği. NumeraMatch'in "yakınımdaki profiller" akışı için: `users.location geography(Point, 4326)` kolonu + GIST index + `nearby_users(lat, lng, radius_m)` fonksiyonu + RLS'li RPC yeterli. Firestore'dan daha güçlü; iş yükü "geohash aralığı hesaplama kodu"nu silip tek SQL fonksiyonu yazmak.

---

## 4. Edge Functions: Deno, günlük 08:00 push (pg_cron), FCM topic yerine ne?

**KISA CEVAP:** Günlük 08:00 push için resmî, yerleşik çözüm **Supabase Cron (pg_cron) + Edge Function (Deno)** birlikteliğidir: pg_cron `net.http_post` ile Edge Function'ı tetikler; Edge Function Expo Push API'ye (`exp.host/--/api/v2/push/send`) istek atar. Edge Function zaman aşımı 30sn, Deno runtime, `npm:` importları destekliyor. FCM topic'lere karşılık: Supabase'de push, **cihaz token'larını (ExpoPushToken) tabloda tutup per-kullanıcı göndermek** + DB webhook ile olay-bazlı push göndermek şeklinde yapılır; "topic" mantığını sen kendin sorguyla (örn. `WHERE push_enabled = true`) üretirsin. Ayrıca Edge Functions 2025'ten beri DB queue (pgmq) ile dayanıklı işleme deseni destekliyor.

**KANIT:**

- Resmî "Scheduling Edge Functions": https://supabase.com/docs/guides/functions/schedule-functions
  > "The hosted Supabase Platform supports the pg_cron extension ... In combination with the pg_net extension, this allows us to invoke Edge Functions periodically on a set schedule" (`cron.schedule('invoke-function-every-minute', '* * * * *', $$ select net.http_post(...) $$)`)
- Resmî Cron modülü: https://supabase.com/docs/guides/cron
  > "Supabase Cron is a Postgres Module that simplifies scheduling recurring Jobs with cron syntax and monitoring Job runs inside Postgres ... can run anywhere from every second to once a year"
- Resmî push örneği (Expo + Edge Function + DB webhook): https://supabase.com/docs/guides/functions/examples/push-notifications?platform=expo
  > `fetch('https://exp.host/--/api/v2/push/send', { headers: { Authorization: Bearer ${Deno.env.get('EXPO_ACCESS_TOKEN')} }, body: { to: data?.expo_push_token, ... } })` — "All the hassle with device information and communicating with Firebase Cloud Messaging (FCM) or Apple Push Notification Service (APNs) is done behind the scenes" (Expo Push Service)
- Aynı sayfanın FCM varyantı (isteyene doğrudan FCM v1): https://supabase.com/docs/guides/functions/examples/push-notifications?platform=fcm
  > `https://fcm.googleapis.com/v1/projects/.../messages:send` — FCM service account key'i Edge Function'da saklayıp doğrudan FCM'e de gidilebiliyor.
- Dev.to (Nis 2026): https://dev.to/kanta13jp1/supabase-edge-functions-advanced-deno-webhooks-scheduled-jobs-and-multi-tenant-patterns-13jd
  > "Scheduled Jobs with pg_cron + pg_net ... daily digests, churn detection, and reminder emails" + "On the Edge Function side, validate the Authorization header against your service key"
- Büyük işler için Cron+Queue resmî blog (Eyl 2025): https://supabase.com/blog/processing-large-jobs-with-edge-functions
  > "Collection: Cron jobs run Edge Functions that discover work and add tasks to queues ... Edge Functions have time limits, so you process one item at a time" — toplu push (10K kullanıcıya tek tek gönderme) için böl-yönet deseni resmî olarak anlatılıyor.

**Bizim için sonuç:** 08:00 cron + Expo push: `cron.schedule('daily-0800', '0 5 * * *', net.http_post → /functions/v1/daily-digest-push)` (08:00 Türkiye = 05:00 UTC, yaz/kış saati için ayrıca not). Edge Function içinde "bugün swipe atmamış ve push onayı açık kullanıcılar" sorgusu → Expo Push API batch (10K cihaz için batch'lerle; Edge Function 30sn limitine takılmamak için pgmq queue deseni). FCM topic kaybı önemsiz çünkü Expo Push Service zaten FCM/APNs'i arkada halleder; "topic"i biz sorguyla üretiyoruz. Firebase'deki `functions.pubsub.schedule` karşılığı tamamen karşılanıyor.

---

## 5. Veri modeli: Firestore (users, likes/{from}_{to}, matches, chats subcollection) → Postgres şeması + index + RLS

**KISA CEVAP:** Çeviri doğal ve neredeyse birebir: her koleksiyon bir tablo olur; `likes/{from}_{to}` compound key → `UNIQUE(from_user_id, to_user_id)` + kontrol edilmiş sıralama (from < to ya da iki yönlü mantık için CHECK). Chat subcollection → `matches` + `messages` tabloları (ya da room_participants deseni). Index'ler: UNIQUE constraint'ler + `to_user_id` (akış sorgusu), `messages(conversation_id, created_at)`, `users.location` GIST, RLS kolonları btree. **RLS yeterli ve doğru** — Firestore rules yerine geçer ve dahası: Supabase mimarisinde güvenlik sınırı RLS'dir; ancak "RLS açık" ile "güvenli" aynı şey değildir (bkz. bölüm 9), tabloları yayınlamadan önce bütün kullanıcı-işlemlerine policy yazılmazsa veri halka açılır.

**KANIT:**

- Tanışma uygulaması şema örneği (users/likes/matches, UNIQUE+RLS'li, 2025): https://github.com/machadop1407/fullstack-dating-app
  > "CREATE TABLE public.likes (id UUID ..., from_user_id UUID REFERENCES public.users(id), to_user_id UUID ..., UNIQUE(from_user_id, to_user_id))" + "CREATE POLICY 'Users can view their own likes' FOR SELECT USING (auth.uid() = from_user_id OR auth.uid() = to_user_id)"
- Supabase resmî sohbet RLS deseni (rooms/room_participants/messages + `is_room_participant` SECURITY DEFINER fonksiyonu): https://supabase.com/blog/flutter-authorization-with-rls
  > "create policy 'Users can view messages on rooms they are in.' on public.messages for select using (is_room_participant(room_id)); ... for insert with check (is_room_participant(room_id) and profile_id = auth.uid())"
- Realtime'e tablo ekleme (sohbet için şart): https://supabase.com/docs/guides/realtime/postgres-changes
  > "Go to your project's Publications settings, and under supabase_realtime, toggle on the tables you want to listen to"
- "RLS yeterli mi?" sorusuna göç rehberi cevabı: https://ptkd.com/journal/migrate-firebase-to-supabase-guide
  > "you must enable Row Level Security on every table and write those policies before you import data and expose the tables ... a Postgres table without RLS enabled is fully readable and writable by anyone with your public API key"

**Önerilen şema (araştırma sentezi, uygulama değil):**

```sql
-- users = auth.users + profil bilgileri
create table public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  display_name text not null, gender text, birthdate date,
  bio text, photos jsonb default '[]',
  location geography(Point, 4326),            -- PostGIS
  preferences jsonb default '{}',
  push_enabled boolean default true,
  expo_push_token text,
  created_at timestamptz default now()
);
create index users_location_gist on public.users using gist (location);

create table public.likes (
  from_user_id uuid references public.users(id) on delete cascade,
  to_user_id   uuid references public.users(id) on delete cascade,
  created_at   timestamptz default now(),
  primary key (from_user_id, to_user_id)      -- Firestore'daki {from}_{to} key karşılığı
);
create index likes_to_user_idx on public.likes (to_user_id);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  user1_id uuid not null references public.users(id),
  user2_id uuid not null references public.users(id),
  created_at timestamptz default now(),
  check (user1_id < user2_id),                -- çift kaydı engelle
  unique (user1_id, user2_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references public.users(id),
  content text not null,
  created_at timestamptz default now()
);
create index messages_match_idx on public.messages (match_id, created_at);
alter publication supabase_realtime add table public.messages; -- sohbet için

-- RLS (her tabloda + her işlemde policy, unutulursa veri sızıntısı)
alter table public.users enable row level security;
-- "anon" görünürlük kısıtlı; profiller yalnızca gerçek kullanıcıların görebileceği alanlarla
-- matches/messages: auth.uid() in (user1_id, user2_id) / is_participant(match_id)
```

**Bizim için sonuç:** Firestore rules'u birebir SQL policy'lere çeviriyoruz: `likes` → sadece `from_user_id = auth.uid()` yazabilir, iki taraf da okuyabilir; `matches/messages` → katılımcı kontrolü (is_participant SECURITY DEFINER fonksiyonu, Flutter blogundaki desen). Chat subcollection yerine `messages` tablosu + publication ekleme daha güçlü (çoğu sorgu tek SQL). RLS "yeterli ve doğru" ama sıfır tolerans disiplini gerektirir — testlerde anon key ile her tabloya boş sonuç doğrulayan otomatik test şart (bölüm 9).

---

## 6. Fiyatlandırma 2026: Free/Pro, 10K kullanıcı gerçek maliyeti, Türkiye'den ödeme

**KISA CEVAP:** Free: $0 (2 proje, 50.000 MAU, 500MB DB, 1GB storage, 5GB egress — 1 hafta hareketsizlikte pause). Pro: $25/ay taban + compute (Micro dahil $10 kredi; Small $15, Medium $60, Large $110, XL $210 ek). 10.000 kullanıcılı bir uygulama Pro'da **$25–$35/ay** bandına oturur (MAU 100K'ya kadar dahil; 10K kullanıcı hiç aşım yapmaz; realtime 5M mesaj dahil; edge function 2M çağrı dahil). Aşım kalemleri: MAU >100K $0.00325/birim, egress >250GB $0.09/GB, realtime >5M $2.5/M, disk >8GB $0.125/GB. Türkiye'den ödeme: **sadece kredi kartı** (Visa/Mastercard/Amex/JCB/UnionPay/Cartes Bancaires), fatura USD, ödeme tutarı kart bankası TL çevirir; ödeme kuruluşu Singapur'dur — "Payments are always in USD and may show up as coming from Singapore" (bazı Türk bankaları yurt dışı işlem izni/3DS isteyebilir). TL/kredi kartı ile ödeme mümkün ama banka döviz kuru + komisyon uygular.

**KANIT:**

- Resmî fiyat: https://supabase.com/pricing — "Free - from $0 ... 50,000 monthly active users, 500 MB database ... Pro - from $25/month ... 100,000 monthly active users (then $0.00325 per MAU) ... 8 GB disk (then $0.125 per GB) ... 250 GB egress (then $0.09 per GB)"
- Kullanım kotası tablosu (resmî): https://supabase.com/docs/guides/platform/billing-on-supabase
  > "Realtime Message Count: Free 2M / Pro 5M ... then $2.5 per million | Edge Function Invocations: Free 500K / Pro 2M ... then $2 per million"
- 2026 gerçek fatura analizi (üçüncü taraf): https://www.budgetforge.dev/tools/supabase-pricing-2026
  > "The $25 includes a $10 compute credit, which covers exactly one Micro instance (1 GB RAM). Any production database that needs more than 1 GB of RAM adds a separate compute charge: $60 Medium, $110 Large, $210 XL." — büyüyen SaaS örneği 333$/ay; ama "B. Live indie app: Pro + Micro = $25".
- Güncel plan/limit tablosu (Ağu 2026): https://omidsaffari.com/blog/supabase-pricing
  > "One Micro project: $25 plan + $10 compute - $10 credit = $25/month. One Small project: $30/month."
- Ödeme yöntemleri (resmî FAQ): https://supabase.com/docs/guides/platform/billing-faq
  > "We accept credit card payments only. ... Visa, Mastercard, American Express, JCB, China UnionPay, Cartes Bancaires ... All our invoices are issued in USD, but you can pay in any currency so long as the credit card provider allows charging in USD after conversion." + "Payments are always in USD and may show up as coming from Singapore ... Make sure you allow payments from Singapore and in USD."

**10K kullanıcı maliyet modeli (tahmin):**

| Kalem | Free | Pro (Micro) |
|---|---|---|
| Plan | $0 | $25 |
| Compute (kredi düşülmüş) | — | $0 |
| MAU 10K (100K dahil) | $0 | $0 |
| Realtime 1-2M mesaj (5M dahil) | $0 | $0 |
| Edge fn 50K çağrı (2M dahil) | $0 | $0 |
| Egress/depolama | 5GB/1GB içinde | içinde |
| **Toplam** | **$0** | **$25–30/ay** |

**Bizim için sonuç:** 10K kullanıcı aşamasında maliyet Firebase Spark/Blaze'den **daha öngörülebilir** (Firestore okuma/yazma başına ücretlendirme sürpriz yapabilir; Supabase'de API isteği sınırsız — resmî karşılaştırma sayfasının da iddiası bu). Türkiye'den ödeme: kart Visa/Mastercard ise sorun yok; kur farkı ve yurt dışı işlem ücreti bütçeye eklenmeli. Free tier'ın 1 haftalık pause'u prod kullanım için engel — prod için Pro şart değil ama pause riski nedeniyle önerilir.

---

## 7. Yedekleme, bölge seçimi (EU = KVKK dostu mu?), sunucu konumu

**KISA CEVAP:** Pro'da **günlük otomatik yedek, 7 gün saklama** (Team 14 gün, Enterprise 30 gün); Free'de yedek yok (CLI `db dump` önerilir). PITR ek ürün: 7 günlük tutma ~$100/ay (günlük yedeklerin yerine geçer). Bölge: veri egemenliği seçilebilir — Frankfurt `eu-central-1` mevcut ve "EU" genel grubu yerine spesifik bölge seçmek gerekir (genel "Europe" Londra/Zürih'i de içerebilir). DPA (Data Processing Agreement) + SCC'ler mevcut. KVKK açısından: KVKK resmî "veri egemenliği" şartı koymaz, ancak KVKK md.9 yurt dışına aktarımda KVKK Kurulu'nun "yeterli koruma" kararı veya açık rıza ister; AB ülkesi (Frankfurt) barındırma, yurt dışına aktarımı kapsamlı azaltır ve KVKK Kurulu'nun AB'ye veri aktarımına ilişkin yeterlilik kararı (2024 kararı) bu aktarımı kolaylaştırır. "Bölge seçmek tek başına uyumluluk değil" (yedekler, Edge Function çalıştırma bölgeleri, alt işleyiciler ayrı değerlendirilmeli).

**KANIT:**

- Yedekleme (resmî): https://supabase.com/docs/guides/platform/backups
  > "We automatically back up all Pro, Team, and Enterprise Plan projects on a daily basis. Pro Plan projects can access the last 7 days of daily backups." + PITR: "Pro, Team and Enterprise Plan projects can enable PITR as an add-on ... 7 days: ~$100/month, 14 days: ~$200, 28 days: ~$400" + "If you enable PITR, we will no longer take Daily Backups."
- Bölgeler (resmî): https://supabase.com/docs/guides/platform/regions
  > "Central EU (Frankfurt), eu-central-1 ... The 'Europe' general region includes London and Zurich, which are not EU member states." + "Region selection is a data-location control, not proof of regulatory compliance."
- GDPR resmî rehberi: https://supabase.com/docs/guides/security/gdpr-compliance
  > "Choosing a region is a data-location control and does not make your application GDPR compliant on its own. Backups, logs, data exported to external systems, Edge Function execution, and sub-processors can affect your data residency." + DPA adresi: https://supabase.com/legal/customer-resources/data-processing-addendum (SCC + İrlanda hukuku/yargı yetkisi, "governing law will be Irish law")
- 2026 DACH/UAB deneyimi: https://www.innopulse.io/insights/supabase-eu-data-residency — "We default all portfolio products to Supabase EU Frankfurt, the DSGVO posture it gives us, and the caveats."

**Bizim için sonuç:** KVKK uyumu için: projeyi **Frankfurt (eu-central-1)** bölgesinde aç; DPA'yı kabul et; kullanıcı sözleşmesinde "veriler AB/ Almanya'da saklanır" beyanı doğru olur. Günlük 7 gün yedek erken aşama için yeterli; PITR'yi kullanıcı sayısı gerçek üretim verisine ulaşınca ($100/ay) değerlendir. Firebase'de de veri konumu seçilebiliyordu; Supabase'de fark yok, ancak "EU" vs "Frankfurt" ayrımına dikkat (KVKK dokümanında "AB ülkesi" ifadesi kullanılacaksa genel EU grubu değil spesifik bölge seçilmeli).

---

## 8. Firebase → Supabase göçü: kodun ne kadarı değişir, araçlar var mı?

**KISA CEVAP:** Kod değişimi katman başına: **Auth servisi** %100 yeniden yazılır ama küçük (sıralı giriş/oturum API'si değişimi, ~1 modül). **Firestore servisi** (veri katmanı) %80-100 yeniden yazılır — çünkü NoSQL koleksiyon/query API'sinden PostgREST/`supabase.from()` API'sine geçilir; şema tasarımı baştan yapılır. **Cloud Functions v2** → Deno Edge Functions: TypeScript olduğu için gövde mantığı taşınabilir ama çalışma zamanı farkı (Node → Deno), trigger modeli (Firestore trigger → DB webhook/cron) ve onCall → HTTP değişir; tahmin: fonksiyon başına 0.5-1 gün. **Araçlar var**: resmî `supabase-community/firebase-to-supabase` (auth kullanıcı aktarımı — şifre hash'i scrypt parametreleriyle korunarak; Firestore koleksiyon → JSON → Postgres tablosu; Storage dosya taşıma). UID'ler Firebase'de string, Supabase'de UUID — araç `firebase_uid_to_supabase_uid` eşleme tablosu kurar. Toplam tahmin: 3-6 hafta tam zamanlı (2-4 hafta şema+veri katmanı+RPC, 1 hafta auth, 1 hafta functions/test/RLS), çift çalıştırma (dual-write) dönemiyle risk düşürülebilir.

**KANIT:**

- Resmî göç rehberleri: https://supabase.com/docs/guides/platform/migrating-to-supabase
  (Firebase Auth: https://supabase.com/docs/guides/platform/migrating-to-supabase/firebase-auth | Firestore Data: https://supabase.com/docs/guides/platform/migrating-to-supabase/firestore-data | Storage: https://supabase.com/docs/guides/platform/migrating-to-supabase/firebase-storage)
- Araç deposu: https://github.com/supabase-community/firebase-to-supabase
  > "For more advanced migrations ... verifying a user's existing Firebase password and updating that password in your Supabase project the first time a user logs in" (şifre korunumu) + "The toolkit creates a firebase_uid_to_supabase_uid mapping table"
- 2026 göç rehberi (adım sırası + uyarılar): https://toolchew.com/en/how-to-migrate-firebase-to-supabase/
  > Hizmet eşlemesi: "Firebase Auth → Supabase Auth: Medium — Scrypt hashes are preserved, but UUID format changes | Firestore → Postgres: High — document collections must be designed into relational tables | Cloud Functions → Edge Functions: Medium — runtime differences; most functions port cleanly" + "Migrate in this order: Auth → Firestore → Storage → Client SDK → RLS" + "Multi-document transactions → Postgres stored functions" (Firestore transaction'ları rpc()'e dönüşür, en çok zaman alan kısım bu)
- RLS güvenlik yeniden yazımı zorunluluğu: https://ptkd.com/journal/migrate-firebase-to-supabase-guide
  > "The part that most affects safety and cannot be copied over: Firebase Security Rules and Supabase Row Level Security are different mechanisms, so you reimplement your access control rather than migrate it"
- Resmî karşılaştırma sayfası (göç stratejisi): https://supabase.com/alternatives/supabase-vs-firebase
  > "Run both services side by side ... incrementally swap Firebase SDK calls for Supabase queries. Then normalize your data"

**Bizim için sonuç (iş tahmini, NumeraMatch):**

| Katman | Kod değişimi | Tahmini efor |
|---|---|---|
| Auth servisi (email/password + session) | ~%90 yeniden yazım (1 dosya, API sıralı) | 2-3 gün |
| Firestore servisi (users/likes/matches/chats) | ~%85-100 (query & transaction → supabase/RPC) | 2-4 hafta |
| Cloud Functions v2 (beğeni eşleşme, push, günlük) | ~%70 gövde taşınır; trigger/runtime değişir | 1-2 hafta |
| RLS (Firestore rules yerine) | %100 yeni (SQL policy + test) | 1 hafta |
| Veri göçü (mevcut kullanıcılar) | araçlar + hook'lar (likes compound key → PK) | 3-5 gün |
| **Toplam** | | **~4-8 hafta (tek geliştirici)** |

Firestore'daki `chats` subcollection + transaction mantığı (ör. karşılıklı like → match yaratma) Postgres'te "stored function + atomic transaction" olur — en dikkatli yapılması gereken parça.

---

## 9. 2026'da bilinen zayıflıklar ve topluluk raporları

**KISA CEVAP:** (1) **Uptime**: 12 Şub 2026'da us-east-2 bölgesinde 3s42d'lik tam bölge çökmesi yaşandı (kendi altyapı hatası); çoklu bölge failover Pro'da yok. (2) **Realtime limitleri**: Pro'da 500 eşzamanlı bağlantı; postgres_changes RLS'li yüksek yazma hızında darboğaz; bağlantı limitine takılmak yaygın. (3) **RLS karmaşıklığı**: "RLS açık" ≠ güvenli — 2026'da yaygın 5 yanlış yapılandırma modu belgelendi (RLS kapalı, permissive policy `using(true)`, kısmi kapsam, service-role sızıntısı, auth.uid() yanlış kullanımı); üstelik yeni tablolar varsayılan olarak `anon` rolüne yetki veriyor (platform değişikliği bekleniyor). (4) **RLS performansı**: indexsiz `auth.uid()` policy'si 100K satırda sorguyu 20-40x yavaşlatabilir; `(select auth.uid())` + index deseni -%9'a indirir. (5) **Diğer topluluk raporları**: PgBouncer transaction mode'da session state sorunları (Supavisor'a geçişle çözüldü), yeni tablo RLS eksikliği nedeniyle CVE-2025-48757'ye bağlı veri sızıntıları, egress faturalama sürprizleri (fan-out çarpanı).

**KANIT:**

- Şub 2026 çökmesi (resmî post-mortem): https://supabase.com/blog/supabase-incident-on-february-12-2026
  > "a major outage affecting all services in the us-east-2 (Ohio) region. The outage lasted 3 hours and 42 minutes" + "Today, Supabase does not offer automatic cross-region failover for customer Postgres databases."
- Kullanıcı tepkisi (GitHub issue #42762): https://github.com/supabase/supabase/issues/42762
  > "No automatic failover support unless you're an Enterprise customer. I guess 25$/mo for a DB isn't enough in 2026" / "It was much longer than 2 hours. Support has not even answered our email from two days ago."
- RLS 2026 yanlış yapılandırma atlası: https://vibe-eval.com/data-studies/supabase-rls-misconfiguration-atlas-2026/
  > Beş mod: "RLS off (Most common) | Permissive policy using (true) (Highly common) | Partial coverage | Service-role exposure (Catastrophic) | Misuse of auth.uid()" + "New tables in Supabase projects grant SELECT, INSERT, UPDATE, DELETE privileges to the anon role by default"
- RLS performans ölçümleri: https://jakeinsight.com/tech/2026-05-09-supabase-row-level-security-policy-performance-ove/
  > pgbench (Pro, pg16, 100K satır): "No RLS 1.2ms / RLS no index 8.7ms (-86% TPS) / RLS + user_id index 1.9ms / RLS + index + set_config cache 1.4ms (-9%)"
- RLS pitfall detayları: https://toolchew.com/en/deepdive-supabase-rls-pitfalls/
  > "A policy calling auth.uid() directly — not (select auth.uid()) — can run 171ms per row on a 100K-row table" + "CVE-2025-48757 ... 303 endpoints across 170 projects (10.3%) had Supabase tables readable by unauthenticated requests" + "service_role bypasses RLS entirely"
- PgBouncer/Supavisor + RLS çakışması: https://jakeinsight.com/tech/2026-03-11-supabase-row-level-security-policy-performance-cos/
  > "PgBouncer in transaction mode strips session-level state ... which breaks the standard JWT-based RLS pattern ... Supavisor launched as the default in 2024"
- Realtime üretim zorlukları: https://www.agilesoftlabs.com/blog/2026/05/supabase-realtime-in-production-what
  > "Leaked channels ... are the number one cause of hitting Supabase's concurrent connection limits" + "Subscribing to a table that receives 1,000+ inserts per second ... will overload the Realtime WAL processing"
- Egress sürprizleri (resmî FAQ): https://supabase.com/docs/guides/troubleshooting/realtime-egress-faq
  > "Every insert/update/delete can generate a delivery to every subscribed client ... Always multiply your per-change payload size by your peak concurrent connection count"

**Bizim için sonuç:** Bu zayıflıkların neredeyse hepsi bizim ölçeğimizde (10K kullanıcı) yönetilebilir: RLS disiplini (test + `(select auth.uid())` + index), kanal temizliği, 500 bağlantı içinde kalma. Ciddiye alınacaklar: bölge çökmesi riski (failover yok → İstanbul pazarında tek bölge seçimi + sık `db dump`/yedek doğrulama + mümkünse çok bölgeli replika planı), ve RLS yanlış yapılandırma riskinin ekip disiplini gerektirmesi (Firestore rules'da benzer risk vardı; Supabase'de anon rolünün varsayılan yetkisi bu riski artırıyor — her yeni tabloda otomatik kontrol).

---

## Geçiş Karar Şeması (Firebase'de kal vs Supabase'e geç)

### Firebase'de kal — eğer şunlar doğruysa
1. **Firestore'un offline önbelleği kritik**: Firestore cihazda otomatik okuma/yazma cache'i yapar; Supabase'de bu yok (Resmî karşılaştırma: "Supabase clients use Postgres directly; offline access requires your own caching strategy"). NumeraMatch çevrimdışı mod sunuyorsa ve bu MVP için vazgeçilmezse bu, Supabase aleyhine en güçlü tek argüman.
2. **Realtime beklentisi "Firebase Realtime Database kullanıcı başına 200K bağlantı" gibi**: Supabase Pro 500 eşzamanlı bağlantıda tıkanır; anlık hedef 10K kullanıcı için bu sorun değil (eşzamanlı aktif oranı %5-10 varsayılsa 1000'e yaklaşmaz), ama büyüme 50K+ kullanıcıya ulaşırsa Team plan görüşmesi gerekir.
3. **Analytics/öneriler Google ekosistemine gömülü**: Firebase Analytics'in Supabase karşılığı yok (Mixpanel/PostHog gibi harici servis gerekiyor).
4. **Mevcut uygulama production'da ve takım 1 geliştirici**: Göç 4-8 hafta; acil ürün çalışması varsa göçü ertele.
5. **Firestore rules zaten düzgün** ve NoSQL modeli ekip için doğal.

### Supabase'e geç — eğer şunlar doğruysa
1. **İlişkisel model ihtiyacı büyüyor**: "yakındaki kullanıcılar" (PostGIS), tek sorguda join'li feed/beğeni/mesaj, doğruluk — Firestore'da bunlar client tarafı emülasyon; Supabase'de tek SQL.
2. **Firestore faturası öngörülemez**: okuma/yazma başına ücret; Supabase'de API isteği sınırsız, $25-35/ay sabit bant (10K kullanıcı). Türkiye pazarında TL bazlı bütçe planlaması daha net.
3. **KVKK/veri egemenliği konforu isteniyor**: Frankfurt bölgesi + DPA; Firebase'de de bölge seçilebiliyor ama Supabase'de SQL ile "silme" taleplerini (KVKK md.7) doğrudan ve denetlenebilir biçimde uygulamak daha kolay.
4. **Push altyapısı zaten Expo** (Expubo Push Service): FCM topic bağımlılığı yok; cron+Edge Function deseni Firebase scheduled functions'dan daha basit ve tek yerde (Postgres).
5. **Vendor lock-in / açık kaynak tercihi**: self-host seçeneği var; veri Postgres = taşınabilir.
6. **Test aşamasındaki uygulama**: henüz prod kullanıcı tabanı yoksa göç maliyeti düşük.

### Karar kuralı (özet)
```
if (çevrimdışı önbellek kritik VE offline-first ürün beklentisi varsa)  → Firebase'de kal
else if (kullanıcı < 5K VE ekip < 2 geliştirici VE göç için 8 hafta yok) → Firebase'de kal, paralel POC yap
else → Supabase'e geç; özellikle geo/feed/chat modeli ilişkisel ve fatura sürprizi şikayeti varsa.
```

### Geçiş adım planı (6 adım, her adımda çalışan sistem)
1. **Şema ve RLS tasarımı (hafta 1-2)**: Yukarıdaki SQL şeması (users/likes/matches/messages) + tüm policy'ler + `(select auth.uid())` deseni + index'ler; otomatik RLS güvenlik testleri (anon key ile her tabloda boş sonuç assert'i). Bölüm 9'daki hataların 5 moduna karşı kontrol listesi.
2. **Supabase projesi kurulumu (hafta 1, paralel)**: Frankfurt bölgesi; Pro plan (Micro); pg_cron + PostGIS + realtime publication'lar açık; DPA kaydı.
3. **Auth göçü (hafta 2)**: `firebase-to-supabase/auth` aracıyla kullanıcıları (şifre hash'leri korunarak) aktar; `firebase_uid_to_supabase_uid` eşlemesini tut; client'ta auth servisini supabase-js'e çevir (AsyncStorage persistence + AppState auto-refresh).
4. **Veri göçü (hafta 3-4)**: `firestore2json` + custom hook'larla users/likes/matches/chats'i aktar (timestamp → timestamptz dönüşümü, subcollection → messages tablosu); RLS'i veri öncesinde AÇ; dual-write dönemi (yeni yazımlar her iki tarafa) ile çalıştır.
5. **Fonksiyonların taşınması (hafta 4-6)**: match yaratma/transaction → stored function/RPC; push → DB webhook + Edge Function; günlük 08:00 push → pg_cron (`'0 5 * * *'` UTC) + Expo Push API; test.
6. **Kesim ve kapanış (hafta 6-8)**: Feature flag ile yeni trafiği Supabase'e çevir; Firebase okumalarını kapat; egress/realtime/MAU monitor kur (dashboard'dan haftalık kontrol); yedek geri yükleme testi; KVKK belgelerini güncelle.

> Öneri: bu araştırmanın çıktısı olarak, karar vermeden önce 2-4 haftalık bir "Supabase spike" (yalnızca yeni kullanıcı kaydı + like + sohbet akışını Supabase'de çalıştırıp Firebase ile yan yana ölçmek) en düşük riskli yol olarak görünüyor.

---

### Kaynak listesi (özet)
1. https://docs.expo.dev/guides/using-supabase/
2. https://supabase.com/docs/guides/getting-started/quickstarts/expo-react-native
3. https://supabase.com/docs/reference/javascript/initializing?example=react-native-options-async-storage
4. https://supabase.com/docs/guides/getting-started/tutorials/with-expo-react-native
5. https://supabase.com/docs/guides/auth/quickstarts/react-native
6. https://www.applighter.com/blog/the-complete-guide-to-supabase-auth-in-react-native-email-o-auth-apple-sign
7. https://supabase.com/docs/guides/realtime/limits
8. https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages
9. https://supabase.com/docs/guides/realtime/benchmarks
10. https://supabase.com/docs/guides/realtime/postgres-changes
11. https://supabase.com/docs/guides/realtime/broadcast
12. https://github.com/supabase/realtime/pull/1705
13. https://www.agilesoftlabs.com/blog/2026/05/supabase-realtime-in-production-what
14. https://supabase.com/docs/guides/database/extensions/postgis
15. https://stackoverflow.com/questions/77424611/supabase-postgis-sql-function-to-return-records-within-given-distance-from-user
16. https://heiko.rothkranz.net/posts/querying-postgis-columns-with-supabase-and-typescript/
17. https://github.com/saidheerajv/supabase-geodb
18. https://supabase.com/docs/guides/functions/schedule-functions
19. https://supabase.com/docs/guides/cron
20. https://supabase.com/docs/guides/functions/examples/push-notifications?platform=expo
21. https://supabase.com/docs/guides/functions/examples/push-notifications?platform=fcm
22. https://dev.to/kanta13jp1/supabase-edge-functions-advanced-deno-webhooks-scheduled-jobs-and-multi-tenant-patterns-13jd
23. https://supabase.com/blog/processing-large-jobs-with-edge-functions
24. https://github.com/machadop1407/fullstack-dating-app
25. https://supabase.com/blog/flutter-authorization-with-rls
26. https://ptkd.com/journal/migrate-firebase-to-supabase-guide
27. https://supabase.com/pricing
28. https://supabase.com/docs/guides/platform/billing-on-supabase
29. https://supabase.com/docs/guides/platform/billing-faq
30. https://www.budgetforge.dev/tools/supabase-pricing-2026
31. https://omidsaffari.com/blog/supabase-pricing
32. https://supabase.com/docs/guides/platform/backups
33. https://supabase.com/docs/guides/platform/regions
34. https://supabase.com/docs/guides/security/gdpr-compliance
35. https://supabase.com/legal/customer-resources/data-processing-addendum
36. https://www.innopulse.io/insights/supabase-eu-data-residency
37. https://supabase.com/docs/guides/platform/migrating-to-supabase
38. https://supabase.com/docs/guides/platform/migrating-to-supabase/firebase-auth
39. https://supabase.com/docs/guides/platform/migrating-to-supabase/firestore-data
40. https://github.com/supabase-community/firebase-to-supabase
41. https://toolchew.com/en/how-to-migrate-firebase-to-supabase/
42. https://supabase.com/alternatives/supabase-vs-firebase
43. https://supabase.com/blog/supabase-incident-on-february-12-2026
44. https://github.com/supabase/supabase/issues/42762
45. https://vibe-eval.com/data-studies/supabase-rls-misconfiguration-atlas-2026/
46. https://jakeinsight.com/tech/2026-05-09-supabase-row-level-security-policy-performance-ove/
47. https://jakeinsight.com/tech/2026-03-11-supabase-row-level-security-policy-performance-cos/
48. https://toolchew.com/en/deepdive-supabase-rls-pitfalls/
49. https://supabase.com/docs/guides/troubleshooting/realtime-egress-faq
50. https://burakbalki.com.tr/blog/221/supabase-nihai-2026-rehberi-adim-adim-kurulum-ve-kullanim
51. https://medium.com/devopsturkiye/vibe-coding-ile-otonom-i%CC%87%C3%A7erik-platformu-geli%C5%9Ftirmek-dc87c6fa998d
