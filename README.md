# NumeraMatch ✦

Numeroloji (Pisagor, Keldani, Yaşam Yolu, Kader, Ruh) + burç bilgileriyle insanları buluşturan, Happn/Tinder tarzı bir tanışma platformu. Günlük kişisel mesajlar, sayı uyumu skorları ve eşleşme sohbeti.

## Hızlı Başlangıç (Demo Mod)

Firebase anahtarları boşken uygulama **demo modda** çalışır: kayıt, keşif, eşleşme, sohbet tamamen cihazda simüle edilir.

```bash
npm install
npm start
```

- Expo Go ile telefonunuzdan QR okutun
- `npx expo start --android` (emülatör)

## Firebase'e Bağlama

1. [Firebase Console](https://console.firebase.google.com) → **Proje oluştur**
2. **Proje Ayarları → Uygulamalarınız** → Android uygulaması ekle (paket adı: `com.numeramatch.app`)
3. Firebase config (apiKey, projectId vb.) → `src/config/firebase.ts` içine yapıştırın
4. Firebase'de şunları açın:
   - **Authentication** → E-posta/Şifre oturumu (Sign-in method)
   - **Firestore Database** → üretim modunda oluşturun
5. Güvenlik kuralları (`firestore.rules`) + indeks talimatları için aşağıya bakın

## Push Bildirimler

1. `npx eas init` → EAS proje ID'sini `src/config/firebase.ts` içindeki `EXPO_PROJECT_ID`'ye yazın
2. `npx eas build:configure`
3. Günlük bildirimler Cloud Functions ile gönderilir (functions klasörü)

## Cloud Functions (Günlük Bildirim + Eşleşme)

```bash
cd functions
npm install
npm run build
npx firebase login
npx firebase use <proje-id>
npm run deploy
```

Dağıtılanlar:
- `dailyNumerologyPush` → her gün 08:00'de (Türkiye saati) kullanıcıya kişisel mesaj
- `onLikeCreated` → çift beğenide eşleşme oluşturur + bildirim gönderir
- `savePushToken` → cihaz push token kaydı
- `onUserCreated` → yeni kullanıcı loglama

## Firestore Güvenlik Kuralları (firestore.rules)

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read: if request.auth != null && uid != request.auth.uid
                   && resource.data.visible == true;
      allow create, update: if request.auth != null && request.auth.uid == uid;
    }
    match /likes/{id} {
      allow create, read: if request.auth != null
        && (request.resource.data.from == request.auth.uid
            || request.resource.data.to == request.auth.uid);
    }
    match /matches/{id} {
      allow read: if request.auth != null
        && request.auth.uid in resource.data.users;
    }
    match /chats/{matchId}/messages/{msg} {
      allow read, create: if request.auth != null;
    }
  }
}
```

Gerekli Firestore indeksleri: `matches` (users ASC, createdAt DESC) ve `chats/{matchId}/messages` (createdAt ASC).

## Premium Abonelik

`src/screens/PremiumScreen.tsx` içinde `purchase()` fonksiyonu hazır. Gerçek ödeme için:

- **Google Play / App Store** → uygulama içi abonelik + **RevenueCat** SDK
- RevenueCat'ten alınan entitlement → Firestore `users.premium` alanına yazılır

## Proje Yapısı

```
src/
├── config/firebase.ts      # Firebase anahtarları (boşken demo mod)
├── engine/                 # Numeroloji motoru (Pisagor, Keldani, uyum, günlük mesajlar)
├── services/
│   ├── firebase.ts         # Gerçek Firebase katmanı
│   └── mock.ts             # Demo mod katmanı
├── screens/                # Onboarding, Keşif, Eşleşmeler, Sohbet, Günlük, Profil, Premium
├── components/             # MatchModal vb.
└── theme.ts                # Tasarım sistemi (renkler, boşluk, tipografi)
functions/                  # Cloud Functions (push, eşleşme)
```

## Test

```bash
npx tsx engine.test.ts   # Numeroloji motoru testleri
npx tsc --noEmit         # Tip kontrolü
```

## Yol Haritası (Sıradaki Adımlar)

- [ ] Fotoğraf yükleme (Firebase Storage)
- [ ] Geo-konum ile yakındaki kişiler (Happn tarzı)
- [ ] RevenueCat premium entegrasyonu
- [ ] Konum tabanlı "yanından geçti" özelliği
- [ ] EAS build ile mağaza yayını