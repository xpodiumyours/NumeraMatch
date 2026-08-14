# 11 — Demo'dan Gerçek Ürüne: AI Ajanlarıyla Çalışırken Planlama ve Süreç Disiplini

> **Bağlam:** NumeraMatch (numeroloji + burç tabanlı tanışma platformu, Türkiye pazarı, Firebase backend, premium abonelik). AI coding ajanlarıyla geliştiriliyor. Hedef: demo değil, gerçek ürün çıkarmak.
> **Yöntem:** Web araştırması (websearch + webfetch), Ağustos 2026. Her soru için: KISA CEVAP → KANIT (URL + alıntı) → Bizim için sonuç.

---

## 1. Demo-itis: "Parlayan ama çürüyen yüzey" tuzağı

**KISA CEVAP:** AI'ın tek seferde ürettiği şey yapısal olarak *stateless bir demo'dur*: tek cihazda, tek kullanıcıda, tek oturumda doğru görünür. Demo ile gerçek ürün arasındaki fark kalite değil **biçimdir** (state, kimlik, güven sınırı). Tuzak, demo'nun sessizce ürün pozisyonuna terfi etmesidir — parlayan yüzey, ikinci bir gerçek kullanıcı geldiğinde çöker. "Çalışıyor" ile "bozulmuyor" farklı şeylerdir: AI mutlu yol (happy path) kodunu hızla yazar, ama üretimin istediği şey sınır durumları, hata yolları, eşzamanlılık ve saldırı direncidir.

**KANIT:**

- https://mk0r.com/t/vibe-coded-mvp-breaks — *"A one-shot prompt produces a stateless front-end demo. An MVP is defined by state that survives a second session and a second user. Vibe coded MVPs fail at that gap (persistence, auth, multi-user state)... the demo is convincing precisely because the hard parts only fail when a second person shows up."* — Ayrıca: *"The honest test is one sentence: does the value of your app survive a refresh on someone else's phone? If yes, ship the vibe-coded version. If no, you are looking at a demo."*
- https://tomodahinata.com/en/blog/vibe-coding-ai-generated-code-production-hardening-guide — *"Generative AI writes happy-path code astonishingly fast. But what production asks is the edge cases and adversarial conditions: what happens when the network drops, when malformed input arrives, when concurrent access occurs, when you're attacked."* Ve üretimde kırılan 5 yer: ① sınır doğrulama, ② hata yönetimi/timeout/retry, ③ sunucu tarafı yetkilendirme, ④ yarış koşulları/idempotency, ⑤ anlamlı testler.
- https://jacobian.org/2020/jan/16/demos-prototypes-mvps/ — *"An MVP is a fully functional product — albeit a 'minimal' one. It's a complete product that a real customer can use, with minimal training or guidance."* Demo'lar satış için yapılır ve **atılmak için yazılır**; MVP'yi ise evrilterek gerçek ürüne dönüştürmeyi planlarsın.
- https://batteriesincluded.io/blog/vibe-coded-demo-to-production-hardening — *"A working demo on your phone is not a production app... The gap is that your demo was never tested with real accounts, real users, or unusual situations."* Ve: *"Second device, different login state. What happens when a login session expires, someone logs out, or installs the app fresh on a new phone. These situations exist in theory but rarely get tested. Most vibe coded apps skip them entirely."*
- https://developers.redhat.com/articles/2026/02/17/uncomfortable-truth-about-vibe-coding — *"You're three months into your project... You change one small thing and four other features break... This is not the AI being dumb. It's the natural consequence of building without specifications... The gap between a working demo and a production system remains vast, and AI doesn't bridge that gap automatically. It just makes the demo easier to reach."* Ayrıca "functionality flickering": belirtilmeyen detayları ajanın her seferinde farklı doldurması.

**Bizim için sonuç:** NumeraMatch'te asıl değer *birikmiş state'tir* (profiller, eşleşmeler, sohbet geçmişi, premium durumu). Bu, mk0r'un "ikinci kullanıcı sınırı" tanımına tam olarak giren bir uygulama. "Değer, başka birinin telefonunda refresh'e dayanıyor mu?" testine EVET diyebilmek için persistence, auth ve sunucu tarafı doğruluk zorunlu. Demo aşamasını bitirip "hardening" moduna geçişi bilinçli bir karar olarak ilan etmeliyiz (tomodahinata: iskelet korunur, kırılan 5 nokta pekiştirilir — tam yeniden yazım nadiren gerekir).

---

## 2. Spec/Ticket disiplini: AI ajanına iş tarifi nasıl olmalı

**KISA CEVAP:** AI ajanı için ticket, insan için yazılmış story'den farklıdır: ajan boşlukları içgüdüyle doldurmaz, **icat eder** (yanlış dosya yolları, uydurma tipler, kapsam dışı özellikler). Etkili ticket: ① kabul kriterleri makineyle doğrulanabilir (gözlenebilir + atomik + sınırlı), ② hata durumları (error states) açıkça listelenir, ③ "Out of Scope" maddesi vardır, ④ yazma kapsamı (write scope — hangi dosyalar değiştirilebilir) belirtilir, ⑤ kanıt talebi vardır (hangi test geçecek). Test: "Bu ticket'ı hiçbir ek bağlam vermeden bir ajana ver, incelemeden sonra 'done' tanımına uygun çıktı üretir mi?" Ajan "done"u doğrulayamıyorsa, iş bitmemiştir.

**KANIT:**

- https://ricardominas.com/insights/spec-driven-development-tickets — *"A development-ready SDD ticket has to answer several questions that a user story intentionally leaves open. What are all the possible outcomes of this feature, not just the happy path? What happens when the user provides invalid input, when a dependency is unavailable, when concurrent requests arrive simultaneously? What is explicitly out of scope...?"* Ve: *"Write it for the cases adjacent enough that a developer might reasonably include them. If they build something listed here, that is a conversation to have."* Ayrıca "AI'ı belirsizlik dedektörü olarak kullan": ticket'ı ajana yapıştır, "netleştirmeden sor" — soru soruyorsa ticket hazır değildir.
- https://tekk.coach/spec-driven-development/acceptance-criteria-agents-can-actually-execute/ — *"The agent needs criteria it can execute. That means machine-verifiable... A criterion should be observable, atomic, and bounded. If it isn't, you're not writing acceptance criteria. You're writing a wishlist and asking a model to guess."* Örnek: *"Given a valid email and password, POST /api/login returns 200 and sets an httpOnly session cookie"* — belirsiz "smoothly" değil.
- https://www.atlassian.com/blog/development/spec-driven-ai-migration — Atlassian 100+ GraphQL migrasyonunu bir haftada bitirdi: *"A well-specced Jira ticket is the best possible prompt for an agent. It carries structured intent, bounded scope, and verifiable acceptance criteria in a format that doesn't decay."* Ve: *"The quality of output was directly proportional to the quality of the spec."* Ayrıca doğrulama: "output parity" karşılaştırması + ayrı doğrulama ajanı.
- https://openspec.tech/why/ — *"Tickets without explicit acceptance criteria produced code that 'worked' in isolation but didn't satisfy the actual requirement. The agent declared the ticket done because it had no way to verify otherwise. Reviews became the only quality gate. But by the time a human reviewed the output, the agent had already moved on, building subsequent tickets on top of incorrect foundations. Errors compounded geometrically."* Çözüm: zorunlu `acceptanceCriteria` + test gates: *"If the agent can't verify it's done, it isn't done."*
- https://addyosmani.com/blog/good-spec/ — Üç katmanlı sınır sistemi: "Ask first" (şema değişikliği, yeni bağımlılık — insan onayı iste), "Never do" (asla secret commit etme — en işe yarayan kısıt), "Always". Ve: *"Never commit secrets" was the single most common helpful constraint in the study.* GitHub'ın 2.500+ ajan dosyası analizi.
- https://spec-coding.dev/blog/ai-agent-team-spec-workflow — 5 aşamalı akış (Intake→Task split→Implementation→Evidence→Review). Yazar kapsam (write scope) ihlali gerçek örneği: ajan `retry_count` kolonu ekledi, scope kontrolü yakaladı, özellik sonradan ayrı ticket oldu. *"The good idea survived, the unreviewed decision did not."* Ve: *"Teams that adopt test-evidence gates report that the gate catches more bad merges than the code review itself."*

**Bizim için sonuç:** NumeraMatch'te her iş parçası (ticket) şu bölümleri taşımalı: amaç, kabul kriterleri (test edilebilir, Given-When-Then), hata durumları (ağ yok, zaman aşımı, çift dokunma, oturum süresi doldu), kısıtlar (performans, güvenlik), **Out of Scope** (örn: "bu ticket'ta premium satın alma yok, reklam SDK'sı yok"), write scope (dosya listesi), kanıt (hangi test/komut). Premium ödeme akışı, sohbet ve eşleşme akışı için bunlar tartışılmaz.

---

## 3. ADR ve karar stabilitesi: ajanın aynı kararı tekrar tekrar sorgulaması

**KISA CEVAP:** Ajanın her oturumu sıfırdan başlar ve reddedilmiş çözümü her seferinde yeniden önerir; "bunu denedik" hafızası yoktur. Çözüm ADR'dir — ama pasif doküman değil, ajanın okuduğu aktif karar bağlamı olarak. ADR: Context (neden), Decision (ne karar verildi), Alternatives (neden reddedildi), Consequences (kabul edilen tavizler). Repo içinde `docs/adr/`, ajan talimat dosyasında (AGENTS.md/CLAUDE.md) özet satırlar + kritik kod noktasına tek satırlık yorum ("bilerek senkron, ADR-0031"). Ajanın kendisi karar verdiğinde ADR, PR ile aynı diff'te teslim edilmeli (yoksa PR reddedilir). ADR'ler asla silinmez, supersede edilir.

**KANIT:**

- https://www.janisexplainsarchitecture.com/blog/ai-architecture-implementation/topic-012-architecture-decision-records-as-ai-context-why-your-ai-needs-to-know-what-youve-already-decided.html — *"This happened three times before I realized the pattern. I was wasting significant time re-litigating a decided issue because AI had no memory of past decisions."* ADR'yi context'e koyunca: *"AI implemented the feature within the phase-based structure. No suggestion to simplify or restructure."* ADR'yi "case law" (içtihat) gibi düşünün.
- https://tianpan.co/blog/2026-07-02-the-adr-your-agent-never-read — *"They don't propose the rejected thing once; they propose it every time the local evidence suggests it, which is every time they read the code. A codebase with a deliberately chosen 'wrong' pattern... looks to a fresh agent like a codebase full of improvement opportunities."* Üç bağlantı seviyesi: ① `docs/adr/` keşfedilebilir yap + AGENTS.md'de işaret et; ② en çok tekrarlanan kararları talimat dosyasına tek satır özetle; ③ tuzak noktasına yorum koy (*"// intentionally synchronous, see ADR-0031"*). Ve: *"Treat decision reversals as doc changes"* — kararı geri alan PR, ADR zincirini de günceller.
- https://rickpollick.com/blog/adr-comeback-anchoring-agentic-engineering-teams — *"If you let an agent introduce a new pattern without writing the corresponding ADR, you have built a system that produces drift faster than it produces memory. The fix is to treat the ADR as a deliverable of the agent's work... Reviewer rejects the PR if the ADR is missing."* Ölçümler: ADR kapsamı (<%40 tehlikeli bölge), supersession oranı (yıllık %5–15 sağlıklı), ajanın ADR retrieval oranı.
- https://handbook.reopt.ai/en/books/agentic-documentation/adr — ADR eksikse ajan riski tablosu: monolith neden duruyor → ajan erken böler; bağımlılık neden pinli → ajan bilinen bug'a yükseltir. "Agent Guidance" bölümü: ajana neyi değiştirmemesi gerektiğini söyler.

**Bizim için sonuç:** NumeraMatch için karar verilecek ve ADR'ye bağlanacak konular: Firebase seçimi ve doküman modeli (Firestore şeması), eşleşme algoritmasının nerede çalıştığı (client vs Cloud Functions), premium doğrulamanın güven modeli (sunucu tarafı doğrulama zorunluluğu), numaroloji hesaplama kuralının tek kaynağı (sayı hesaplarını ajanın keyfi "iyileştirmesi" kullanıcı verilerini bozar!). ADR'ler NumeraMatch repo'sunda `docs/adr/` altında; AGENTS.md'ye özetler yazılır. Özellikle: "numerolojik hesaplama kuralları değiştirilemez — ADR-00X" gibi bir satır, kapsam dışı ajan "iyileştirmelerini" durdurur.

---

## 4. Ürün kapsamı: tanışma uygulaması MVP'sinde ne var, ne yok

**KISA CEVAP:** Tanışma uygulaması MVP'si "kayıt ol → profil → beğen → eşleş → sohbet" döngüsünü kapatır. Zorunlu çekirdek: onboarding+auth (telefon doğrulama), profil (fotoğraf+bio), filtreler (yaş/mesafe), eşleşme akışı, match-gated sohbet, temel güvenlik (blokla/raporla + foto doğrulama), push bildirim, tek premium satış noktası (1–2 paywall). Sonraya bırak: AI eşleştirme, video/ sesli arama, gamification, etkinlik pazar yeri, derin analitik. Kritik uyarı: moderasyon/güvenlik MVP zaman çizelgesinin İÇİNDE olmalı — sonradan eklemek daha pahalıdır ("build moderation into your MVP timeline, not after launch when abuse has already appeared").

**KANIT:**

- https://www.datingpro.com/blog/essential-dating-app-features-for-a-successful-match-experience/ — Üç katman: **Must-Have (MVP Core):** onboarding, profiller, eşleşme feed'i, chat, basic trust & safety. **Nice-to-Have Later:** AI matching, zengin analitik, video chat. **Avoid at MVP:** events marketplace, gamification, live-streaming. *"The absolute minimum for a testable product includes: Onboarding and authentication, Simple profile creation with photos, Preference filters, Basic matching feed, Mutual likes logic, One-to-one chat between matches, Push notifications for new matches and messages."*
- https://getstream.io/blog/dating-app-features/ — Feature→versiyon tablosu: Smart Filters, Real-Time Chat, Profile Verification (photo+liveness), Push MVP'de; AI matching, video/voice, gamification V2; insights, video profiller V3. *"Chat is where retention lives."* Ve: *"Build moderation into your MVP timeline, not after launch when abuse has already appeared. Building content moderation... into the MVP timeline is significantly cheaper than retrofitting it."*
- https://www.raftlabs.com/blog/how-to-build-a-dating-app — *"Skip phone verification in V1 and you will regret it within 90 days."* V1 güvenlik zemini: phone verification, photo review, match-gated messaging, report+block, subscription billing. *"We do not ship a dating product without a safety floor."*
- https://www.rapidnative.com/blogs/create-dating-app — *"Only build what is absolutely essential to deliver on your core promise. Everything else is noise."* Safety: *"user reporting, a blocking function, and some form of photo verification"* gün 1'de olmalı.
- https://jacobian.org/2020/jan/16/demos-prototypes-mvps/ — MVP "skateboard" değil, "eksiksiz ama minimal gerçek ürün": *"An MVP should never disappoint."*

**Bizim için sonuç:** NumeraMatch MVP çekirdeği: telefon/e-posta kayıt + doğrulama, profil (fotoğraf, bio, doğum verisi), numeroloji/burç filtresi ve eşleşme kartları, karşılıklı beğeni mantığı, eşleşince sohbet (media yok, metin+emoji), blokla/raporla, push (yeni eşleşme/yeni mesaj), tek premium katman (örn: sınırsız beğeni/gerçi kim beğendi). V2'ye: video, AI eşleştirme, gelişmiş analitik, boost/süper beğeni ekonomisi. Güvenlik zeminini (moderasyon, foto onayı, rapor akışı) MVP'den çıkarmak yok.

---

## 5. "Gerçek ürün" checklist'i: hata, boş, yükleme, offline ve diğer durumlar

**KISA CEVAP:** AI üretimi UI, mutlu yolu döndürür; kullanıcı ise boş liste, ağ kesintisi, çift dokunma, yarıda kapanan uygulama ile gelir. Her ekran en az 4 durumla tasarlanmalı: Loading (iskelet, 200ms sonra, mutlu yolun da temeli), Empty (neden açıkla + CTA — "en çok atlanan ve en değerli durum"), Error (spesifik + tek tıkla kurtarma + hata ID'si), Loaded. Mobil/şebekeli uygulamalar için ayrıca: Partial (bazı veri geldi, bazı gelmedi), Conflict (çift düzenleme), Offline (kuyruğa al + sync). Kullanıcıya ham hata kodu gösterme; "bir şeyler ters gitti" yetmez — "Oturumunuz sona erdi, yeniden giriş için dokunun" gerekir. İkinci cihaz/session expired/test kullanıcısı senaryoları demo'da asla test edilmez.

**KANIT:**

- https://skills.smoothui.dev/docs/state-design — Durum tablosu: Idle/Loading/Empty/Error/Partial/Success/Conflict/Offline. *"Every interactive surface has more states than 'it works'... and where AI-generated UIs fall apart. Design every state before writing any JSX."* Kurallar: skeleton 200ms sonra (anında değil), 5s'de timeout mesajı; boş durum "neden boş + CTA"; hata "specific cause + one-click recovery + support ID"; offline "queue writes locally, reconcile on reconnect". *"Don't model states as disconnected booleans (isLoading && !error && !data) — that's how impossible states appear."*
- https://batteriesincluded.io/blog/vibe-coded-demo-to-production-hardening — *"Users... will enter unexpected input, lose internet mid-request, tap twice, and close the app at the wrong moment. Without clear error handling, they see blank screens, silent failures, or half-finished states that are impossible to recover from."* Ve: *"'Something went wrong' is not enough. 'Your session expired. Tap here to log in again' is."*
- https://mobileapp.wiki/en/uiux/empty-loading-states-guide — Empty durum tipleri: first-run (onboarding fırsatı), cleared (kasıtlı boş, kutlama), no-results (sorguyu tekrarla, filtre öner). Skeleton "2026'nın altın standardı". Optimistic updates: beğeniyi hemen göster, başarısızsa geri al + kısa hata.
- https://www.nextpageit.com/blog/mobile-app-qa-launch-checklist — Lansman kalite kapısı: device/OS matrisi, regression, crash-free sessions, rollback planı, alert eşikleri ve sahibi. *"Test cold start, key screen load times, API latency, crash-free sessions, memory, battery, and network behavior on representative devices."* Android vitals eşikleri: user-perceived crash ~%1.09, ANR ~%0.47 (kötü davranış eşiği).
- https://qapractices.com/checklists/mobile-app-launch-checklist/ — *"Crash-free rate in beta testing is above 99%. No critical crashes on top 10 most-used devices."* Cold start: 3 saniye (mid-range cihazda etkileşimli duruma). Push: TestFlight/closed testing en az 1 hafta, anlamlı geri bildirim.

**Bizim için sonuç:** NumeraMatch'te durum tasarımı bir ticket türü olmalı: "Profil listesi: loading/empty/error/offline durumları" gibi. Özellikle: yeni kayıt kullanıcısı için "eşleşme yok" ekranı = onboarding fırsatı; filtre sonucu boş = "filtreleri temizle" CTA'sı; sohbette ağ kaybı = mesajı kuyruğa al + "bağlanınca gönderilecek" ibaresi; premium satın alımda hata = ödemeyi tekrar deneme yolu + destek ID. Oturum sona erme senaryosu (401 yanıtı → oturum ekranı) ayrı ticket.

---

## 6. Güvenlik ve veri: KVKK, gizlilik politikası, kullanıcı verisi — AI geliştirmede gözden kaçma riski

**KISA CEVAP:** AI üretimi kodda en yaygın hatalar: secret'ların client'a/commit'e gömülmesi (2025–26 taraması: 5.600+ AI yapımı uygulamada 400+ sızmış secret), yetkilendirmenin sadece UI'da olması (sunucu güvenmez, IDOR), rate limiting yokluğu, yutulan hatalar, migration'ların doğrudan prod veritabanına. KVKK tarafında: aydınlatma yükümlülüğü (Madde 10), açık rızanın "belirli, bilgilendirilmiş, özgür iradeyle" olması, **parçalı açık rıza (granularity)** ilkesi (tek onayda kampanya + operasyonel bildirimi birleştirmek KVKK Kurulu tarafından ihlal sayıldı — Ocak 2026 kamuoyu duyurusu), izin bağımlılığı yasağı (hizmetin doğal parçası olmayan veriye rıza şart koşulamaz), SDK'ların hukuki+teknik incelemesi, VERBIS kaydı (Türkiye'deki kullanıcıları hedefleyen yurt dışı veri sorumluları dahil), veri minimizasyonu. Gizlilik politikası "geliştirme sonunda yüklenen dosya" değil, tasarım kararıdır.

**KANIT:**

- https://batteriesincluded.io/blog/vibe-coded-demo-to-production-hardening — *"a 2025–2026 scan of over 5,600 apps built with AI coding tools found 400+ exposed secrets in production apps, per OX Security's summary of Escape.tech findings. Once a key ships inside the app download, consider it leaked."* OWASP Mobile Top 10 M3: *"your server should independently verify who is logged in and what they are allowed to do, and not trust anything the phone sends about user identity. AI-generated code frequently skips those server checks."* Veracode 2025: AI üretimi kodun %45'inde OWASP Top 10 sınıfı güvenlik açığı.
- https://appwrite.io/blog/post/deploy-vibe-coding-projects-to-production — *"The single biggest gap between a vibe-coded prototype and a production app is the permission model... That is not fine when user B can read user A's data."* Sıralı lansman öncesi kontrol: secret'lar client'tan → izinler kapat → domain+SSL → auth'u gerçek inbox'ta test → log'lar → backup + bir restore testi → rollback → AI fonksiyonlarını baştan sona oku. *"Rotate any key that ever passed through a cloud-hosted AI tool."*
- https://useoptify.com/resources/vibe-coded-app-to-production/ — 12 maddelik başarısızlık listesi: frontend-only auth (`if localStorage token showAdminPanel`), IDOR, SQL injection (%20), NEXT_PUBLIC secret'lar, rate limiting yokluğu, sessiz yutulan hatalar (Sentry yok), prod veritabanına ad hoc migration, **staging yok + rollback yok**, sıfır test, N+1, erişilemezlik, okunamayan kod.
- https://advocateturkey.com/2026/04/30/kvkk-compliance-for-mobile-applications-and-digital-platforms/ — *"KVKK compliance... is no longer optional. It is a core legal requirement that affects product design, onboarding screens, privacy notices, consent flows, SDK integrations, marketing tools, data storage, cloud infrastructure, cybersecurity, user rights, and cross-border transfers."* *"Consent should not be hidden inside general terms of use. It should not be bundled with unrelated processing activities... pre-ticked boxes, dark patterns... forbidden."* *"A mobile app developer should not integrate SDKs without legal and technical review."*
- https://www.kvkk.gov.tr/Icerik/8578/mobil-uygulamalar-uzerinden-gonderilen-anlik-bildirimlere-iliskin-kamuoyu-duyurusu — KVKK Kurumu'nun 14.01.2026 kamuoyu duyurusu: tek onayda birden fazla amacı birleştirmek *"parçalı açık rıza"* (granularity) ilkesini ihlal eder: *"kullanıcının sipariş takibi gibi hizmetin doğal bir parçası olan operasyonel bildirimleri alabilmek için kampanya ve reklam içerikli bildirimleri de kabul etmek zorunda bırakıldığı görülmüştür... özgür irade unsurunu ortadan kaldırmaktadır."* Uygulama mimarisi bu ayrımı desteklemeli: kullanıcı bildirim türlerini ayrı ayrı yönetebilmeli.
- https://pekin.com.tr/2024/02/16/guideline-for-data-privacy-in-mobile-applications/ — KVKK Kurulu mobil uygulama rehberi: "permission bundling" yasağı, e-posta/telefon doğrulama, VERBIS kaydı (Türkiye'deki kullanıcıları hedefleyenler), privacy by design & by default, reşit olmayanlara özel süreç.
- https://developer.apple.com/app-store/review/guidelines/ — Guideline 5.1: gizlilik politikası uygulama içinde erişilebilir olmalı, toplanan veriyi ve üçüncü taraflarla paylaşımı tanımlamalı; *"Apps that collect user or usage data must secure user consent for the collection, even if such data is considered to be anonymous."*

**Bizim için sonuç:** NumeraMatch'te KVKK riski yüksek: konum (eşleşme için), doğum tarihi (numeroloji için — KVKK kapsamında hassas sayılabilecek veri), fotoğraflar, sohbet içeriği, push bildirim. Yapılacaklar: ayrık push onayları (operasyonel vs pazarlama — Kurul'un Ocak 2026 duyurusuna uygun), aydınlatma metni kayıt öncesi ekran, uygulama içi gizlilik ayarları, hesap silme akışı (App Store 5.1.1.2 hesap silme zorunluluğu da var), SDK envanteri (Firebase Analytics/Crashlytics/AdMob neleri topluyor), VERBIS değerlendirmesi, secret'ların client'a asla girmemesi (Firebase kuralları + Cloud Functions). KVKK uyumu "lansman öncesi checklist" maddesi değil, tasarım girdisi olmalı.

---

## 7. Üretim süreçleri: staging, özellik bayrakları, kademeli rollout, geri alma

**KISA CEVAP:** AI'ın hızına fren, üç mekanizmayla konur: ① **Ayrı ortamlar** — dev/staging/prod ayrı key'ler, preview deploy'lar, migration'lar sadece migration dosyasıyla (prod veritabanına ad hoc SQL yok); ② **Özellik bayrakları** — kod mağazadan geçmiş binary'de, bayrak uzaktan yönetilir; "kod yayınlandı, davranış bayrakla yönetilir"; kötü özellik için yeni sürüm beklemeden bayrak kapatılır (MTTR %73 düşüş); kademeli rollout (örn. %5 → 48 saat izle → %25 → %100), bayrak varsayılanı güvenli tarafta (yeni özellik OFF); ③ **Kademeli rollout + otomatik durdurma kuralları** — Google Play staged rollout (%'li), App Store phased release; crash eşiği altında otomatik durdurma. Geri alma planı önceden test edilmiş olmalı: "ilk olay, rollback hikayesini öğrenme anı değildir."

**KANIT:**

- https://mobile.wednesday.is/writing/feature-flags-enterprise-mobile-apps-2026 — *"Feature flags reduce mean time to recovery from production bugs by 73% by enabling instant rollback without a new release."* *"App Store review averages 1-3 days. A critical bug found after a release, without feature flags, means every user is affected for at least that long."* Kademeli plan: %5 → 48 saat (crash/error/behavior) → %25 → %100. Varsayılan: yeni özellikler OFF, mevcut özellikler ON. *"Feature flags are a deployment safety tool, not a quality substitute."*
- https://support.google.com/googleplay/android-developer/answer/6346149 — Google Play staged rollout: yüzde ile başlat, artır, *"halt"* ile durdur (yeni kullanıcı almaz; alanlar sürümde kalır). İlk yayında değil, güncellemelerde kullanılabilir.
- https://engineering.atspotify.com/2025/4/how-we-release-the-spotify-app-part-1 — Spotify: release haftası yalnızca kritik düzeltmeler; önemli özellikler bayrak arkasında backend'de; *"first, to a small percentage of users and, then, the following day, to 100%"*; *"If we find a severe issue during the first rollout phase, we immediately pause the rollout"*; haftalık ritim = iptal edilen release felaket değil.
- https://expo.dev/blog/the-production-playbook-for-ota-updates — `--rollout-percentage=10` ile kademeli yayın; crash en net erken sinyal; rollout'u revert et veya rollback yayınla; *"If a newly applied update crashes very early in startup... the app can mark that update as failed and fall back to a previously working update."*
- https://appwrite.io/blog/post/deploy-vibe-coding-projects-to-production — *"Confirm your backend's backup cadence and retention... Test restoring from a backup into a staging project at least once before launch... The first incident is not the moment to learn the rollback story."* *"The order matters. The same checklist run in the wrong sequence ships secrets to the public domain."*
- https://useoptify.com/resources/vibe-coded-app-to-production/ — *"Many vibe-coded apps have exactly one environment, which is also production... When the inevitable bad merge ships, the only option is to revert the commit and pray."*
- https://www.luciq.ai/blog/mobile-app-release-management — Yayın yönetimi katmanları: version adoption takibi, crash-free session izleme, otomatik durdurma kuralları (eşik altında rollout'u pause'la), per-flag izleme (sürüm sağlam görünürken tek bayrak cohort'unda crash olabilir). *"Top performers hold 99.99% crash-free sessions."* (2026 Mobile App Performance Playbook)

**Bizim için sonuç:** NumeraMatch için somut fren sistemi: ① Firestore güvenlik kuralları staging'de ayrı proje + ayrı Firebase ortamı; ② her yeni özellik (örn. "premium kartlar", "yeni eşleşme algoritması") Remote Config / feature flag arkasında; ③ Google Play staged rollout (%10 → %50 → %100) + App Store phased release; ④ Crashlytics eşik alarmı (crash-free < %99 ise rollout durdur); ⑤ backup/restore testi yayından önce; ⑥ "kill switch" bayrağı (örn. premium ödemeyi devre dışı bırak). AI ile hızlı iterasyon ancak bu frenler varsa güvenli.

---

## 8. Kalite/kapı: "shippable" tanımı ve yayın öncesi kapılar

**KISA CEVAP:** "Shippable" = kritik kullanıcı yolculukları gerçek cihazlarda çalışıyor + gözlemlenebilirlik kurulu (crash raporlama, analitik, alert) + mağaza inceleme gereksinimleri hazır (demo hesap, gizlilik etiketleri, privacy manifest, test hesabı, review notes) + rollback pratik + ilk hafta operasyon sahibi belirlenmiş. Lansman, yayınlanan build'le bitmez: ilk 48–72 saat crash, yorum, ödeme, destek izlenir; 1.1 planı yayından ÖNCE bellidir. Apple incelemelerinin %40+ çözülmemiş sorunu Guideline 2.1 (App Completeness) kaynaklı: crash, placeholder içerik, eksik bilgi. Minimum test stratejisi: gelir akışlarını kapsayan 3–5 E2E test + kritik akışlarda integration (auth, ödeme); %80 birim test kapsamı yanlış hedef.

**KANIT:**

- https://developer.apple.com/app-store/review/guidelines/ — *"Over 40% of unresolved issues are related to guideline 2.1: App Completeness, which covers crashes, placeholder content, incomplete information, and more."* Demo hesap zorunluluğu: *"If your app includes account-based features, provide either an active demo account or fully-featured demo mode... Enable backend services so that they're live and accessible during review."*
- https://www.nextpageit.com/blog/mobile-app-qa-launch-checklist — 4 kapı: Product readiness (kritik yolculuklar), Technical readiness (production build stabil + gözlemlenebilir + kurtarılabilir), Store readiness (screenshots, test account, review notes, privacy policy), Operational readiness (support script, triage owner, incident channel). Android: 31 Ağustos 2026'dan itibaren yeni uygulamalar Android 16/API 36 hedeflemeli. *"Privacy should be checked as a release artifact, not as an afterthought."* *"Hold the release when critical user journeys fail, store privacy evidence is inconsistent, review access is incomplete, crash or ANR monitoring is missing, rollback is not practical, or no named owner has accepted the remaining launch risk."*
- https://blog.appfyl.com/en/blog/mobile-app-launch-checklist/ — Lansman öncesi: analitik olayları tanımla (signup, ilk eşleşme, ödeme başladı/başarılı, hata durumları, retention sinyali); destek sahibi belirle; ilk hafta izleme planı (gün gün); *"Without analytics, you will not know where users drop off."* *"A launch is not finished until someone watches crashes, reviews, payments, support and analytics during the first week."*
- https://qapractices.com/checklists/mobile-app-launch-checklist/ — Beta (TestFlight / closed testing) en az 1 hafta, anlamlı geri bildirimle; crash-free >%99; rollback: *"Have the previous stable build ready for immediate re-submission if critical issues surface."* İlk 48–72 saat agresif izleme. Apple privacy nutrition labels + Google data safety labels tutarlılığı. Receipt validation, IAP konfigürasyonu.
- https://useoptify.com/resources/vibe-coded-app-to-production/ — *"Every audit of Lovable, Bolt, and v0 apps in 2025 found the same thing: zero tests. Even when the AI claims it has run tests, the claim is often false."* Test stratejisi: *"Three to five Playwright tests covering the revenue-generating flows: sign up, do the core action, get the output, pay. That is the difference between refactoring with confidence and refactoring with prayer."*
- https://batteriesincluded.io/blog/vibe-coded-demo-to-production-hardening — *"Even 5–10 tests that run automatically when you save or upload code will catch the breaks that prompt-based development creates constantly."* Kritik dosyaları (login, ödeme, veri erişimi) "casual AI prompt'larına kapalı" ilan et.
- https://tomodahinata.com/en/blog/vibe-coding-ai-generated-code-production-hardening-guide — Doğrulama kapıları (verification gates): type-safe sınır doğrulama, otomatik testler, statik analiz/lint, güvenlik taraması, CI/CD'de zorlama, üçüncü taraf güvenlik denetimi. *"CI fails the build if unmet... 'Build fast' and 'doesn't break in production' can be reconciled via verification gates."*

**Bizim için sonuç:** NumeraMatch için "shippable" tanımı yazılı bir kapı olmalı: ① kritik akışlar (kayıt→profil→eşleşme→sohbet→ödeme) gerçek cihazda yeşil; ② Firebase Crashlytics kurulu + sembolize + alert eşikleri; ③ temel analitik olayları (kayıt, ilk eşleşme, ödeme, dönüş) doğrulanmış; ④ mağaza paketi: demo hesap, review notes, gizlilik etiketi/data safety formu, KVKK aydınlatma linki; ⑤ 3–5 E2E test (kayıt, eşleşme, ödeme dahil); ⑥ geri alma planı + ilk hafta izleme sahibi; ⑦ 1.1 kapsamı önceden yazılmış. Bu kapıdan geçmeyen sürüm yayınlanmaz.

---

## NumeraMatch — Yayın Öncesi Checklist

### A. Demo → Ürün geçişi ("state sınırı")
- [ ] Değer akışı ikinci cihazda/yeni kurulumda da yaşıyor (profil, beğeniler, sohbet, premium durumu gerçek backend'de)
- [ ] Oturum süresi dolma / çıkış / yeniden giriş senaryoları test edildi
- [ ] A/B test kullanıcısı yok; tüm test hesapları temizlendi

### B. Spec/ticket disiplini (her iş parçası için)
- [ ] Kabul kriterleri gözlenebilir + atomik + sınırlı (Given-When-Then ile teste dönüşebilir)
- [ ] Hata durumları listede (ağ yok, timeout, çift dokunma, oturum süresi, yarış)
- [ ] "Out of Scope" maddesi var (ajanın kapsam genişletmesi engellenir)
- [ ] Write scope: değiştirilecek dosyalar belirtildi
- [ ] Kanıt talebi: hangi test/komut geçecek
- [ ] Login, ödeme, veri erişimi dosyaları "casual AI prompt'larına kapalı" olarak işaretli

### C. ADR / karar stabilitesi
- [ ] `docs/adr/` kuruldu; AGENTS.md'de özetler + kritik noktalarda tek satır yorumlar
- [ ] Karar ADR'leri var: Firebase doküman modeli, eşleşme mantığının yeri, premium doğrulama modeli, numeroloji hesaplama kurallarının değişmezliği
- [ ] Ajanın yeni pattern ürettiği PR'da ADR zorunlu (eksikse reddedilir)

### D. Kapsam (MVP çekirdeği)
- [ ] Onboarding + telefon/e-posta kayıt + doğrulama
- [ ] Profil: fotoğraf, bio, doğum verisi; foto onay akışı (moderasyon MVP içinde)
- [ ] Filtreler (yaş, mesafe, burç/numeroloji) + eşleşme feed'i
- [ ] Karşılıklı beğeni → eşleşme → match-gated sohbet (metin+emoji)
- [ ] Blokla / raporla + topluluk kuralları ekranı
- [ ] Push: yeni eşleşme + yeni mesaj (operasyonel) — pazarlama bildirimleri AYRI onay
- [ ] Tek premium katman (satın alma + geri yükleme + iptal)
- [ ] V2'ye bırakıldı listesi yazılı: video, AI eşleştirme, gamification, etkinlikler

### E. Durum tasarımı (gerçek ürün durumları)
- [ ] Her veri ekranında: loading (iskelet, 200ms), empty (neden+CTA), error (spesifik+retry+destek ID), loaded
- [ ] Offline davranış: mesaj kuyruğa alınır, "bağlanınca senkron" ibaresi
- [ ] Optimistic beğeni + başarısızsa geri alma
- [ ] Boş durumlar: ilk gün (onboarding CTA), filtre sonucu boş (filtre temizle), eşleşme yok (teşvik)
- [ ] Ham hata kodu/stack trace kullanıcıya asla gösterilmiyor

### F. Güvenlik ve KVKK
- [ ] Secret/key/token client bundle'ında ve git geçmişinde yok (AI araçlarından geçen key'ler rotasyona tabi)
- [ ] Firebase güvenlik kuralları default-deny; kullanıcı B, kullanıcı A'nın verisini okuyamıyor (IDOR testi yapıldı)
- [ ] Rate limiting: kayıt, giriş, şifre sıfırlama, eşleşme API'leri
- [ ] Aydınlatma metni (KVKK Md.10) kayıt öncesi ekranda; açık rıza özgür iradeyle, pre-ticked yok
- [ ] Parçalı açık rıza: operasyonel vs pazarlama bildirimi ayrı onay (Kurul'un 14.01.2026 duyurusu)
- [ ] İzin bağımlılığı yok (konum/push reddi çekirdek hizmeti engellemiyor)
- [ ] SDK envanteri: Firebase Analytics/Crashlytics/ödeme SDK'ları neleri topluyor — hukuki+teknik inceleme
- [ ] Gizlilik politikası uygulama içinde erişilebilir + mağaza etiketi (App privacy label / Data safety formu)
- [ ] Hesap silme akışı (5.1.1.2) + VERBIS değerlendirmesi
- [ ] Migration'lar dosya bazlı; prod veritabanına ad hoc SQL yok

### G. Üretim süreçleri
- [ ] Dev / staging / prod ayrı Firebase projeleri + ayrı key'ler
- [ ] Backup cadence + staging'de en az bir restore testi tamamlandı
- [ ] Özellik bayrakları: yeni özellikler OFF varsayılan; premium ödeme için kill-switch bayrağı
- [ ] Rollout planı: %10 → %50 → %100 (Google Play staged / App Store phased)
- [ ] Otomatik durdurma kuralı: crash-free < %99 → rollout pause
- [ ] Geri alma planı yazılı ve test edildi (önceki stabil build yeniden yüklemeye hazır)

### H. Shippable kapısı
- [ ] Kritik akışlar gerçek cihaz matrisinde yeşil (kayıt→profil→eşleşme→sohbet→ödeme)
- [ ] 3–5 E2E test (kayıt, eşleşme, ödeme) CI'da geçiyor
- [ ] Crashlytics kurulu, sembolize, alert eşikleri + sahibi belirli
- [ ] Analitik olayları tanımlı ve doğrulanmış (kayıt, ilk eşleşme, ödeme başladı/başarılı, hata, geri dönüş)
- [ ] TestFlight / closed testing en az 1 hafta, anlamlı geri bildirimle
- [ ] Mağaza paketi: demo hesap, review notes, screenshot, gizlilik linki, destek e-postası, IAP açıklaması
- [ ] Android target API (31 Ağustos 2026 itibarıyla API 36) kontrolü
- [ ] 1.1 kapsamı yayından önce yazıldı; ilk hafta izleme sahipleri (crash, yorum, ödeme, destek) atandı
- [ ] GO/NO-GO karar vericisi ve kalan riskin kabulü belgelendi

---

*Kaynak özeti: Batteries Included, mk0r.com, tomodahinata.com, Red Hat Developer, Jacob Kaplan-Moss, Ricardo Minas, Tekk.coach, Atlassian, OpenSpec, Addy Osmani, Spec Coding, JanisExplains, tianpan.co, Rick Pollick, reopt Handbook, PG Dating Pro, GetStream, RaftLabs, RapidNative, SmoothUI, MobileApp.wiki, NextPage, QAPractices, Appfyl, Apple App Review Guidelines, KVKK Kurumu (14.01.2026 duyurusu), Advocateturkey, Pekin Bayar Mizrahi, Wednesday, Google Play Help, Spotify Engineering, Expo, Appwrite, Optify, Statsig, Luciq, NewPrompt, Neural Nexus, AI Tools Guidebook, DriftLess, iagocavalcante.com.*