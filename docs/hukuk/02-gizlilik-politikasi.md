# Gizlilik Politikası

| | |
|---|---|
| **Sürüm** | 1.0 (Taslak) |
| **Tarih** | Ağustos 2026 |
| **Hazırlayan** | NumeraMatch taslak |
| **Durum** | TASLAK — Yayın öncesi avukat onayı ve mağaza (App Store / Google Play) incelemesi ZORUNLUDUR |

> **ÖNEMLİ UYARI:** Bu politika taslaktır; şirket bilgileri, VERBİS numarası ve iletişim adresleri yayın öncesi doldurulmalıdır. Apple App Store (Kılavuz 5.1.1(i)) ve Google Play (Data Safety bölümü) bu politikayı **ziyaret edilebilir bir URL'de** yayımlamanızı zorunlu kılar (bkz. Dipnot 6, 7).

---

## 1. Giriş

NumeraMatch ("**Uygulama**"), **[ŞİRKET ADI]** ("**Şirketimiz**", "**biz**") tarafından sunulan, numeroloji (isim + doğum tarihi) ve burç analizine dayalı, 18 yaş ve üzeri yetişkinlere yönelik tanışma/arkadaşlık uygulamasıdır.

Bu Gizlilik Politikası; hangi verilerinizi topladığımızı, neden topladığımızı, kimlerle paylaştığımızı, verilerinizi nasıl koruduğumuzu ve haklarınızı (silme/erişim dahil) açıklar.

**Yürürlük tarihi:** Ağustos 2026. Son güncelleme: Ağustos 2026.

---

## 2. Topladığımız Veriler ve Amaçlar

| Veri | Neden Topluyoruz? | Hukuki Dayanak (KVKK) |
|---|---|---|
| Ad, soyad | Profil oluşturma, hitap | Sözleşmenin ifası |
| E-posta | Giriş, hesap doğrulama, iletişim | Sözleşmenin ifası |
| Doğum tarihi | **18 yaş kontrolü** (zorunlu), burç ve numeroloji hesaplaması | Sözleşmenin ifası + yasal yükümlülük (çocuk koruma) |
| Profil fotoğrafı (isteğe bağlı) | Profil görünürlüğü | Kullanıcının talebi üzerine |
| Biyografi (bio) | Profil içeriği | Kullanıcının talebi üzerine |
| Sohbet mesajları | Mesajlaşma hizmeti | Sözleşmenin ifası |
| Push token + cihaz bilgisi | Bildirim gönderimi, cihaz kimliği | Sözleşmenin ifası (operasyonel) / **açık rıza** (pazarlama) — bkz. Bölüm 4 |
| Premium durumu, satın alma kayıtları | Abonelik yönetimi (₺99,99/ay) | Sözleşmenin ifası |
| Kullanım verisi (analytics) | Uygulama performansı, hata tespiti | **Açık rıza** (Firebase Analytics etkinse) |
| IP adresi, güvenlik logları | Kötüye kullanımı önleme, sahte hesap tespiti | Meşru menfaat |

**18 yaş altı:** Uygulama 18 yaş altı kullanıcılara yönelik değildir. Bilerek çocuk verisi toplamayız; 18 yaş altı olduğu tespit edilen hesap derhâl kapatılır ve verileri silinir (bkz. Bölüm 7).

---

## 3. Çerezler ve Analitik (Firebase)

Uygulama, Google'ın **Firebase Analytics** hizmetini kullanır. Bu hizmet; uygulama içi etkinlikler, ekran görüntülemeleri, cihaz kimliği ve (yapılandırmaya bağlı olarak) kullanıcı kimliği bilgilerini işler. Bu işleme yalnızca **açık rızanız** ile etkinleştirilir; rıza vermezseniz analitik veri toplanmaz.

- Firebase Analytics verileri Google LLC'nin sunucularında (çoğunlukla ABD) saklanır (bkz. Dipnot 3).
- Firebase'in veri toplama davranışı hakkında: https://support.google.com/analytics/answer/11582702

---

## 4. Push Bildirimleri — Operasyonel ve Pazarlama Ayrımı

KVKK Kurumu'nun **14 Ocak 2026 tarihli Kamuoyu Duyurusu** uyarınca (bkz. Dipnot 1) iki ayrı bildirim türü ve **iki ayrı onay** bulunur:

1. **Operasyonel bildirimler** (yeni eşleşme, mesaj, güvenlik/hesap uyarısı): Hizmetin parçasıdır; onay kutusu hizmetin kullanımına koşul değildir.
2. **Pazarlama bildirimleri** (kampanya, indirim, tanıtım): Yalnızca **ayrı açık rıza** ile gönderilir.

Bildirim tercihlerinizi **Uygulama içi Ayarlar → Bildirimler** menüsünden veya cihaz ayarlarından dilediğiniz zaman değiştirebilirsiniz; tercihler teknik olarak uygulanır. Pazarlama bildirimleri için verdiğiniz rızayı her an geri alabilirsiniz; geri alma hâlinde verileriniz pazarlama amacıyla işlenmeye devam edilmez.

---

## 5. Üçüncü Taraflar ve Veri Paylaşımı

| Üçüncü Taraf | Kullanım | Veri Kategorisi |
|---|---|---|
| **Google LLC — Firebase (Firestore, Authentication, FCM)** | Veritabanı, giriş, push bildirim, bulut depolama | Hesap, mesaj, token, cihaz |
| **Google LLC — Firebase Analytics** (yalnızca rıza ile) | Kullanım istatistiği | Etkinlik, cihaz kimliği |
| **Apple Inc. — App Store / Google Play** | Uygulama dağıtımı, abonelik faturalandırması | Abonelik durumu, ödeme bilgileri (ödeme verisi bize iletilmez) |
| **RevenueCat** (v2 sürümünde) | Abonelik doğrulama ve durum yönetimi | Kullanıcı kimliği, abonelik kayıtları |
| **Kamu kurumları** | Yalnızca yasal yükümlülük gereği | Talep edilen veri |

Verileriniz **reklam ağına satılmaz** ve kişisel veriler **satılmaz/kiralanmaz**. Firebase, Apple ve Google'a aktarım, yurt dışı aktarım hükümleri çerçevesinde uygun güvencelerle (DPA + standart sözleşme hükümleri) gerçekleştirilir.

---

## 6. Veri Güvenliği

- Tüm veri iletimi **TLS şifreleme** ile yapılır.
- Firestore'da **güvenlik kuralları** ile yetkisiz erişim engellenir; roller ve erişim kontrolleri uygulanır.
- Şifreler asla düz metin saklanmaz; kimlik doğrulama Firebase Authentication üzerinden yürütülür.
- Veri ihlali tespitinde; KVKK m.12 kapsamında en geç **72 saat** içinde Kurul'a ve etkilenen ilgili kişilere bildirim yapılır (bkz. Dipnot 2).

---

## 7. Çocuk Verisi (18 yaş altı)

Uygulama **18+** içerik derecelendirmesine sahiptir ve yalnızca yetişkinlere yöneliktir.

- Kayıt aşamasında doğum tarihi beyanı alınır; **Restrict Declared Minors** ayarı (Google Play) 18 yaş altı beyanda bulunan kullanıcıların uygulamaya erişimini engeller (bkz. Dipnot 5).
- 18 yaş altı olduğu tespit edilen hesap **kapatılır ve tüm verileri silinir**.
- Google Play'in **Child Safety Standards** politikası (Social/Dating kategorileri) uyarınca yayımlanmış çocuk güvenliği standartlarımız, uygulama içi geri bildirim mekanizmamız ve çocuk güvenliği irtibat kişimiz mevcuttur (bkz. Dipnot 4). Bu politikadaki "Çocuk Güvenliği" bölümü [URL] adresinde yayımlanır.
- Türkiye'de 7578 sayılı Kanun ile 5651 sayılı Kanun'a eklenen hükümler uyarınca, sosyal ağ sağlayıcıların 15 yaş altı çocuklara hizmet sunmama yükümlülüğü **1 Kasım 2026** tarihinde yürürlüğe girecektir; bu düzenlemeye uyum için gerekli değerlendirme yapılmaktadır (bkz. Dipnot 8).

---

## 8. Haklarınız ve Hesap Silme

### 8.1 KVKK m.11 Hakları

İşlenip işlenmediğini öğrenme, bilgi talep etme, düzeltme, silme/yok etme, aktarım bildirimi, itiraz ve tazminat haklarınızın tamamı Bölüm 6'daki aydınlatma metninde açıklanmıştır. Başvurular azami 30 gün içinde sonuçlandırılır.

### 8.2 Uygulama İçi Hesap Silme (Apple 5.1.1(v) ve Google Play gereklilikleri)

Apple App Store Kılavuzu **5.1.1(v)** ve Google Play politikaları uyarınca, hesabınızı **uygulama içinden** silebilirsiniz (bkz. Dipnot 6, 7):

- **Yol:** Ayarlar → Hesap → Hesabı Sil
- Hesap silme; hesap kaydını, profil bilgilerini, sohbet içeriklerini ve kişisel verilerinizi **kalıcı olarak** kaldırır. Geçici devre dışı bırakma (deaktivasyon) hesap silme yerine geçmez.
- Silme işlemi **azami 30 gün** içinde tamamlanır; tamamlandığında e-posta ile bildirim yapılır.
- **Abonelik uyarısı:** Uygulama içi hesap silme işlemi, mağaza üzerinden yürüyen otomatik yenilenen aboneliğinizi **iptal etmez**. Aboneliği ayrıca iptal etmeniz gerekir:
  - **iOS:** Ayarlar → Apple Kimliği → Abonelikler (veya uygulama içi "Aboneliği Yönet" butonu)
  - **Android:** Google Play → Abonelikler
- Kimliğinizi doğrulamak için kayıtlı e-postanıza onay kodu gönderilebilir; ancak hesap silme için bize e-posta yazmanız veya telefonla aramanız gerekmez.
- Yasal saklama yükümlülüğü (örn. vergi kayıtları) kapsamındaki sınırlı veriler, ilgili mevzuattaki süre boyunca saklanabilir; bu veriler hesap silme sonrası profil ile ilişkilendirilemez hâle getirilir.

### 8.3 Uygulamayı Silen Kullanıcılar (Google Play Deletion URL)

Google Play'in zorunlu kıldığı **hesap silme web adresi** aşağıdadır (uygulama yüklü olmasa dahi kullanılabilir):
**[https://numermatch.com/hesap-silme]**

---

## 9. Değişiklikler ve Bildirim

Bu politika zaman zaman güncellenebilir. Önemli değişikliklerde; uygulama içi bildirim ve/veya e-posta ile bilgilendirme yapılır. Güncel sürüm her zaman [URL] adresinde yayımlıdır. Politikadaki değişiklikler yayımlandığı tarihte yürürlüğe girer; değişiklikten sonra uygulamayı kullanmaya devam etmeniz yeni politikayı kabul ettiğiniz anlamına gelir.

---

## 10. İletişim

Sorularınız, hak talepleriniz ve çocuk güvenliği konuları dahil her türlü geri bildirim için:

- **Veri koruma / KVKK:** [KVKK_BASVURU@EPOSTA]
- **Çocuk Güvenliği İrtibat Kişisi (Child Safety Point of Contact):** [CHILDSAFETY@EPOSTA]
- **Adres:** [ADRES]

---

## Dipnotlar (Kaynak URL'ler)

1. KVKK Kurumu, "Mobil Uygulamalar Üzerinden Gönderilen Anlık Bildirimlere İlişkin Kamuoyu Duyurusu" (14.01.2026): https://www.kvkk.gov.tr/Icerik/8578/mobil-uygulamalar-uzerinden-gonderilen-anlik-bildirimlere-iliskin-kamuoyu-duyurusu — Özet analiz: https://www.morogluarseven.com/insights/publications/articles-en/public-announcement-on-push-notifications-sent-via-mobile-applications/
2. KVKK Kurulu'nun 24.01.2019 tarihli ve 2019/10 sayılı Kararı (72 saat veri ihlali bildirimi): https://kvkk.gov.tr/SharedFolderServer/CMSFiles/8662692a-80ff-49a8-9ce9-7aca5b69ccd7.pdf
3. Firebase / Google Analytics veri toplama ve Google Play Data Safety beyanı: https://firebase.google.com/docs/android/play-data-disclosure — https://support.google.com/analytics/answer/11582702
4. Google Play, "Child Safety Standards" (Social/Dating kapsamı; yayımlanmış standartlar, in-app geri bildirim mekanizması, CSAM ele alışı, çocuk güvenliği irtibat kişisi): https://support.google.com/googleplay/android-developer/answer/14747720?hl=en
5. Google Play, "Age-Restricted Content and Functionality" (Restrict Declared Minors — dating uygulamaları için 28.01.2026 itibarıyla zorunlu): https://support.google.com/googleplay/android-developer/answer/16302250?hl=en
6. Apple, "Offering account deletion in your app" (App Review Kılavuzu 5.1.1(v) — uygulama içi hesap silme, deaktivasyonun yetersizliği, Sign in with Apple revoke): https://developer.apple.com/support/offering-account-deletion-in-your-app/ — Kılavuz: https://developer.apple.com/app-store/review/guidelines/
7. Google Play, "Data Safety section" (Data Safety formu, hesap silme URL'si zorunluluğu): https://support.google.com/googleplay/android-developer/answer/10787469
8. 7578 sayılı Kanun (RG 01.05.2026, 33240) — 15 yaş altına hizmet sunmama yükümlülüğü, 1 Kasım 2026 yürürlük: https://www.bbc.com/turkce/articles/cede39q8jjlo — Hukuki değerlendirme: https://www.hakanmert.av.tr/15-yas-alti-sosyal-medya-yasagi/