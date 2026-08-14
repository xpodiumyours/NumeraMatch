# NumeraMatch — Hukuki Dokümantasyon (docs/hukuk)

> # ⚠️ BU BELGELER TASLAKTIR
>
> **Avukat onayı ZORUNLUDUR.** Bu klasördeki tüm belgeler; yazılım geliştirici ekibi tarafından, web araştırmasına dayalı olarak hazırlanmış **taslak** metinlerdir. Hukuki danışmanlık teşkil etmezler. Yayından (mağaza başvurusu) önce:
>
> 1. Bir **avukat / hukuk bürosu** tarafından Türk hukuku (KVKK, 5651, tüketici, abonelik) bakımından incelenmeli,
> 2. **Google Play ve Apple'ın o tarihteki güncel politika metinleriyle** karşılaştırılmalı,
> 3. Aşağıdaki "Yayın Öncesi Doldurulacaklar" listesindeki bilgiler girilmelidir.
>
> Tarih: **Ağustos 2026**

---

## Belge Listesi

| # | Dosya | İçerik |
|---|---|---|
| 1 | [`01-kvkk-aydinlatma.md`](./01-kvkk-aydinlatma.md) | KVKK m.10 aydınlatma metni — veri sorumlusu, veriler, amaçlar, hukuki sebepler, aktarım/yurt dışı aktarım, saklama, m.11 hakları, başvuru yöntemi, **operasyonel/pazarlama bildirim onayı ayrımı** |
| 2 | [`02-gizlilik-politikasi.md`](./02-gizlilik-politikasi.md) | Gizlilik Politikası (mağaza + kullanıcı) — veri toplama tablosu, Firebase Analytics, üçüncü taraflar, güvenlik, 18- çocuk verisi, haklar + **uygulama içi hesap silme prosedürü**, değişiklik, iletişim |
| 3 | [`03-kullanim-kosullari.md`](./03-kullanim-kosullari.md) | Kullanım Koşulları — 18+ şartı, hesap, davranış kuralları, içerik yasağı, raporlama/engelleme, fesih, **premium abonelik** (otomatik yenileme/iptal), fikri mülkiyet, sorumluluk reddi, uyuşmazlık (Türk hukuku, KVKK), numeroloji/burç **eğlence amaçlıdır** ibaresi |
| 4 | [`04-moderasyon-proseduru.md`](./04-moderasyon-proseduru.md) | Raporlama/engelleme akışı + Firestore `blocks`/`reports` önerisi, inceleme SLA'ları, yasaklı içerik listesi, **CSAM süreci**, hesap askıya alma, Play zorunlulukları |
| 5 | [`05-magaza-uyum.md`](./05-magaza-uyum.md) | Google Play: Restrict Declared Minors, Data Safety yanıtları, IARC, Child Safety; Apple: 1.1.4, **4.3(b) farklılaşma kanıtı** (numeroloji), 5.1.1(v) hesap silme, abonelik şeffaflığı, **17+ derecelendirme** |

---

## Yayın Öncesi Doldurulacaklar (Checklist)

### Şirket / İletişim Bilgileri (tüm belgelerde)
- [ ] **[ŞİRKET ADI]** — tüzel kişilik kuruldu mu? (KVKK veri sorumlusu = şirket)
- [ ] **[ADRES]** — resmî adres
- [ ] **[MERSIS NO]**
- [ ] **[KVKK_BASVURU@EPOSTA]** — KVKK başvuru kanalı
- [ ] **[DESTEK@EPOSTA]** — destek kanalı
- [ ] **[MODERASYON@EPOSTA]** — moderasyon kanalı
- [ ] **[CHILDSAFETY@EPOSTA]** — Çocuk Güvenliği İrtibat Kişisi (Play Console beyanı)

### VERBİS
- [ ] **[VERBİS NO]** — Kayıt yükümlülüğü var mı, avukatla teyit edildi mi?
  - Not: 04.09.2025 tarihli 2025/1572 sayılı Kurul Kararı ile eşikler güncellendi: 50'den az çalışan + 100 milyon TL altı bilanço → muafiyet (özel nitelikli veri işlemeyenler için). Muafiyet olsa bile aydınlatma/veri güvenliği/saklama-imha yükümlülükleri devam eder.

### Web / Yayın
- [ ] Gizlilik Politikası **herkese açık URL**'de yayınlanacak (App Store + Google Play zorunluluğu)
- [ ] Kullanım Koşulları aynı URL ailesinde
- [ ] **Hesap silme web sayfası** (giriş gerektirmeyen, HTTPS): https://numermatch.com/hesap-silme
- [ ] **Çocuk Güvenliği Standartları sayfası** (CSAE yasağı, Uygulama adı + geliştirici adı referanslı)
- [ ] Kişisel Veri Saklama ve İmha Politikası yayını (KVKK Yönetmeliği)

### Uygulama İçi
- [ ] Kayıt akışında aydınlatma metni gösterimi (KVKK m.10)
- [ ] **İki ayrı onay kutusu**: (1) Operasyonel bildirimler, (2) Pazarlama bildirimleri (KVKK 14.01.2026 Duyurusu — parçalı açık rıza)
- [ ] Açık rıza ekranı ile aydınlatma ekranı **ayrı** ekranlar (Kurul'un 18.02.2026 tarihli 2026/347 sayılı İlke Kararı)
- [ ] Ayarlar → Bildirimler: iki tür bildirimin ayrı yönetimi (uygulama içi + cihaz)
- [ ] 18 yaş altı kayıt engeli (doğum tarihi beyanı + red)
- [ ] Ayarlar → Hesap → **Hesabı Sil** (30 gün teyidi, abonelik uyarısı + mağaza abonelik yönetimi linki)
- [ ] Raporla / Engelle butonları (profil + sohbet)
- [ ] Abonelik ekranında fiyat (₺99,99/ay), süre, otomatik yenileme, iptal yolu beyanı

### Mağaza Konsolları
- [ ] Play Console: Restrict Declared Minors **etkin**
- [ ] Play Console: IARC anketi (beklenen: Mature 17+)
- [ ] Play Console: Data Safety formu (Firebase Analytics, RevenueCat dahil; Gizlilik Politikası ile tutarlı)
- [ ] Play Console: Child Safety Standards beyanı + irtibat kişisi
- [ ] App Store Connect: 17+ derecelendirme + UGC/mesajlaşma beyanı
- [ ] App Review notu: 4.3(b) farklılaşma kanıtı (numeroloji eşleştirme motoru, günlük burç/numeroloji bildirimi)

### Takip Edilecek Gelişmeler (Ağustos 2026 itibarıyla)
- [ ] **1 Kasım 2026** — 7578 sayılı Kanun'un 15 yaş altı sosyal ağ yasağı ve oyun platformu hükümleri yürürlükte. NumeraMatch'in "sosyal ağ sağlayıcı" kapsamına girip girmediği ve yaş doğrulama (e-Devlet token) modeline uyum avukatla değerlendirilecek.
- [ ] Google Play Age-Restricted politikasının anonim/random sohbet genişlemesi (**26 Ağustos 2026**) — mevcut uygulama yapısında değişiklik gerektirip gerektirmediği kontrol edilecek.
- [ ] Apple 4.3(b) kapsamında mevcut dating uygulamalarının kaldırılabileceği kuralı — sürekli güncelleme ve farklılaşma önemli.

---

## Önemli Kaynaklar (anahtar)

- KVKK 14.01.2026 push bildirim Duyurusu: https://www.kvkk.gov.tr/Icerik/8578/
- KVKK Kurulu 2026/347 sayılı İlke Kararı (açık rıza/aydınlatma ayrımı): https://gunespartners.com/makale/sirketler-icin-kvkk-uyum-rehberi
- VERBİS: https://kvkk.gov.tr/Icerik/8426/
- Google Play Restrict Declared Minors: https://support.google.com/googleplay/android-developer/answer/16302250?hl=en
- Google Play Child Safety Standards: https://support.google.com/googleplay/android-developer/answer/14747720?hl=en
- Apple App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Apple hesap silme: https://developer.apple.com/support/offering-account-deletion-in-your-app/
- 7578 sayılı Kanun (1 Kasım 2026): https://www.bbc.com/turkce/articles/cede39q8jjlo

*Her belgenin kendi dipnot bölümünde tam kaynak listesi bulunur.*