# Moderasyon Prosedürü

| | |
|---|---|
| **Sürüm** | 1.0 (Taslak) |
| **Tarih** | Ağustos 2026 |
| **Hazırlayan** | NumeraMatch taslak |
| **Durum** | TASLAK — Yayın öncesi avukat onayı ve mağaza gereklilikleriyle (Google Play Child Safety Standards) uyum kontrolü ZORUNLUDUR |

> Bu prosedür; kullanıcı raporlarının incelenmesi, yasaklı içerik listesi, hesap askıya alma ve çocuk güvenliği (CSAM) süreçlerini düzenler. Google Play'in Social/Dating kategorilerine yönelik **Child Safety Standards** politikası; yayımlanmış standartlar, uygulama içi geri bildirim mekanizması, CSAM ele alışı ve çocuk güvenliği irtibat kişisi zorunluluğu getirir (bkz. Dipnot 1).

---

## 1. Amaç ve Kapsam

Bu prosedür, NumeraMatch ("**Uygulama**") içindeki kullanıcı kaynaklı içeriklerin (profil, bio, fotoğraf, sohbet mesajları) denetimine ilişkin esasları belirler. Amaç; yasaklı içeriğin hızla kaldırılması, kullanıcı güvenliğinin sağlanması ve yasal/mağaza yükümlülüklerinin yerine getirilmesidir.

---

## 2. Uygulama İçi Raporlama ve Engelleme Akışı

### 2.1 Raporlama (Kullanıcı Tarafı)

- Her profil ekranında ve sohbet ekranında **"Raporla"** butonu bulunur.
- Rapor kategorileri: (a) Sahte hesap, (b) Taciz/tehdit, (c) Cinsel içerik, (d) Nefret söylemi, (e) Spam/dolandırıcılık, (f) 18 yaş altı olduğundan şüphelenilen kullanıcı, (g) Diğer.
- Rapor, kategori ve (varsa) mesaj/ekran görüntüsü referansı ile birlikte Firestore'daki `reports` koleksiyonuna yazılır (bkz. Bölüm 5).

### 2.2 Engelleme (Kullanıcı Tarafı)

- Kullanıcı, bir başka kullanıcıyı **"Engelle"** butonu ile engelleyebilir.
- Engelleme işlemi Firestore'daki `blocks` koleksiyonuna kaydedilir:
  - `blockerId` (engelleyen) ve `blockedId` (engellenen) alanları yazılır.
  - Engellenen kullanıcı, engelleyenin profiline erişemez; mesaj gönderemez; eşleşme listelerinde birbirlerine gösterilmez.
- Engelleme kullanıcıya özeldir ve otomatik olarak moderasyon incelemesi **tetiklemez**; ancak istatistiksel anormallik tespitinde değerlendirmeye alınır.

### 2.3 Raporlama SLA'ları (İnceleme Süreleri)

| Rapor Kategorisi | Öncelik | Hedef İnceleme Süresi |
|---|---|---|
| **CSAM / 18 yaş altı şüphesi** | Kritik | **24 saat içinde** ilk inceleme; tespit hâlinde derhâl içerik kaldırma + yetkili makamlara ve Google'a bildirim (bkz. Bölüm 4) |
| Cinsel içerik, taciz, tehdit, nefret söylemi | Yüksek | **24 saat içinde** ilk inceleme |
| Sahte hesap, spam, dolandırıcılık | Normal | **72 saat içinde** |
| Diğer | Düşük | **5 iş günü içinde** |

> Not: Bu SLA'lar şirketin tek kişilik geliştirici ekibine göre gerçekçi hedeflerdir. Mağaza onayında bu sürelerin makul görülmesi beklenir; kullanıcılar inceleme sonucu hakkında Uygulama içi "Destek" mesajları ve/veya e-posta ile bilgilendirilir.

---

## 3. Yasaklı İçerik Listesi

Aşağıdaki içerikler **kesin olarak yasaktır** ve tespit edildiğinde kaldırılır:

1. **Çocuk istismarı içeriği (CSAM)** ve 18 yaş altı kişileri hedefleyen her türlü cinsel içerik;
2. Cinsel organ tasvirleri, pornografik içerik, cinsel hizmet teklifleri, "hook-up" amaçlı açık içerik;
3. Taciz, tehdit, şantaj, zorbalık;
4. Nefret söylemi (ırk, etnik köken, din, cinsiyet, cinsel yönelim, engellilik temelli);
5. Spam, zincir mesajlar, istenmeyen reklam, yönlendirme linkleri, dolandırıcılık;
6. Yasa dışı faaliyet teşviki (uyuşturucu, silah, suç);
7. Kişisel verilerin izinsiz ifşası (doxxing): adres, telefon, TCKN, iş yeri vb.;
8. Sahte kimlik, başkası adına hesap;
9. Şiddet içeren grafik görüntüler;
10. 18 yaş altı şüphesi taşıyan profiller (yaş kontrolüne takılmayan görsel/sözlü işaretler dahil).

---

## 4. Çocuk Güvenliği (CSAM) Süreci

Google Play **Child Safety Standards** politikası gereği (bkz. Dipnot 1, 2):

1. **Yayımlanmış Standartlar:** Çocuk istismarına karşı açık standartlarımız [URL] adresinde yayımlıdır; CSAE'yi açıkça yasaklar ve Uygulamanın adını/mağaza listesindeki geliştirici adını referans verir.
2. **Uygulama İçi Geri Bildirim Mekanizması:** "Raporla" akışı, kullanıcıların Uygulamadan çıkmadan şikâyet iletmesine olanak tanır (Bölüm 2.1).
3. **CSAM Ele Alışı:**
   - CSAM tespit edildiği anda içerik **derhâl kaldırılır**, ilgili hesap **kalıcı olarak kapatılır** ve verileri saklanmadan imha edilir (delil niteliği taşıyanlar hariç — hukuki değerlendirme yapılır).
   - Google'ın yayınladığı **CSAM raporlama mekanizmasına** ve yürürlükteki mevzuatın gerektirdiği yetkili makamlara (Cumhuriyet savcılığı / kolluk) bildirim yapılır.
   - **Çocuk Güvenliği İrtibat Kişisi** atanır ve Play Console'da bildirilir: [CHILDSAFETY@EPOSTA].
4. **Mevzuat Uyumu:** 5237 sayılı TCK'nın çocuk istismarına ilişkin hükümleri (örn. m.103) ve 5651 sayılı Kanun kapsamındaki yükümlülükler saklıdır. Ayrıca 7578 sayılı Kanun ile 5651'e eklenen hükümler uyarınca 15 yaş altına hizmet sunmama yükümlülüğü **1 Kasım 2026**'da yürürlüğe girecek olup yaş doğrulama süreçlerimiz bu düzenlemeye göre gözden geçirilecektir (bkz. Dipnot 3).

---

## 5. Teknik Uygulama (Firestore Önerisi)

Önerilen Firestore veri modeli:

```
users/{userId}/
  ├── blockedBy: [blockerId...]          // kimlerin engellediği (sorgu optimizasyonu)
  ├── reportCount: number                // toplam rapor sayısı (anomali eşiği: 3)
  └── status: "active" | "suspended" | "banned"

blocks/{autoId}
  ├── blockerId: string
  ├── blockedId: string
  └── createdAt: timestamp

reports/{autoId}
  ├── reporterId: string
  ├── reportedId: string
  ├── category: string                   // Bölüm 2.1'deki kategoriler
  ├── context: { messageId?, profileId? }  // referans verileri
  ├── status: "open" | "reviewing" | "resolved" | "dismissed"
  └── createdAt: timestamp

suspensions/{autoId}
  ├── userId: string
  ├── reason: string
  ├── duration: "temporary" | "permanent"
  └── createdAt: timestamp
```

Güvenlik kuralları: `blocks` ve `reports` koleksiyonlarına yalnızca kimliği doğrulanmış kullanıcılar yazabilir; okuma yalnızca moderatör/şirket hesabına açıktır.

**Otomatik eşikler (öneri):**
- `reportCount >= 3` → hesap **otomatik geçici askıya** alınır ve inceleme kuyruğuna düşer (insan incelemesi zorunludur, otomatik kalıcı kapatma yoktur).
- Aynı kullanıcıdan belirli bir kullanıcıya 10+ mesaj ve engellenme ardışıklığı → taciz işareti olarak değerlendirilir.

---

## 6. Hesap Askıya Alma / Kapatma Kararları

| Durum | İşlem | Bildirim |
|---|---|---|
| İhlal eşiği aşıldı (3+ rapor) | Geçici askıya alma (7 gün) + inceleme | Uygulama içi bildirim + e-posta (neden ve itiraz yolu ile) |
| Ağır ihlal (CSAM, tehdit, dolandırıcılık) | **Kalıcı kapatma** | E-posta |
| Tekrarlanan orta düzey ihlal | Kalıcı kapatma | E-posta |
| Mağaza/makam talebi | Talep doğrultusunda işlem | Talep eden kuruma göre |
| 18 yaş altı tespiti | Derhâl kapatma + veri silme | E-posta (varsa) |

- Kullanıcıya her kararda **itiraz hakkı** tanınır: [DESTEK@EPOSTA] üzerinden 15 gün içinde itiraz edilebilir.
- Kapatılan hesapların verileri, KVKK m.7 ve Saklama/İmha Politikası uyarınca imha edilir.

---

## 7. Mağaza Zorunlulukları (Google Play — Play'in zorunlu kıldığı özellikler)

- **Restrict Declared Minors:** Play Console'da etkinleştirilmiştir; 18 yaş altı beyan eden kullanıcılar erişemez (bkz. Dipnot 4).
- **Child Safety Standards uyumu:** Yayımlanmış standartlar ([URL]), in-app geri bildirim (Bölüm 2.1), CSAM ele alışı (Bölüm 4), çocuk güvenliği irtibat kişisi ([CHILDSAFETY@EPOSTA]).
- **Target audience:** IARC anketinde "18 and over" hedef kitle beyanı (bkz. `05-magaza-uyum.md`).
- **Data Safety formu:** Toplanan veri ve SDK'lar (Firebase, RevenueCat) beyanları, `05-magaza-uyum.md` Bölüm 3 ile birebir uyumlu olmalıdır.

---

## 8. İletişim ve Kayıtlar

- Moderatör/irtibat: [MODERASYON@EPOSTA]
- Raporlama ve karar kayıtları, KVKK saklama süreleri (azami 2 yıl) boyunca Firestore'da güvenli şekilde tutulur; imha süreçleri Saklama/İmha Politikası'na göre yürütülür.
- İstatistikler (rapor sayısı, ortalama inceleme süresi, kapatılan hesap sayısı) aylık gözden geçirilir.

---

## Dipnotlar (Kaynak URL'ler)

1. Google Play, "Learning more about our Child Safety Standards policy" (Social ve Dating kategorileri kapsamda: yayımlanmış CSAE standartları, in-app feedback, CSAM ele alışı, çocuk güvenliği irtibat kişisi; kullanıcı yaşının önemi olmadığı açıkça belirtilir): https://support.google.com/googleplay/android-developer/answer/14747720?hl=en
2. Google Play Developer Program Policy (Child Safety Standards, Data safety section): https://support.google.com/googleplay/android-developer/answer/17190352?hl=en — Tech Coalition best practices: https://www.techcoalition.org
3. 7578 sayılı Kanun (RG 01.05.2026, 33240) — 15 yaş altına hizmet sunmama, yaş doğrulama, ebeveyn kontrol araçları; 22. ve 23. maddeler 1 Kasım 2026'da yürürlükte: https://www.morogluarseven.com/tr/insights/ma-gazette-tr/ma-gazette-sayi-160-4-haziran-2026/sosyal-medya-ve-oyun-platformlarina-yeni-yukumlulukler-getirildi-2/ — https://www.yilmaztatlihukuk.com/post/turkiyede-cocuklar-icin-sosyal-medya-yasagi-7578-sayili-kanun
4. Google Play, "Age-Restricted Content and Functionality" (Restrict Declared Minors; dating uygulamaları için 28.01.2026 itibarıyla zorunlu): https://support.google.com/googleplay/android-developer/answer/16302250?hl=en