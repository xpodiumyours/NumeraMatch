# Güvenlik Politikası

Bu belge, NumeraMatch uygulamasının güvenlik önlemlerini ve sorumluluk bildirimlerini içerir.

## 1. Veri Güvenliği

### 1.1 Firebase Yapılandırması
- Firebase API anahtarları **asla** kodda saklanmaz
- Tüm hassas yapılandırma değişkenleri `.env` dosyasından okunur
- `.env` dosyası `.gitignore` ile Git'ten hariç tutulmuştur
- Örnek yapılandırma için `.env.example` dosyasını kullanın

### 1.2 Firestore Güvenlik Kuralları
Firestore güvenlik kuralları (`firestore.rules`) şu korumaları sağlar:

- **Kullanıcı Profilleri**: Yalnızca kullanıcı kendi profilini düzenleyebilir
- **Beğeniler**: Kullanıcılar yalnızca kendi beğenilerini oluşturabilir
- **Eşleşmeler**: Yalnızca eşleşmeye dahil kullanıcılar erişebilir
- **Sohbet Mesajları**: 
  - Yalnızca match'e dahil kullanıcılar mesaj okuyabilir/yazabilir
  - `from` alanı gönderenin UID'si ile doğrulanır
  - Match varlığı otomatik kontrol edilir
- **Raporlar**: 
  - Rapor uzunluğu sınırlandırılmıştır (500 karakter)
  - Kullanıcılar yalnızca kendi raporlarını görebilir
- **Engellemeler**: Kullanıcılar yalnızca kendi engellemelerini yönetebilir

## 2. Kimlik Doğrulama

### 2.1 Yaş Doğrulama
- Uygulama 18+ yaş sınırı gerektirir
- Onboarding ekranında yaş beyanı alınır
- `ageVerified` alanı yalnızca kendi UID ile yazılabilir

### 2.2 Oturum Yönetimi
- Firebase Authentication ile güvenli oturum
- Oturum durumu AsyncStorage ile persist edilir
- Çıkış yapıldığında tüm yerel veriler temizlenir

## 3. Bildirim Güvenliği

### 3.1 Push Token Yönetimi
- Expo push token'ları yalnızca kendi UID ile güncellenebilir
- Token formatı regex ile doğrulanır (`ExponentPushToken[...]`)
- Bildirim izni kontrolü zorunludur

### 3.2 Yerel Bildirimler
- Android 8+ için bildirim kanalı gereklidir
- Kullanıcı izin vermezse bildirim programlanmaz

## 4. İçerik Moderasyonu

### 4.1 Raporlama Sistemi
- Her profilde ve sohbette "Raporla" butonu bulunur
- Rapor kategorileri: sahte hesap, taciz, cinsel içerik, nefret söylemi, spam, 18 yaş altı şüphesi
- Raporlar Firestore'da güvenli şekilde saklanır

### 4.2 Engelleme
- Kullanıcılar birbirini engelleyebilir
- Engellenen kullanıcılar birbirini göremez
- Engellemeler eşleşme listesinden kaldırır

### 4.3 Yasaklı İçerik
Aşağıdaki içerikler kesinlikle yasaktır:
- Çocuk istismarı içeriği (CSAM)
- Pornografik içerik
- Taciz, tehdit, şantaj
- Nefret söylemi
- Spam ve dolandırıcılık
- Kişisel veri ifşası (doxxing)

## 5. Hesap Yönetimi

### 5.1 Hesap Silme
- Kullanıcılar hesaplarını kalıcı olarak silebilir
- Silme işlemi tüm verileri temizler
- KVKK uyumlu veri imha süreci

### 5.2 Veri Erişimi
- Kullanıcılar kendi verilerine erişebilir
- Profil paylaşımı için kontrollü sharing

## 6. Güvenlik Önerileri

### 6.1 Geliştiriciler İçin
```bash
# .env dosyasını oluşturun
cp .env.example .env

# Firebase credentials'larınızı ekleyin
# ASLA .env dosyasını commit etmeyin
```

### 6.2 Kullanıcılar İçin
- Güçlü şifreler kullanın
- Şüpheli profilleri rapor edin
- Kişsel bilgilerinizi (telefon, adres) paylaşmayın

## 7. İletişim

Güvenlik açıklarını bildirmek için: [security@numeramatch.app]

## 8. Uyumluluk

- **KVKK** (Kişisel Verilerin Korunması Kanunu)
- **Google Play Child Safety Standards**
- **Firebase Security Best Practices**
- **Expo Security Guidelines**

---

*Son güncelleme: Ağustos 2026*
