# NumeraMatch — Cloud Functions

## Spark Uyumlu Mimari (Ağustos 2026)

Bu proje Firebase **Spark planında** (₺0/ay) çalışır. Kısıtlar doğrulanmıştır (13.08.2026):

| Çalışır (event-driven) | Çalışmaz (Blaze ister) |
|---|---|
| `onLikeCreated` — Firestore `onDocumentCreated` trigger | `onCall` / `onRequest` — HTTP fonksiyonlar |
| Auth blocking functions (`beforeUserCreated`) | `onSchedule` — Cloud Scheduler + Pub/Sub |

## Kalan Fonksiyon

- **`onLikeCreated`** — `likes/{from}_{to}` oluşunca ters yönlü beğeniyi kontrol eder;
  varsa `matches/{pair}` + iki kullanıcının `matchedWith` güncellemesini tek
  transaction'da atomic oluşturur ve her iki kullanıcıya `users/{uid}.pushToken`
  üzerinden Expo Push API'ye (fetch, SDK yok) bildirim gönderir.
  Hatalar `logger.warn` ile loglanır, fırlatılmaz.

## Kaldırılanlar ve Nedenleri

- **`dailyNumerologyPush` (onSchedule)** — Günlük bildirim istemci tarafında
  `scheduleNotificationAsync` ile programlanır (Spark uyumlu, 0 maliyet) —
  MASTER_PLAN.md Faz 1'e bak.
- **`savePushToken` (onCall)** — Push token artık istemciden doğrudan Firestore'a
  yazılır: `users/{uid}.pushToken` (firestore.rules: `request.auth.uid == resource.data.uid`).
- **`onUserCreated` (beforeUserCreated)** — Teknik olarak Spark'ta çalışır, ancak hiçbir
  iş yapmıyordu (yalnızca log); profil Onboarding'de istemciden `users/{uid}` oluşturularak
  dolduruluyor. Gerekçe `src/index.ts`'te yorum olarak yazılı.

## Deploy

```bash
firebase deploy --only functions
```