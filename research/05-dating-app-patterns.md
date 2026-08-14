# Tanışma Uygulaması Desenleri — Araştırma Raporu

- **Tarih:** 14 Ağustos 2026
- **Proje:** NumeraMatch (numeroloji + burç temelli, Tinder/Happn tarzı tanışma/arkadaşlık uygulaması — Türkiye pazarı)
- **Mevcut durum:** Expo SDK 57 (`~57.0.12`), RN `0.86.2`, Reanimated `4.5.1`, gesture-handler `~2.32.0`, firebase JS SDK `^12.17.1` (bkz. `01-expo-sdk57-stack.md`)
- **Not:** Bu rapor yalnızca araştırmadır; kod yazılmamıştır. İddiaların tamamı kaynak URL ile desteklenmiştir.

---

## 1. Swipe UI desenleri: react-native-deck-swiper vs Reanimated 4 + Gesture Handler

**KISA CEVAP:** `react-native-deck-swiper` (2017 doğumlu, eski `Animated` API'li) bakımsız ve SDK 57/modern mimari için önerilmez; sorunlara "PR gönderirsen merge ederim" yanıtı veriliyor. 2026'da doğru desen iki yoldan biri: **(a) kendi kart bileşenini `Gesture.Pan()` + Reanimated shared values/worklets ile yazmak (önerilen, tam kontrol)** veya **(b) bakımlı bir kütüphane**: `rn-swiper-list` (306★, Reanimated/Gesture Handler tabanlı, v3.0.0 2025-10, son push 2026-06) ya da yeni `@react-native-motion-kit/swipe-deck` (Mayıs 2026, Reanimated 4 tabanlı, typed compound API). SDK 57 varsayılanı: reanimated 4.5 + worklets 0.10 + gesture-handler 2.32; gesture-handler 3.0 opsiyonel opt-in'dir (dev build gerektirir).

**KANIT:**
- SDK 57 changelog, animasyon kütüphane sürümleri:
  > "Bump animation and gesture libraries: SDK 57 bundles newer versions of react-native-reanimated (4.3 to 4.5), react-native-worklets (0.8 to 0.10), and react-native-gesture-handler (2.31 to 2.32)."
  — https://expo.dev/changelog/sdk-57
- Gesture Handler 3.0, RN 0.82+ gerektirir ve SDK 57'de opt-in'dir:
  > "Expo SDK 57 uses React Native 0.86, so it meets Gesture Handler 3's React Native requirement. However, Expo's SDK 57 package reference recommends Gesture Handler ~2.32.0. Installing Gesture Handler 3 is an intentional opt-in and requires a development build; the SDK 57 Expo Go client contains the 2.x native library."
  — https://paddyb.com/tutorials/react-native-gesture-handler-3-expo-migration.html
- react-native-deck-swiper'ın durumu (npm 2.0.19, 2025-08 güncelleme; 2017'den beri aynı eski API) ve bilinen Expo 52/iOS swipe-back hatası:
  > "opening an issue won't really do anything unless a PR with a fix is opened as well. I'd be happy to merge a fix for this"
  — https://www.npmjs.com/package/react-native-deck-swiper , https://github.com/webraptor/react-native-deck-swiper/issues/139
- rn-swiper-list — Reanimated + Gesture Handler + Worklets tabanlı, UI-thread animasyon:
  > "rn-swiper-list needs react-native-reanimated, react-native-gesture-handler, and react-native-worklets... Optimized UI thread animations for smooth performance... Race condition prevention in callback execution... Improved Android performance with proper thread handling"
  — https://github.com/Skipperlla/rn-swiper-list
- @react-native-motion-kit/swipe-deck — Reanimated 4 + Worklets tabanlı yeni kütüphane (Mayıs 2026):
  > "High-performance Tinder-style swipe deck and swipe cards for React Native, powered by Reanimated and Gesture Handler... Gesture-First Deck UX — Drag, flick, threshold, and direction controls tuned for Tinder-style card stacks... Undo Support"
  — https://github.com/react-native-motion-kit/react-native-swipe-deck
- El yazımı desenin kanonik hali (Gesture.Pan + shared values + interpolate + runOnJS + threshold/velocity):
  > "Combine a Gesture.Pan() from Gesture Handler with Reanimated shared values and an animated style. The drag updates translateX and translateY, the animated style maps them to a transform plus a small rotation through interpolate, and the gesture's end handler springs the card back if it did not pass a threshold or flies it off-screen if it did, calling your like or nope callback through runOnJS."
  > "a fast flick that barely moves the card should still count. Gesture Handler gives you velocityX in the onEnd event, so a better check commits the swipe when either the distance passes the threshold or the velocity is high enough"
  — https://vp0.com/blogs/tinder-card-swipe-animation-react-native-reanimated-free-ios-template-vibe-codin (aynı desen: https://rorklab.net/en/articles/rork-dev/rork-reanimated-gesture-handler-advanced-animation)
- Sık hatalar (worklet içinden JS çağrısı `runOnJS` şart, `GestureHandlerRootView` kök, shared value thread kuralları):
  > "The gesture handler runs on the UI thread... Calling that callback directly from inside the worklet crashes or silently fails, so it has to be wrapped in runOnJS"
  — https://vp0.com/blogs/tinder-card-swipe-animation-react-native-reanimated-free-ios-template-vibe-codin

**Bizim için sonuç:** Swipe'i **el yazımı** yapacağız (`Gesture.Pan()` + `useSharedValue` + `useAnimatedStyle` + `withSpring` + `runOnJS`; commit kuralı: mesafe eşiği **veya** `velocityX`; LIKE/NOPE overlay'leri `interpolate` ile). Gerekçeler: (1) deck-swiper bakımsız; (2) numeroloji kartlarında tam tasarım kontrolü (burç/numeroloji rozetleri, kart çevirme) istiyoruz; (3) `rn-swiper-list` (306★, aktif) iyi bir referans/başlangıç kütüphanesi — ihtiyaç halinde kullanılabilir; (4) SDK 57'de gesture-handler 2.32'de kalıyoruz (3.0'a geçmek dev build şartı getirir, MVP için değmez). Reanimated 4'te `useAnimatedGestureHandler` kaldırıldı — yalnızca `Gesture` API. SDK 57'de Babel plugin `babel-preset-expo` ile otomatik gelir.

---

## 2. Happn tarzı yakınlık/konum: expo-location arka plan izinleri + mesafe sorgusu + etik

**KISA CEVAP:**
- **Arka plan konumu:** Android 14+ `FOREGROUND_SERVICE_LOCATION`, Android 10+ `ACCESS_BACKGROUND_LOCATION`; ikisi de Google Play'de **özel inceleme başvurusu** gerektirir. iOS'ta `Always` (arka plan) izni ayrı istenir, `NSLocationAlwaysAndWhenInUseUsageDescription` + `UIBackgroundModes: location` şart. iOS "Allow Once" seçimi tespit edilemez ve arka plan izni sessizce reddedilir. Expo Go'da arka plan konumu çalışmaz — dev build şart.
- **Mesafe hesabı:** Firestore'da Mart 2024'ten beri **çok alanlı range sorguları** var; geohash artık **gerekli değil** — native lat/lng range sorgusu geohash'ten ~4x ucuz (5.4x vs 1.3x overread). GeoPoint `lat`/`lng` alanları + `>=/<=` filtresi.
- **"Yanından geçti" etiği:** Happn bile tam konumu/kesişim noktasını göstermiyor (gecikme + güvenlik perimetresi, 250m); akademik çalışmalar yakınlık uygulamalarının takip (stalking/multilateration) saldırılarına açık olduğunu gösteriyor.

**KANIT:**
- expo-location arka plan izinleri ve Android 14 notları:
  > "`FOREGROUND_SERVICE_LOCATION` is only required as of Android 14. When you enable this in a new build, you will need to submit your app for review and request access to use the foreground service permission"
  > "`ACCESS_BACKGROUND_LOCATION`: ... When you enable this in a new build, you will need to submit your app for review and request access to use the background location permission"
  > "On Android 11 or higher: this method will open the system settings page - before that happens you should explain to the user why your application needs background location permission"
  > "iOS You must use a development build to use background location since it is not supported in the Expo Go app."
  — https://docs.expo.dev/versions/latest/sdk/location/
- iOS "Allow Once" tuzağı (expo-location resmi dokümanı ve Expo issue #33911):
  > "iOS does not provide a way to detect whether the user selected `Allow Once` or `Allow While Using the App`... the request will silently fail, and the returned background permission status will be denied."
  — https://docs.expo.dev/versions/latest/sdk/location/ ; https://github.com/expo/expo/issues/33911
- Firestore geo sorguları — resmi çözüm artık "geohash" başlığı altında ama geohash yöntemi:
  > "Geohashes allow us to approximate area queries by joining a set of queries on the Geohash field and then filtering out some false positives... We have to filter out a few false positives due to GeoHash accuracy"
  — https://firebase.google.com/docs/firestore/solutions/geoqueries
- Mart 2024'ten beri native çok alanlı range (geohash'e gerek yok):
  > "Since March 2024, a query in Firestore can have range conditions on multiple fields... this is much easier and cheaper. This simpler approach reads about 1.3x more documents than needed, so is 4x cheaper than the previous approach." (Geohash: "average 5.4x more documents than needed")
  — https://puf.io/posts/how-to-perform-geoqueries-on-firestore-somewhat-efficiently/
  > "you don't need geohash anymore. Since early 2024 you can perform geo-queries/find nearby documents on Firestore by filtering on lat/lon fields directly."
  — https://www.linkedin.com/posts/puf_what-is-the-best-way-to-implement-geohashes-activity-7257406696937979904-vRma
- Happn'in kendi gizlilik söylemi:
  > "our users' exact positions are never revealed to others, neither is the exact time... they will only ever be able to see their own location on the app, not their Crush's."
  > "there is a delay and a safety perimeter on the app when a Crush in their radius appears."
  — https://www.globaldatinginsights.com/news/happn-responds-to-geo-location-questions/
- Yakınlık uygulamalarının güvenlik açığı (akademik):
  > "we have shown how users constantly sharing their relative distance to other users can be followed by an attacker in their movement without their knowledge... a multilateration attack... identify the user actual position"
  — https://ar5iv.labs.arxiv.org/html/1605.06533 ; ayrıca Happn forensic analizi: https://pmc.ncbi.nlm.nih.gov/articles/PMC7252105/

**Bizim için sonuç:**
- **MVP'de arka plan konumu YOK.** Sadece ön plan (when-in-use) konumu ile "yakınımdaki insanlar" + mesafe süzgeci (Tinder modeli — kullanıcı tarafından seçilen mesafe aralığı, tam konum paylaşılmaz). Arka plan izni + Play özel inceleme + iOS Always akışı, Happn tarzı bir "yanından geçti" özelliği net ürün kararı olmadan açılmamalı.
- Mesafe sorgusu: geohash **kullanmayacağız** — Firestore `lat`/`lng` alanlarında çok alanlı range sorgusu (endeks sıralamasına dikkat: `longitude` önce, 1.3x overread). `geofirestore` gibi kütüphane gerekmiyor.
- "Yanından geçti" ileride eklenirse Happn kuralı: kesişme **sayısı/zaman penceresi** ("2 gün önce X kez kesiştiniz") göster, **tam konum ve anı asla gösterme**; gecikme + anonimleştirilmiş kesişim; açık rıza + opt-out; KVKK'da konum verisi kişisel veridir (bkz. Bölüm 6).
- Gizlilik notu: Happn tarzı "kesişim haritası" forensic saldırılara açık olduğu için (bilinen saldırı yüzeyi), kesişim verisini kısa saklama süresiyle (örn. 2 hafta) tutup istemciye ham koordinat indirmemek doğru.

---

## 3. Karşılıklı beğeni (mutual like) eşleşme mimarisi

**KISA CEVAP:** Firestore'da standart desen: **`likes/{from}_{to}` gibi compound doküman key'i (sıralanmış UID çifti) veya her beğeni için auto-id doküman** + beğeni yazarken **transaction** içinde karşılıklı beğeninin kontrolü; eşleşme çözülünce `matches/{sortedPair}` dokümanı oluşturulur. Dizi (`likes: []`) yaklaşımı 1MB doküman limiti nedeniyle ölçeklenmez — collection tercih edilir. Beğeniler **varsayılan gizli**dir: karşı taraf, kendisini beğenen kişiyi yalnızca (a) karşılık verirse eşleşme olarak veya (b) ücretli "Seni Beğenenler" (Tinder Gold Likes You) özelliğiyle görür. Eşleşme anında her iki tarafa push bildirimi + sohbet dokümanı.

**KANIT:**
- Firestore transaction kuralları (atomic çift beğeni algılama için):
  > "A transaction consists of any number of get() operations followed by any number of write operations... In the case of a concurrent edit, Cloud Firestore runs the entire transaction again... Transactions never partially apply writes."
  > "In security rules for transactions or batched writes, there is a limit of 20 document access calls for the entire atomic operation"
  — https://firebase.google.com/docs/firestore/manage-data/transactions
- Compound key + sıralı çift deseni (HackIllinois'te üretime girmiş Tinder benzeri örnek):
  > "A **match** is a symmetric pair of `likes[]` entries. The chat document is created the moment a match is detected, not on the first message."
  > `chats/{autoId}` + `users: [uidA, uidB]  # sorted pair`
  — https://github.com/AdvaitTahilyani/RoomieMatch
- Dizi yaklaşımının ölçeklenmediği (SO kabul edilen yanıt):
  > "This is the only scalable solution. Arrays are not scalable at all; individual documents within a collection is infinitely scalable in Firestore."
  — https://stackoverflow.com/questions/70455825/flutter-firebase-dating-app-relationships-between-documents-from-the-same-col
- "Kimse görmeden beğen" — beğenilerin varsayılan gizliliği ve Tinder'ın "kimin beğendiğini görme" özelliği (Likes You):
  > "as well as our new **Likes You** feature, so that you can see who likes you before you swipe"
  — https://www.tinderpressroom.com/introducing-tinder-gold-a-first-class-swipe-experience
  > "Toggle on Only People I've Liked to be shown only to people you've already liked"
  — https://policies.tinder.com/web/safety-center/tools/privacy/in/en/

**Bizim için sonuç:**
- **Veri modeli (önerilen):** `likes/{pairId}` (pairId = sıralı `uidA_uidB`, `uidA < uidB`; alanlar: `from`, `to`, `createdAt`). Beğeni yazarken `set()` + ardından `matches/{pairId}` için `create()` — ilk kez oluşturuluyorsa bu bir **eşleşmedir** (yeni doküman `create` yalnızca yoksa başarılı olur; yani karşılıklı beğeninin atomic tespiti `create` davranışıyla yapılabilir). Alternatif: batch/transaction ile `matches` dokümanını kontrol et. Eşleşme anında: `chats/{pairId}` dokümanı + iki tarafa FCM push (transaction içinde değil, `create` başarısından sonra).
- **Güvenlik kuralları:** `likes` okuma → kullanıcı yalnızca kendi gönderdiği beğenileri okuyabilir (kimin beğendiğini **önizlemeden** gizli tutmak için `to` alanı üzerinden sorgu kapalı; "Seni Beğenenler" premium özellikse `matches` oluşmadan `to` sorgusunu kurallarda kısıtla — kurallarda geçerli bir sebep olmadan `likes` koleksiyonunu `where('to', '==', uid)` ile okumaya izin verme, bu Tinder Gold'un ticari sırrıdır).
- **MVP:** beğeni → eşleşme anında bildirim yeterli. "Kimin beğendiğini önceden gör" (Likes You) özelliğini **premium** olarak sonraya bırak.

---

## 4. Moderasyon ve güvenlik: engelleme/raporlama, profil doğrulama, spam koruması

**KISA CEVAP:** 2026 standart beklentisi: **(1)** in-app raporlama + engelleme (1:1 mesajlaşma uygulamaları için Google Play'de zorunlu), **(2)** kullanıcı üretimi içerik için koşullar/metin onayı + moderasyon süreci, **(3)** profil doğrulama — selfie + liveness kontrolü (opsiyonel ama rozet/görünürlük ile teşvik edilen), **(4)** spam koruması: cihaz parmak izi, tek cihazdan çoklu hesap, link analizi, davranışsal sinyaller, rate limiting. Play'de sosyal/tanışma uygulamaları için **Child Safety Standards self-sertifikasyonu** zorunlu.

**KANIT:**
- Google Play UGC politikası — raporlama + engelleme zorunluluğu:
  > "Apps with user-generated content must have robust moderation... You must provide clear terms of use, an in-app system for reporting objectionable content, and a function for users to block others."
  > "UGC features that enable 1:1 user interaction with specific users (for example, direct messaging...) must provide an in-app functionality for blocking users."
  — https://support.google.com/googleplay/android-developer/answer/9876937
- Play Child Safety Standards (10 Nisan 2025 duyurusu):
  > "Social and dating apps must now comply with the Child Safety Standards Policy, which requires self-certification on Play Console before publishing."
  — https://support.google.com/googleplay/android-developer/answer/15899442
- Fotoğraf doğrulama — endüstri deseni (Bumble örneği + sahtecilik karşıtı sinyal katmanları):
  > "Photo Verification process requires users to provide unique photos to Bumble in order to validate the authenticity of their profiles" + "they leave behavioral traces, such as IP addresses, devices, and patterns such as swiping speed/frequency, incoming reporting activity"
  — https://partnershiponai.org/bumble-framework-case-study/
  > "flag potential scammers before they reach legitimate users... A person's estimated age based on their selfie differs significantly from the age indicated by their provided date of birth"
  — https://www.globaldatinginsights.com/featured/5-ways-dating-platforms-can-mitigate-genai-romance-scams/
- Doğrulama yaklaşımı — risk tabanlı, katmanlı:
  > "make it optional but reward verified users. Grant them priority visibility, premium feature access, or special badges" + "Start with email verification, then offer photo verification for a badge, and reserve ID checks for suspicious activity"
  — https://appscrip.com/blog/dating-app-profile-verification-process/
  > "The verification bar on most dating apps has historically been very low... In dating, the biggest fear has always been friction" + "people cannot detect deepfakes reliably... Layered, context-aware detection is what stands up to industrialized, AI-powered fraud."
  — https://www.veriff.com/fraud/beyond-catfish-trust

**Bizim için sonuç:**
- **MVP'de zorunlu:** (1) profilde ve her mesaj/hesapta raporla + engelle (Play UGC politikası şartı), (2) kayıtta kullanıcı sözleşmesi onayı (şart), (3) telefon numarası doğrulama (spam bot engeli), (4) tek cihaz + IP + davranış sinyaliyle hesap kısıtlaması/rate limit, (5) Play Child Safety self-sertifikasyonu, (6) in-app moderasyon: rapor akışı → yönetici paneli (Firebase Console / admin fonksiyonları).
- **Sonraya:** fotoğraf doğrulama (selfie + liveness — opsiyonel rozet, KVKK'da biyometrik veri = özel nitelikli, açık rıza şart, bkz. Bölüm 6), ID doğrulama, AI deepfake tespiti, otomatik NSFW foto tarama. "Doğrulanmış" rozetini görünürlük/öncelikle teşvik et — zorunlu yapma (dönüşüm kaybı).

---

## 5. Google Play + Apple'ın tanışma uygulaması içerik politikaları

**KISA CEVAP:**
- **Google Play:** Tanışma/eşleştirme uygulamaları **Age-Restricted Content and Functionality** politikasına giriyor: Play Console'da **Restrict Minor Access** (18 yaş altını engelleme) zorunlu; yalnızca yetişkin hedef kitlesi (18+) beyanı yapılır. UGC politikası: ToS onayı, raporlama + engelleme, moderasyon, tesadüfi cinsel içerik **varsayılan filtreli** (2 eylemle kapatılabilir) + çocuk erişimi engellenir. İçerik derecelendirmesi IARC anketiyle — tanışma uygulamaları tipik olarak **Mature 17+** (ankete göre bölgesel 18+).
- **Apple:** 1.1.4 "hookup" uygulamaları/pornografi reddedilir; cinsel içerik "çıplaklık/şehvet uyandırıcı" sınırında; tanışma uygulamaları **4.3 Spam** kapsamında — "meaningfully different or improved experience" sunulmazsa yeni başvuru reddedilir. Yaş derecelendirmesi tipik olarak **17+**; 1.2.1(a) gereği beyan edilen yaşa göre erişim kısıtlaması mekanizması şart.

**KANIT:**
- Play Age-Restricted Content and Functionality (dating = çekirdek işlevse block minors zorunlu):
  > "Apps whose core functionality is to facilitate matchmaking or dating... are required to use the Play Console functionality and tools to block minors"
  > "Apps where matchmaking or dating is an incidental feature are not required to block minors, provided they implement appropriate age-gating safeguards"
  — https://support.google.com/googleplay/android-developer/answer/16302250?hl=en ; duyurular: https://support.google.com/googleplay/android-developer/answer/16550159 (30 Ekim 2025), https://support.google.com/googleplay/android-developer/answer/16926792 (15 Nisan 2026)
- Play Restrict Minor Access mekanizması:
  > "If your app is only suitable or designed for an adult audience, you can enable the Restrict Minor Access feature to restrict minors from your app. Minors are determined based on the age provided in their Google Account"
  — https://support.google.com/googleplay/android-developer/answer/9867159
- Play IARC içerik derecelendirmesi:
  > "All apps must have a content rating from the IARC to be on Google Play... Misrepresentation of your app's content may result in removal or suspension"
  — https://support.google.com/googleplay/android-developer/answer/9898843?hl=en
- Play UGC + tesadüfi cinsel içerik:
  > "Such content is hidden by default behind filters that require at least two user actions in order to completely disable" + "Children... are explicitly prohibited from accessing your app using age screening systems"
  — https://support.google.com/googleplay/android-developer/answer/9876937
- Apple 1.1.4 (müstehcenlik/hookup) ve 4.3 (tanışma = spam kategorisi):
  > "Overtly sexual or pornographic material... This includes 'hookup' apps and other apps that may include pornography or be used to facilitate prostitution"
  > "Certain kinds of apps, such as dating, flashlight, sound effects, wallpaper, simple timers, and fortune telling, are well established on the App Store and we will not accept new submissions unless they offer a meaningfully different or improved experience."
  — https://developer.apple.com/app-store/review/guidelines/
- Apple 17+ derecelendirme + yaş kısıtlama mekanizması:
  > "17+ Apps... Frequent or intense sexual content or nudity" (tanışma uygulamaları tipik 17+)
  > "1.2.1(a): creator apps must... use an age restriction mechanism based on verified or declared age to limit access by underage users"
  — https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/ ; https://developer.apple.com/news/?id=ey6d8onl

**Bizim için sonuç:**
- **Play'de:** (1) IARC anketiyle derecelendirme al (tanışma+UGC için **Mature 17+** beklenir), (2) "18 and over" hedef kitle + **Restrict Minor Access** aç (zaten 18+ politikamız var — Google hesabı yaşına göre Play otomatik engeller), (3) UGC zorunlulukları: ToS onayı, raporla + engelle, moderasyon, (4) ana akış cinsel içerik barındırmıyor — "tesadüfi cinsel içerik" filtresi gerekmez ama profil foto moderasyonu şart (gizli cinsel fotoğraflar için).
- **App Store'da:** (1) 17+ derecelendirme beyanı (18+ EULA'mız 17+'ı aşar mı diye Apple'ın "override to higher rating" kuralına bakılır — EULA 18+ ise derecelendirmeyi 17+'da tutmak sorunlu olabilir; App Store Connect "Override to Higher Age Rating" ile 17+→18+ zorunlu tutulabilir), (2) **Farklılaşma kritik**: numeroloji+burç konsepti Apple'ın 4.3 "dating = spam" filtresinden geçmek için "meaningfully different" iddiasını destekliyor — mağaza listelemesi ve açıklama metinlerinde bunu netleştir.
- Apple 1.1.4 için: mesajlaşmada "hookup" dilini, sadece cinsel amaçlı kullanıcı arayüzünü tasarlama; profil fotoğrafları için hafif moderasyon.

---

## 6. Türkiye: KVKK, 18 yaş kısıtı, özel yasal gereklilikler

**KISA CEVAP:** Tanışma uygulamaları için Türkiye'de **tanışma uygulamasına özel bir yasa yok**; genel rejim geçerli: **KVKK 6698** (aydınlatma, açık rıza, özel nitelikli veriler — biyometrik fotoğraf doğrulama dahil —, VERBIS kaydı, yurt dışı aktarım kuralları, saklama süreleri), **18+ kısıtı** (TMK erginlik 18; Play Restrict Minor Access ve Apple yaş mekanizmasıyla uygulanır), **5651 sayılı Kanun** (içerik/yer sağlayıcı yükümlülükleri, erişim engelleme listesi), **ETK 6563** (ticari elektronik ileti için ayrı açık rıza). 1 Mayıs 2026'da yürürlüğe giren değişikliklerle sosyal ağ sağlayıcıları için 15 yaş altı yasağı + 15-18 yaş ayrıştırılmış hizmet ve **yaş doğrulama** zorunluluğu geldi (1 Kasım 2026'da uygulanacak).

**KANIT:**
- KVKK özel nitelikli veri tanımı (biyometrik = fotoğraf doğrulama):
  > "data concerning health, sexual life... and the biometric and genetic data are deemed to be special categories of personal data" → "It is prohibited to process special categories of personal data. However, such processing is permitted under... explicit consent"
  — https://www.kvkk.gov.tr/Icerik/6649/Personal-Data-Protection-Law
- KVKK mobil uygulama rehberi (Mart 2025) — veri minimizasyonu, izinler, VERBIS:
  > "hizmetin sunulması için gerekli olandan daha fazla kişisel veri talep edilmesi durumunda... değerlendirilmeli" + "Veri Sorumluları Siciline kayıt yükümlülüğünün de yerine getirilmesi önem arz etmektedir" (yurt dışı sağlayıcılar dahil)
  — https://www.kvkk.gov.tr/SharedFolderServer/CMSFiles/8ba209bb-fa93-4479-84f0-dd55aac97a0f.pdf
- KVKK 2024 değişikliği — yurt dışı aktarım (1 Eylül 2024'ten itibaren açık rıza/karar rejimi):
  > "Veri sorumlusu tarafından yapılacak aydınlatma... Tebliğ hükümlerine de uygun olmalıdır" + 2024/1072 sayılı İlke Kararı: ticari elektronik ileti için rıza, hizmet sunumunun ön şartı yapılamaz
  — https://www.kvkk.gov.tr/Icerik/8338/2025-1072 ; https://www.kvkk.gov.tr/SharedFolderServer/CMSFiles/MTY5MjZiZWNiNjQ3N2I.pdf
- KVKK uyumunun ürün tasarımına etkisi (hukuk bürosu özeti, Nisan 2026):
  > "KVKK compliance... is a core legal requirement that affects product design, onboarding screens, privacy notices, consent flows, SDK integrations..." + "app should not request access to... location... unless the access is necessary for a specific function" + VERBIS ve özel nitelikli veri kuralları
  — https://advocateturkey.com/2026/04/30/kvkk-compliance-for-mobile-applications-and-digital-platforms/
- 1 Mayıs 2026 Kanunu (5651 dahil değişiklik) — çocuk güvenliği ve yaş doğrulama:
  > "sosyal ağ sağlayıcıların 15 yaş altındaki kullanıcılara hizmet sunması yasaklanmış; 15-18 yaş aralığındaki kullanıcılar için ise ayrıştırılmış ve güvenli hizmet sunulması zorunlu" + "platformların yaş doğrulama mekanizmaları kurması" (uygulama: 1 Kasım 2026)
  — https://www.moral.av.tr/tr/hukuki-haberler/sosyal-ag-saglayicilar-ve-oyun-platformlarina-yonelik-cocuk-guvenligi-odakli-yeni-duzenlemeler-getirildi-2973
- Türk hukukunda rıza yaşı / erginlik (TMK m.11 — 18):
  > "Türk Medeni Kanunu m. 11'e göre, erginlik 18 yaşının tamamlanmasıyla başlayacağından Türk hukukunda yaş sınırı 18'dir."
  — https://dergipark.org.tr/tr/download/article-file/5359791
- 5651 sayılı Kanun (içerik sağlayıcı/yer sağlayıcı yükümlülükleri ve erişim engelleme):
  — https://mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=5651&MevzuatTertip=5&MevzuatTur=1

**Bizim için sonuç (MVP öncesi zorunlu işler):**
- **Aydınlatma metni (KVKK m.10) + açık rıza ekranları:** kayıt akışında ayrı ayrı (1) üyelik/iletişim, (2) konum, (3) pazarlama bildirimi — tek ekranda birleştirme (2025/1072 İlke Kararı'na aykırı).
- **18+ doğrulama:** kayıtta doğum tarihi zorunlu + "18 yaşından büyüğüm" beyanı; Play Restrict Minor Access; Apple 17+/18+ derecelendirme. Fotoğraf doğrulama (biyometrik) eklenecekse **özel nitelikli veri olarak ayrı açık rıza** gerekir.
- **VERBIS kaydı** (tüzel kişi şirket kurulunca) + veri envanteri; konum verisi için saklama süresi ve silme/imha prosedürü.
- **ETK 6563:** push/marketing bildirimleri için ayrı ticari elektronik ileti rızası (üyelik şartı yapılamaz).
- **5651:** yer sağlayıcı olarak iletişim bilgileri, şikayet mekanizması, yasal içerik kaldırma süreci.
- 1 Kasım 2026 itibarıyla "sosyal ağ sağlayıcı" tanımına girersek 15-18 ayrıştırma/yaş doğrulama — tanışma uygulamamız zaten 18+ olduğu için bu kapsam büyük ölçüde otomatik karşılanır (hukuki görüşle teyit edilecek).

---

## 7. Günlük etkileşim: bildirim sıklığı, günlük içerik, etik tasarım

**KISA CEVAP:** Bilimsel veri: **haftada ~3 push optimum; günde 1 push bile kullanıcı kaybettirir** (SSRN çalışması: haftada 3 en yüksek etki, günde 1 → churn; haftalık ±1 sapma 5 haftada aktif kullanıcının %4.8-5.9'unu kaybettirir). Tanışma sektöründe aşırı bildirim → opt-out ve %60'a varan etkileşim düşüşü; güne yayılmış birkaç bildirim ani patlamalardan iyidir. **Günlük burç** deseni güçlüdür: sabah bildirimi + alışkanlık yaratır (DAU artışı), ama "sadece günlük içerik" düşük switching cost'ludur (kullanıcı 6 uygulamadan aynı metni alır) — kişiselleştirme ve derin kanca gerekir. Apple 4.5.4: push marketing yalnızca açık opt-in ile; iOS 18/26'dan beri Bildirim Özetleri/önceliklendirme → "relevancy north star". Opt-in oranları: iOS ~%44, Android ~%81 — izin **değer gösterdikten sonra** istenmeli.

**KANIT:**
- SSRN ampirik çalışması (hedefleme ve push sıklığı):
  > "three push notifications per week typically yield the highest effectiveness, whereas sending one notification per day often leads to customer attrition. In addition, excessive behavioral-based pushes can raise privacy concerns, prompting users to disable location services... deviating from the optimal notification frequency by even one push per week could result in a loss of up to 4.8% (for one more) or 5.9% (for one less) of the app's active customers within five weeks."
  — https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4921432
- Tanışma dikeyinde push sıklığı:
  > "In dating, notifications are often perceived as personal messages... If there are too many messages, notification opt-outs increase and engagement drops. Several evenly distributed sends throughout the day perform more consistently than sharp spikes"
  — https://www.kadam.net/en/blog/publishers/push-frequency-verticals-gambling-fintech-dating-nutra/
  > "Dating apps see 60% decline in engagement due to aggressive notification strategies" + "iOS opt-in ~43.9%, Android ~81.5%" + "Request permissions after users experience value from your app"
  — https://www.anstrex.com/blog/the-ultimate-guide-to-push-notification-consent-in-2025
- Apple 4.5.4 (push kuralları):
  > "Push Notifications must not be required for the app to function, and should not be used to send sensitive personal or confidential information. Push Notifications should not be used for promotions or direct marketing purposes unless customers have explicitly opted in... and you provide a method in your app for a user to opt out"
  — https://developer.apple.com/app-store/review/guidelines/
- iOS 18/2025 Bildirim Özetleri + Priority Notifications (relevancy baskısı):
  > "Apple Intelligence notification summaries are officially here to highlight priority content... Relevancy should remain a North Star for brands... or risk getting deprioritized by the algorithms." + "Both Apple and Android are actively taking steps to give users more control over push notifications"
  — https://growth.airship.com/rs/313-QPJ-195/images/Airship-2025-Push-Notification-Benchmarks-EN.pdf ; https://www.airship.com/blog/3-ios-android-updates-to-consider-in-your-2025-push-notification-strategy/
- Günlük burç içeriği deseni (sabah bildirimi + günlük alışkanlık):
  > "Send a morning notification with a teaser: 'Your stars have a message for you today, Scorpio.'... Apps that add horoscope notifications report significant increases in daily active users" + 12 burç × günde 1 çağrı = 12 API call/gün, cache deseni
  — https://roxyapi.com/blogs/add-daily-horoscopes-any-app-10-lines
  > "Apps with horoscope features see 40% higher DAU than those without" + "Cache daily horoscopes - They don't change throughout the day" + "Add push notifications - 'Your daily horoscope is ready!'"
  — https://vedika.io/blog/horoscope-api-integration
- Günlük içeriğin tuzakı (switching cost):
  > "Daily content drives installs and early opens, but it has almost no switching cost. A user who reads 'today is a good day for communication'... gets the exact same line... from six other apps"
  — https://astrology-api.io/blog/multi-year-transit-roadmap-retention-2026
- Kişiselleştirme + izin zamanlaması:
  > "personalised timing — sending each user a notification at the time they most frequently open the app — outperforms fixed time slots by 30-40%" + "ask for push permission after the user has experienced the app's value — after their second or third session"
  — https://productgrowth.in/insights/consumer/push-notification-strategy/

**Bizim için sonuç:**
- **Bildirim politikası (MVP):** günde **en fazla 1**, tercihen haftada 3-5 planlı gönderim (SSRN: haftada 3 optimum); burç/günlük içerik bildirimi **açık opt-in**; tüm bildirimler kişiselleştirilmiş (kullanıcının burcu/yükseleni/numeroloji numarası referanslı); tercih merkezi (focus window, "sadece eşleşme bildirimleri" toggle'ı). Aşırı hedefli bildirimleri ve günlük "geri dön" spamlerini kullanma.
- **Günlük burç + numeroloji içerik** MVP'de: sabah bildirimi → "Günün Sayısı + Günün Burç Yorumu" tek ekran; 12 burç + 9 numeroloji numarası = günde maks. ~21 içerik kaydı (12 API çağrısı deseni bizde geçerli; Firebase'de kendi içerik koleksiyonumuzla aynı mantık). Kişiselleştirme kancası: her kullanıcıya doğum tarihinden türeyen **benzersiz** günlük sayı/uyum yorumu — bu "6 uygulamadan aynı metin" tuzağını kırar.
- **Etik tasarım:** sonsuz kaydırma için günlük beğeni limiti (Right Swipe Limiter — Tinder'ın sağlıklı sınırı), bildirim sıklığında kullanıcı kontrolü, bağımlılık desenlerinden (kayıp korkusu zamanlayıcıları, zorunlu bildirim) kaçınma. Apple'ın Bildirim Özetleri çağında "değer odaklı, segmentli, kişisel" gönderim hem opt-in'i korur hem Store incelemesini kolaylaştırır.

---

## NumeraMatch ürün kararları (özet)

### MVP'de (ilk sürüm)
1. **Swipe deck:** el yazımı `Gesture.Pan()` + Reanimated 4 (like/nope/super-like overlay + threshold/velocity commit). Kütüphane yok. `rn-swiper-list` referans olarak kullanılır. GH 2.32 (SDK 57 varsayılanı).
2. **Eşleşme:** `likes/{sortedPair}` compound key + `matches/{sortedPair}` create-detection; eşleşme anında çift taraflı push + sohbet açılışı. Beğeniler gizli (karşı taraf yalnızca eşleşme olunca görür).
3. **Konum:** sadece ön plan (when-in-use) izni; Tinder tarzı kullanıcı seçimli mesafe aralığı; Firestore çok alanlı lat/lng sorgusu (geohash yok). **Arka plan konumu/kesişim yok.**
4. **Moderasyon (Play şartı):** raporla + engelle (profil + mesaj), ToS onayı, telefon doğrulama, hesap rate-limit/cihaz sinyali, Play Child Safety self-sertifikasyonu, yönetici paneli (rapor kuyruğu).
5. **Mağaza uyumu:** Play: IARC anketi (Mature 17+ beklenir), 18+ hedef kitle + Restrict Minor Access. Apple: 17+ (EULA 18+ ise override değerlendirilir), 1.1.4'e uygun mesajlaşma, 4.3'e karşı "numerolojiyle farklılaşan tanışma" anlatısı.
6. **Türkiye uyumu:** aydınlatma + ayrı ayrı açık rıza ekranları (2025/1072 uyumlu), 18+ doğum tarihi kontrolü, VERBIS (şirket kurulumu sonrası), ETK 6563 ticari ileti rızası, saklama süreleri.
7. **Etkileşim:** günlük burç+numeroloji içeriği (sabah push, opt-in), günde ≤1 bildirim, tercih merkezi, günlük beğeni limiti.
8. **Veri modeli değişikliği değil:** Firebase JS SDK + Firestore kuralları bu rapordaki pattern'leri destekleyecek şekilde güncellenir (rules: likes okuma kısıtı, matches oluşturma koşulu).

### Sonraki sürümlere (post-MVP / premium)
9. **"Yanından geçti" (Happn tarzı):** yalnızca net ürün kararı sonrası; arka plan izni + Play özel inceleme başvurusu + iOS Always akışı; kesişim verisi anonim/gecikmeli, tam konum asla; KVKK açık rızası; kısa saklama süresi.
10. **"Seni Beğenenler" (Likes You):** premium özellik — beğenilerin gizliliği korunur, ücretli görünürlük; "Only People I've Liked" benzeri gizlilik toggle'ı.
11. **Fotoğraf doğrulama:** selfie + liveness (opsiyonel, rozet + görünürlük teşviki); biyometrik = özel nitelikli veri → ayrı açık rıza; ileride ID doğrulama + deepfake tespiti (risk tabanlı katman).
12. **AI moderasyon:** NSFW foto tarama, davranışsal spam tespiti (link analizi, çoklu hesap), otomatik rapor sınıflandırma.
13. **Geo harita / kesişim görselleştirme, geofencing** — Happn'in forensic saldırı yüzeyi nedeniyle en sona bırakılır.

---

## Kaynaklar

- https://expo.dev/changelog/sdk-57 — SDK 57 changelog (reanimated/worklets/GH sürümleri)
- https://docs.expo.dev/versions/latest/sdk/location/ — expo-location (arka plan izinleri, Android 14, iOS Always/Allow Once)
- https://github.com/expo/expo/issues/33911 — expo-location iOS izin akışı sorunu/çözümü
- https://docs.expo.dev/versions/v57.0.0/sdk/reanimated/ — SDK 57 reanimated dokümanı
- https://paddyb.com/tutorials/react-native-gesture-handler-3-expo-migration.html — GH 3.0 + SDK 57 uyumu
- https://www.npmjs.com/package/react-native-deck-swiper — react-native-deck-swiper durumu
- https://github.com/webraptor/react-native-deck-swiper/issues/139 — deck-swiper bakım eksikliği
- https://github.com/Skipperlla/rn-swiper-list — rn-swiper-list (aktif, reanimated tabanlı)
- https://github.com/react-native-motion-kit/react-native-swipe-deck — @react-native-motion-kit/swipe-deck
- https://vp0.com/blogs/tinder-card-swipe-animation-react-native-reanimated-free-ios-template-vibe-codin — el yazımı swipe deseni
- https://rorklab.net/en/articles/rork-dev/rork-reanimated-gesture-handler-advanced-animation — Tinder kart deseni (Rork Lab)
- https://firebase.google.com/docs/firestore/solutions/geoqueries — Firestore geo sorguları (geohash)
- https://puf.io/posts/how-to-perform-geoqueries-on-firestore-somewhat-efficiently/ — geohash vs native (Mart 2024+) maliyet karşılaştırması
- https://firebase.google.com/docs/firestore/manage-data/transactions — Firestore transaction kuralları
- https://github.com/AdvaitTahilyani/RoomieMatch — mutual match + chat dokümanı deseni
- https://stackoverflow.com/questions/70455825/ — Firestore'da dizi vs collection ölçeklenebilirliği
- https://www.tinderpressroom.com/introducing-tinder-gold-a-first-class-swipe-experience — Tinder Gold Likes You
- https://policies.tinder.com/web/safety-center/tools/privacy/in/en/ — Tinder gizlilik kontrolü (Only People I've Liked)
- https://support.google.com/googleplay/android-developer/answer/9876937 — Play UGC politikası (raporla + engelle zorunluluğu)
- https://support.google.com/googleplay/android-developer/answer/15899442 — Play Child Safety Standards duyurusu
- https://support.google.com/googleplay/android-developer/answer/16302250 — Play Age-Restricted Content and Functionality (dating)
- https://support.google.com/googleplay/android-developer/answer/9867159 — Play Restrict Minor Access
- https://support.google.com/googleplay/android-developer/answer/9898843 — Play IARC içerik derecelendirmesi
- https://developer.apple.com/app-store/review/guidelines/ — App Review Guidelines (1.1.4, 4.3, 4.5.4)
- https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/ — Apple yaş derecelendirme değerleri
- https://developer.apple.com/news/?id=ey6d8onl — 1.2.1(a) yaş kısıtlama mekanizması
- https://www.globaldatinginsights.com/news/happn-responds-to-geo-location-questions/ — Happn gizlilik söylemi
- https://ar5iv.labs.arxiv.org/html/1605.06533 — yakınlık uygulamaları multilateration saldırısı (akademik)
- https://pmc.ncbi.nlm.nih.gov/articles/PMC7252105/ — Happn forensic analizi (akademik)
- https://partnershiponai.org/bumble-framework-case-study/ — Bumble fotoğraf doğrulama + davranışsal sinyaller
- https://www.globaldatinginsights.com/featured/5-ways-dating-platforms-can-mitigate-genai-romance-scams/ — GenAI dolandırıcılık sinyalleri
- https://appscrip.com/blog/dating-app-profile-verification-process/ — doğrulama seviyeleri ve en iyi uygulamalar
- https://www.veriff.com/fraud/beyond-catfish-trust — deepfake doğrulama, katmanlı savunma
- https://www.kvkk.gov.tr/Icerik/6649/Personal-Data-Protection-Law — KVKK İngilizce metin (özel nitelikli veri m.6)
- https://www.kvkk.gov.tr/SharedFolderServer/CMSFiles/8ba209bb-fa93-4479-84f0-dd55aac97a0f.pdf — KVKK Mobil Uygulamalarda Mahremiyet Tavsiyeleri (Mart 2025)
- https://www.kvkk.gov.tr/Icerik/8338/2025-1072 — 2025/1072 İlke Kararı (SMS doğrulama + ayrı rıza)
- https://advocateturkey.com/2026/04/30/kvkk-compliance-for-mobile-applications-and-digital-platforms/ — KVKK mobil uyum özeti
- https://www.moral.av.tr/tr/hukuki-haberler/sosyal-ag-saglayicilar-ve-oyun-platformlarina-yonelik-cocuk-guvenligi-odakli-yeni-duzenlemeler-getirildi-2973 — 1 Mayıs 2026 Kanunu (15 yaş altı yasağı)
- https://dergipark.org.tr/tr/download/article-file/5359791 — Türk hukukunda rıza yaşı (TMK 18)
- https://mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=5651&MevzuatTertip=5&MevzuatTur=1 — 5651 sayılı Kanun
- https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4921432 — push sıklığı ampirik çalışması (haftada 3 optimum)
- https://www.kadam.net/en/blog/publishers/push-frequency-verticals-gambling-fintech-dating-nutra/ — dikeylere göre push sıklığı
- https://www.anstrex.com/blog/the-ultimate-guide-to-push-notification-consent-in-2025 — opt-in oranları + dating %60 düşüş
- https://growth.airship.com/rs/313-QPJ-195/images/Airship-2025-Push-Notification-Benchmarks-EN.pdf — Airship 2025 push benchmarkları
- https://www.airship.com/blog/3-ios-android-updates-to-consider-in-your-2025-push-notification-strategy/ — iOS 18 Bildirim Özetleri
- https://roxyapi.com/blogs/add-daily-horoscopes-any-app-10-lines — günlük burç içerik deseni (12 API çağrısı/cache)
- https://vedika.io/blog/horoscope-api-integration — horoskop DAU etkisi
- https://astrology-api.io/blog/multi-year-transit-roadmap-retention-2026 — günlük içeriğin switching cost tuzağı
- https://productgrowth.in/insights/consumer/push-notification-strategy/ — push zamanlaması/kişiselleştirme

> **Doğrulanamayan/ikincil kaynaklar:** (1) "günde 1 push → churn" ve "haftada 3 optimum" SSRN makalesinden (abstract-based, tam metin çekilmedi) — ancak yönü tüm kaynaklarla tutarlı. (2) "Horoskop özelliği %40 DAU artırır" iddiası ticari API satıcısı blogundan (vedika.io), bağımsız doğrulanmadı — içerik eklemenin engagement faydası genel olarak destekleniyor ama %40 rakamını pazarlama iddiası say. (3) Türkiye'de "tanışma uygulamasına özel yasa yok" tespiti dolaylı (genel KVKK/5651/ETK rejimi); tanışma uygulamalarına özel bir mevzuat taraması avukat görüşüyle teyit edilmeli — özellikle 1 Kasım 2026'da uygulanacak "sosyal ağ sağlayıcı" tanımının kapsamı.