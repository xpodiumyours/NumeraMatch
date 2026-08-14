# Push Bildirim Mimarisi — Expo SDK 57 Araştırması

**Tarih:** Ağustos 2026
**Bağlam:** Expo SDK 57 + React Native 0.86, `expo-notifications` 57.0.10. Ticari tanışma uygulaması (NumeraMatch). Özellikler: (1) her gün sabah 08:00'de kişisel numeroloji+burç mesajı, (2) eşleşme anında bildirim.
**Kapsam:** SADECE araştırma. Kaynaklar: resmi Expo dokümantasyonu, expo/expo GitHub, Firebase dokümantasyonu, Android resmi dokümanları.

---

## 1. Expo Go'da push bildirim neden çalışmıyor (SDK 53+)? Development build şart mı? Local bildirimler çalışıyor mu?

**KISA CEVAP:** Android'de SDK 53'ten itibaren uzak (remote/push) bildirimler Expo Go'da **kullanılamıyor**; development build şart. Yerel (local) zamanlanmış bildirimler Expo Go'da **çalışmaya devam ediyor**. iOS'ta Expo Go push'u hâlâ destekliyor (EAS ile otomatik yapılandırıldığı için).

**KANIT:**
- SDK 57 resmi dokümanı (kutu içi uyarı): *"Push notifications (remote notifications) functionality provided by `expo-notifications` is unavailable in Expo Go on Android from SDK 53. A development build is required to use push notifications. Local notifications (in-app notifications) remain available in Expo Go."*
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
- SDK 53 changelog: *"Push notifications are no longer supported in Expo Go for Android, after being deprecated in SDK 52... it's not possible for Expo or EAS to automatically configure notifications outside of the controlled environment of Expo Go... We still support push notifications in Expo Go for iOS because we are able to automatically configure it for you when using EAS."*
  https://expo.dev/changelog/sdk-53
- Expo FAQ: *"In SDK 53 and later, Expo Go does not support push notifications functionality, so to test push you should use a development build."*
  https://docs.expo.dev/push-notifications/faq/

**Bizim için sonuç:** Push özelliğini gerçek cihazda test etmek için NumeraMatch'in bir **development build**'ine ihtiyacımız var (Android için kesin şart; iOS'ta Expo Go bir süre idare edebilir ama production'a gitmeden dev build'e geçmek zorundayız). Zamanlanmış **yerel** bildirimleri (ör. 08:00 testi) Expo Go'da test edebiliriz.

---

## 2. Expo Push Service mi, direkt FCM/APNs mi? `getExpoPushTokenAsync` vs `getDevicePushTokenAsync`

**KISA CEVAP:** 2026 önerisi: **Expo Push Service** (`getExpoPushTokenAsync`). `getDevicePushTokenAsync` yalnızca platforma özel özellik gerektiğinde veya mevcut FCM altyapısı varsa kullanılır; API push-service'ten bağımsız, sonradan geçiş mümkün. Expo Push Service ile bile **FCM credentials (Android)** ve **APNs push key (iOS)** kurulumu gerekir; `projectId` zorunlu ve açıkça geçilmesi önerilir.

**KANIT:**
- Resmi setup dokümanı: *"If you need finer-grained control over your notifications, communicating directly with FCM and APNs may be necessary. Expo does not lock you into using Expo Application Services, and the `expo-notifications` API is push-service agnostic."*
  https://docs.expo.dev/push-notifications/push-notifications-setup/
- Resmi custom sending dokümanı: *"If you instead want to send notifications via FCM or APNs, you need to obtain the native device token with `getDevicePushTokenAsync`."*
  https://docs.expo.dev/push-notifications/sending-notifications-custom/
- `projectId` hakkında: *"you need to use `projectId`... This property is used to attribute Expo push token to the specific project. For projects using EAS, the `projectId` property represents the UUID of that project... we recommend setting it manually in your project's code"* — `Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId` ile alınır.
  https://docs.expo.dev/push-notifications/push-notifications-setup/
- Expo Push Service kullanırken bile Android için **FCM V1 service account key + google-services.json** gerekir:
  https://docs.expo.dev/push-notifications/fcm-credentials/
  *(Google service account JSON EAS'e yüklenir; `google-services.json` proje köküne konur ve `expo.android.googleServicesFile` ile app.json'a eklenir.)*
- iOS için APNs key: `eas build` sırasında *"Setup Push Notifications for your project"* ve *"Generating a new Apple Push Notifications service key"* sorularına evet.
  https://docs.expo.dev/push-notifications/push-notifications-setup/

**Bizim için sonuç:** `getExpoPushTokenAsync({ projectId })` ile **Expo Push Service** kullanacağız — tek token tipi, iki platform, API'si basit. Kurulum listesi: (1) `expo-notifications` + config plugin, (2) EAS projectId, (3) Android: Firebase projesi + FCM V1 service account key + google-services.json, (4) iOS: `eas credentials` ile APNs push key. Direkt FCM/APNs'e şu an ihtiyaç yok.

---

## 3. Günlük 08:00 bildirimi: istemcide zamanlanmış yerel bildirim mi, sunucudan cron+push mu?

**KISA CEVAP:** Her gün **farklı içerik** (numeroloji hesabı, burç yorumu) gerektiği için üretimde doğru yol **(b) sunucu tarafı**: Cloud Scheduler/Functions `onSchedule` → Expo Push API. İstemci tarafı `scheduleNotificationAsync` tekrarlı trigger ancak **statik içerik** için uygundur (aynı title/body her gün). İkisinin de sınırları aşağıda.

**KANIT — istemci tarafı:**
- Android'de günlük tekrar için `DailyTriggerInput` (`type: 'daily', hour, minute`); iOS'ta aynı iş `CalendarNotificationTrigger` ile: *"The same functionality will be achieved on iOS with a `CalendarNotificationTrigger`."* — `SchedulableTriggerInputTypes.DAILY`, `CALENDAR`, `WEEKLY`, `TIME_INTERVAL` vb. mevcut.
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
- **iOS 64 pending limiti:** Apple arşiv dokümanı: *"An app can have only a limited number of scheduled notifications; the system keeps the soonest-firing 64 notifications (with automatically rescheduled notifications counting as a single notification) and discards the rest."* Tekrarlı (`repeats: true`) trigger **1 slot** sayılır; her gün ayrı tek seferlik schedule edersen 64'e hızla ulaşırsın, hata vermez, sessizce düşer.
  https://developer.apple.com/library/archive/documentation/NetworkingInternet/Conceptual/RemoteNotificationsPG/
- **Android exact alarm:** SDK dokümanı: *"Starting from Android 12 (API level 31), to schedule a notification that triggers at an exact time, you need to add `android.permission.SCHEDULE_EXACT_ALARM` to AndroidManifest.xml"*; ayrıca Android 14+'te bu izin **varsayılan reddediliyor** ve `USE_EXACT_ALARM` yalnızca alarm/saat-uygulaması kategorisindeki uygulamalara veriliyor (takvim/alarm olmayan bir uygulama için Google Play onayı risktir). Doze modu da gecikmelere yol açabilir.
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/ + https://developer.android.com/about/versions/14/changes/schedule-exact-alarms
- Tekrarlı trigger **içeriği değiştiremez**; günlük değişen metin için "rolling reschedule" (her açılışta birkaç günlük tek seferlik schedule) gerekir; kullanıcı uygulamayı açmazsa bildirimler kesilir.
  https://rorklab.net/en/articles/rork-dev/rork-daily-reminder-notifications-ios-64-limit-rolling-reschedule
- Timezone: günlük trigger cihazın yerel saat dilimine göre ateşlenir; zaman dilimi/DST değişiminde tekrar planlama gerekebilir.
  https://rorklab.net/en/articles/rork-dev/rork-daily-reminder-notifications-ios-64-limit-rolling-reschedule

**KANIT — sunucu tarafı:**
- Firebase resmi dokümanı: `firebase-functions/v2/scheduler` `onSchedule("every day 08:00")` veya crontab; Cloud Scheduler işi başına **$0.10/ay**, hesap başına 3 iş ücretsiz.
  https://firebase.google.com/docs/functions/schedule-functions
- Expo Push API: `POST https://exp.host/--/api/v2/push/send`, `expo-server-sdk-node` (chunking + throttling + gzip), push ticket → 15 dk sonra push receipt kontrolü, 600 bildirim/sn/proje limiti, request başına en fazla 100 mesaj.
  https://docs.expo.dev/push-notifications/sending-notifications/
- Yönlendirme kuralı (Expo Push vs local kararı): *"Rule of thumb: If the trigger originates from outside the device (another user sent a message, a price changed, a deployment failed), you need remote push. If the trigger is something the device already knows about (a scheduled reminder, a countdown), use local."*
  https://www.courier.com/blog/expo-notifications
- Production tavsiyesi: bildirim istekleri cron/request handler içinde değil, **kuyruk + batch** üzerinden gönderilmeli; receipt'lerden `DeviceNotRegistered` beslenerek token temizliği yapılmalı.
  https://www.applighter.com/blog/the-definitive-guide-to-push-notifications-in-expo-i-os-android-in-production

**Bizim için sonuç:**
- **Günlük 08:00 numeroloji+burç mesajı:** İçerik her gün sunucuda üretilecek (numeroloji hesabı günlük) → **sunucu tarafı** doğru yol. Kullanıcıların yerel 08:00'i için timezone'larını kaydedip zaman dilimi bazlı gönderim (veya ilk MVP'de tek bir sabit saatte herkese gönderim) planlayacağız.
- **Eşleşme anında bildirim:** Tetikleyici cihaz dışından (başka kullanıcı) → **remote push zorunlu**. Bu zaten push altyapısını (token kaydı + FCM/APNs credentials) şart kılıyor.
- İstemci tarafı yerel schedule yalnızca statik içerikli testler veya (sonraki faz) "önemli hatırlatma" için kullanılabilir. iOS 64-limit dikkate alınmalı; Android'de `SCHEDULE_EXACT_ALARM`/`USE_EXACT_ALARM` politikası nedeniyle exact-time yerel bildirim riskli.

---

## 4. Android notification channel'ları SDK 57'de nasıl? `setNotificationChannelAsync` ne zaman çağrılmalı? `defaultChannel` plugin özelliği?

**KISA CEVAP:** Android 8+ için tüm bildirimler bir kanala atanmalı; kanal `setNotificationChannelAsync` ile **token alınmadan önce** (izin istemeden önce) oluşturulmalı. `defaultChannel` config plugin özelliği FCM v1 (Expo Push) üzerinden gelen bildirimlerin düşeceği varsayılan kanalı build zamanında belirler.

**KANIT:**
- SDK 57 dokümanı: *"On Android 13, app users must opt-in to receive notifications via a permissions prompt automatically triggered by the operating system. This prompt will not appear until at least one notification channel is created. The `setNotificationChannelAsync` must be called before `getDevicePushTokenAsync` or `getExpoPushTokenAsync` to obtain a push token."*
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
- Kanal eksikse fallback: *"If you do not specify a notification channel, `expo-notifications` will create a fallback channel for you, named **Miscellaneous**."* Kanal oluşturulduktan sonra yalnızca *"name and description"* değiştirilebilir (Android kısıtı).
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
- Config plugin tablosu: `defaultChannel` — *"Default channel for FCMv1 notifications"*; örnek plugin kullanımı: `["expo-notifications", { "icon": ..., "color": "#ffffff", "defaultChannel": "default", "sounds": [...] }]`.
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
- Expo Push API'de `channelId` (Android): *"If an ID is specified but the corresponding channel does not exist on the device... the notification will not be displayed to the user."* `channelId` boş bırakılırsa Expo "Default" kanalı kendisi oluşturur (kullanıcı tarafından görünür ve tam silinemez).
  https://docs.expo.dev/push-notifications/sending-notifications/

**Bizim için sonuç:** Uygulama başlangıcında (token almadan, izin istemeden ÖNCE) kanalları oluşturuyoruz — öneri: `daily-horoscope` (yüksek önem, ses) ve `matches` (eşleşme) kanalları. Config plugin'e `defaultChannel: "daily-horoscope"` + `icon` (96x96 beyaz PNG) ekleyip yeniden build alacağız (build-time ayarları runtime'da değişmez). Push payload'larına açıkça `channelId` yazacağız.

---

## 5. Bildirim içeriği, tıklama navigasyonu ve notification handler (SDK 57)

**KISA CEVAP:** `content: { title, body, data }`; `data` JSON objesi, toplam payload **4096 baytı** aşamaz. Tıklama ile navigasyon `data` içine koyulan `url`/`screen` değeri + `getLastNotificationResponse()` / `addNotificationResponseReceivedListener` ile yapılır. `setNotificationHandler` **zorunlu değil ama önerilir**; kurulmazsa ön plandaki bildirimler gösterilmez. `shouldShowAlert` deprecated → `shouldShowBanner` + `shouldShowList`; `shouldPlaySound`, `shouldSetBadge` (iOS) diğer alanlar. Handler **3 saniye** içinde yanıt vermezse bildirim düşürülür.

**KANIT:**
- Handler davranışı: *"The function should respond with a behavior object within 3 seconds, otherwise, the notification will be discarded... The default behavior when the handler is not set or does not respond in time is not to show the notification."* `NotificationBehavior` alanları: `priority` (Android, ops.), `shouldPlaySound`, `shouldSetBadge` (iOS only), `shouldShowAlert` (**deprecated** — yerine `shouldShowBanner` ve/veya `shouldShowList`), `shouldShowBanner`, `shouldShowList`.
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
- Android davranış notu: *"On Android, setting `shouldPlaySound: false` will result in the drop-down notification alert not showing, no matter what the priority is. This setting will also override any channel-specific sounds you may have configured."*
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
- Payload boyutu: `MessageTooBig` hatası — *"On Android and iOS, the total payload must be at most 4096 bytes."* `data` ~4KiB.
  https://docs.expo.dev/push-notifications/sending-notifications/
- Navigasyon — Expo Router: root layout'ta `useNotificationObserver`: `Notifications.getLastNotificationResponse()` → `response.notification.request.content.data.url` → `router.push(url)`; ayrıca `addNotificationResponseReceivedListener`.
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/ (Handle push notifications with navigation bölümü)
- Hook: `useLastNotificationResponse()` — *"returns the notification response that was received most recently"*; `actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER` ile normal tıklama ayrımı.
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/

**Bizim için sonuç:** `data` içinde `{ screen: "daily-message", date: "YYYY-MM-DD", matchId? }` taşıyıp Expo Router'da dinleyeceğiz (derin link olarak `router.push`) — URL güvenli olmalı, payload 4KiB limitine dikkat. Handler'ı `shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false` ile uygulamanın en başında (module scope) kuruyoruz.

---

## 6. iOS: APNs entitlement, development/production build farkı, bildirim ikonu

**KISA CEVAP:** APNs entitlement build zamanında `development` yazılır; release arşivinde Xcode otomatik olarak `production`'a çevirir. Development build'de "No valid aps-environment entitlement" hatası genelde push key'in EAS'te eksik/çıkarılmış olmasındandır. iOS'ta ayrı notification icon yapılandırması yok (uygulama ikonu kullanılır); custom ikon yalnızca Android içindir.

**KANIT:**
- SDK 57 dokümanı: *"The iOS APNs entitlement is always set to 'development'. Xcode automatically changes this to 'production' in the archive generated by a release build."*
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
- FAQ: *"No valid aps-environment entitlement string found error for iOS — This error occurs if you haven't set up a push notification key for your iOS project... To generate a new push notification key, trigger a new build by running `eas build --profile [profile] --platform ios`."*
  https://docs.expo.dev/push-notifications/faq/
- Development→production sorunu: *"Notifications work in development, but not in release mode — This indicates that you have either misconfigured your credentials or didn't configure them at all in your production app."*
  https://docs.expo.dev/push-notifications/faq/
- İkon: config plugin `icon` özelliği *"Only for: Android. Local path to an image to use as the icon for push notifications. 96x96 all-white png with transparency."* (Google tasarım kılavuzu: şeffaf arka plan + beyaz; renkli ikon kare görünür.)
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
- iOS simulator: SDK 57 setup dokümanı test ortamı olarak *"an iOS Simulator running on Xcode 14 or later (macOS 13+, iOS 16+)"*'ı sayar; ancak uzak push için gerçek cihaz en güveniliridir ve birçok kaynak simulator'da push çalışmadığını raporlar.
  https://docs.expo.dev/push-notifications/push-notifications-setup/

**Bizim için sonuç:** Production build'den önce `eas credentials` ile APNs push key'i garantiye alacağız; push testleri gerçek cihazda yapılacak. Android notification iconu (beyaz, şeffaf, 96x96) plugin'e eklenmeli; iOS için ek ikon gerekmez. Entitlement'e elle dokunmayacağız (CNG + release build otomatik).

---

## 7. Bilinen sorunlar: splash screen bug'ı, token değişimi, ölü token temizliği

**KISA CEVAP:** (1) Android debug build'lerde bildirimden açılışta splash screen %70 oranında bozuk görünür — release'de yok, workaround: release modda test. (2) Token roll'lerinde `addPushTokenListener` ile yeni token sunucuya anında kaydedilmeli. (3) Uninstall/izin iptalinde token ölür — `DeviceNotRegistered` receipt'lerden okunup DB'den silinmeli.

**KANIT:**
- Splash bug (SDK 57 dokümanı, Known issues): *"When launching the app from a push notification in Android development builds, the splash screen may fail to display correctly about 70% of the time... This issue only affects debug builds and does not occur in release builds. To workaround it, test notification launches in release mode (`npx expo run:android --variant release`)."*
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
- Token listener: *"In rare situations, a push token may be changed by the push notification service while the app is running. When a token is rolled, the old one becomes invalid and sending notifications to it will fail. A push token listener will let you handle this situation gracefully by registering the new token with your backend right away."* — `addPushTokenListener(registerDevicePushTokenAsync)`.
  https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
- Ölü token: *"`DeviceNotRegistered`: The device cannot receive push notifications anymore and you should stop sending messages to the corresponding Expo push token."* (ticket veya receipt'te görünür). *"We recommend checking push receipts 15 minutes after sending... push receipts are cleared after 24 hours."*
  https://docs.expo.dev/push-notifications/sending-notifications/
- Temizlik pratiği: *"The user uninstalled the app or revoked notification permissions. Stop sending to this token and remove it from your database."* + *"Delivery success depends on cleanup loops"* — günlük scheduled cleanup işi önerilir.
  https://www.courier.com/blog/expo-notifications + https://www.applighter.com/blog/the-definitive-guide-to-push-notifications-in-expo-i-os-android-in-production
- expo-notifications 57.0.9 changelog: *"Prevent a crash on notification tap. Fixed"* — SDK 57'nin ilk sürümlerinde tıklama crash'i vardı; 57.0.10 (kurulu sürümümüz) bu düzeltmeyi içeriyor.
  https://www.npmjs.com/package/expo-notifications

**Bizim için sonuç:** Debug build'de bildirim-tıklama-splash testlerini release modda doğrulayacağız. Token kaydını her uygulama açılışında tekrarlayıp `addPushTokenListener` ile yenileyeceğiz (user + device bazlı kayıt, aynı token çakışmasına karşı dedupe). Sunucuda günde bir çalışan temizlik işi: son N günün receipt'lerini oku, `DeviceNotRegistered` görülen token'ları sil.

---

## NumeraMatch Bildirim Mimarisi Önerisi

### Karar özeti
| Konu | Karar | Gerekçe |
|---|---|---|
| Push servisi | **Expo Push Service** (`getExpoPushTokenAsync({ projectId })`) | Tek token, iki platform; direkt FCM/APNs gerekmiyor |
| Günlük 08:00 mesajı | **Sunucu tarafı** zamanlı gönderim (Cloud Functions `onSchedule` + Expo Push API) | İçerik her gün farklı (numeroloji hesabı); tekrarlı yerel trigger statik içerik üretir |
| Eşleşme bildirimi | Sunucu tarafı, olay tetiklemeli (Firestore trigger/queue) | Tetikleyici başka kullanıcı → remote push zorunlu |
| Geliştirme/test | **Development build** (EAS), gerçek cihaz; Expo Go'da yalnızca yerel bildirim testi | SDK 53+ Android'de Expo Go'da push yok |
| Token kaydı | Uygulama açılışında (permission → channel → token) + `addPushTokenListener` | Token roll ve reinstall durumları |
| Ölü token | Günlük receipt taraması ile `DeviceNotRegistered` temizliği | Bildirim gönderim maliyeti ve doğruluk |

### Kurulum adımları (checklist)
1. `npx expo install expo-notifications expo-constants` (57.0.10 kurulu — `npx expo install --check` ile doğrula).
2. app.json: `plugins: [["expo-notifications", { icon: "96x96 beyaz PNG", defaultChannel: "daily-horoscope", sounds: [] }]]`; `android.googleServicesFile: "./google-services.json"`.
3. Firebase: FCM V1 service account key JSON → EAS credentials; `google-services.json` → proje kökü (aynı sender ID!). iOS: `eas credentials` → APNs push key.
4. EAS `projectId`'yi `Constants.expoConfig.extra.eas.projectId`'den al; `getExpoPushTokenAsync({ projectId })`.
5. Başlangıç akışı (sıralı): Android kanallarını oluştur (`daily-horoscope`, `matches`) → permission iste → token al → sunucuya kaydet (userId + deviceId + platform + appVersion).
6. `setNotificationHandler` (module scope): `shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false`.
7. Expo Router root layout'ta `useNotificationObserver`: `data.url`/`data.screen` → `router.push`; `getLastNotificationResponse()` ile soğuk başlatma.
8. Sunucu (Firebase): `onSchedule("every day 08:00")` (önce MVP'de tek saat; sonra kullanıcı timezone'una göre gruplu gönderim) — Firestore'dan aktif token'ları çek, `expo-server-sdk-node` ile batch gönder, ticket'ları kaydet. Eşleşme: olay tetiklemeli function.
9. Günde bir: push receipt kontrolü (15+ dk sonrası), `DeviceNotRegistered` → token sil.
10. iOS `enableBackgroundRemoteNotifications` şart **değil** (headless background task kullanmıyoruz; görünür bildirim gönderiyoruz).

### Dikkat edilecek sınırlar
- Payload ≤ 4 KiB (title+body+data toplamı) — numeroloji mesajı kısa tutulmalı.
- Expo Push: 600 bildirim/sn, 100 mesaj/request, SLA yok, retry gerekli.
- iOS yerel bildirimlerde 64 pending limiti (sunucu yoluyla bu sorun aşılır).
- Android 14+ exact alarm politikası: yerel 08:00 bildirimi için `SCHEDULE_EXACT_ALARM` varsayılan reddedilir, `USE_EXACT_ALARM` alamayız (tanışma uygulaması alarm kategorisinde değil) → yerel exact-time çözümden kaçın, sunucu push kullan.
- Kullanıcı timezone: günlük mesaj "sabah 08:00 yerel" hedefleniyorsa sunucuya timezone (örn. IANA `Europe/Istanbul`) kaydedilmeli; DST değişimlerinde UTC offset'li cron yerine zaman dilimi bazlı iş planı kurulmalı.

---

## Kaynaklar (tümü 2026 itibarıyla doğrulanmış)
- https://docs.expo.dev/versions/v57.0.0/sdk/notifications/ (modificationDate: July 22, 2026)
- https://docs.expo.dev/push-notifications/push-notifications-setup/ (July 28, 2026)
- https://docs.expo.dev/push-notifications/sending-notifications/ (Aug 07, 2026)
- https://docs.expo.dev/push-notifications/fcm-credentials/ (July 29, 2026)
- https://docs.expo.dev/push-notifications/faq/ (July 28, 2026)
- https://docs.expo.dev/push-notifications/sending-notifications-custom/
- https://expo.dev/changelog/sdk-53 | https://expo.dev/changelog/sdk-57
- https://firebase.google.com/docs/functions/schedule-functions (Aug 13, 2026)
- https://developer.android.com/about/versions/14/changes/schedule-exact-alarms (Mar 2026)
- https://developer.apple.com/library/archive/documentation/NetworkingInternet/Conceptual/RemoteNotificationsPG/ (64 limit)
- https://www.npmjs.com/package/expo-notifications (57.0.9 changelog)
- https://www.courier.com/blog/expo-notifications (Feb 24, 2026)
- https://www.applighter.com/blog/the-definitive-guide-to-push-notifications-in-expo-i-os-android-in-production (May 19, 2026)
- https://rorklab.net/en/articles/rork-dev/rork-daily-reminder-notifications-ios-64-limit-rolling-reschedule (Jun 22, 2026)
