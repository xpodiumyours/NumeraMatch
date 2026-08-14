import * as admin from "firebase-admin";
import { firestore, logger } from "firebase-functions/v2";

admin.initializeApp();
const db = admin.firestore();

/**
 * Spark uyumlu mimari (Ağustos 2026 — doğrulanmış kısıtlar):
 * - onCall / onRequest (HTTP)   → Spark'ta ÇALIŞMAZ
 * - onSchedule (Cloud Scheduler+PubSub) → Spark'ta ÇALIŞMAZ
 * - Firestore trigger (onDocumentCreated) → Spark'ta ÇALIŞIR
 * - Auth blocking function (beforeUserCreated) → event-driven, Spark'ta ÇALIŞIR
 *
 * Neden `beforeUserCreated` YOK?
 * Auth blocking function'lar event-driven'dır ve Spark'ta çalışır; ancak mevcut
 * implementasyon hiçbir iş yapmıyordu (yalnızca log atıp {} dönüyordu). Kullanıcı
 * profili zaten Onboarding'de istemciden `users/{uid}` dokümanı oluşturularak
 * dolduruluyor (firestore.rules: `request.auth.uid == uid`). Kaldırıldı: gereksiz
 * deploy yüzeyi + her kayıtta Spark invokasyon kotası tüketiyordu, sıfır katma değer.
 *
 * Günlük bildirim (eski `dailyNumerologyPush`) de kaldırıldı: onSchedule Spark'ta
 * deploy edilemez. Günlük mesaj istemci tarafında `scheduleNotificationAsync` ile
 * programlanır (Spark uyumlu, 0 maliyet) — MASTER_PLAN.md Faz 1'e bak.
 */

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
const EXPO_TOKEN_RE = /^Ex(p|ponent)PushToken\[[a-zA-Z0-9\-_=]+\]$/;

/** Expo Push API'ye tek bildirim gönderir; asla fırlatmaz, sadece logger.warn. */
async function sendExpoPush(token: string, title: string, body: string): Promise<void> {
  try {
    const res = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: token,
        sound: "default",
        title,
        body,
        data: { screen: "matches" },
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      logger.warn(`Expo Push API hatası (${res.status}): ${text}`);
    }
  } catch (error) {
    logger.warn("Push gönderilemedi", error);
  }
}

/**
 * Çift yönlü beğenide eşleşme oluşturur (Firestore trigger — Spark uyumlu).
 * - `likes/{from}_{to}` oluşunca ters yönde `likes/{to}_{from}` var mı kontrol eder
 * - Varsa `matches/{pair}` + her iki kullanıcının `matchedWith` güncellemesini
 *   tek transaction'da atomic oluşturur (çift oluşumu yarış koşuluna karşı güvenli)
 * - Eşleşen her iki kullanıcıya `users/{uid}.pushToken` üzerinden Expo push atar
 * - Tüm hatalar logger.warn ile loglanır, fırlatılmaz: bir beğeninin başarısızlığı
 *   diğerini etkilemez. Okuma sayısı Spark kotası için minimumda tutulur
 *   (ters like + match kontrolü; push token'ları yalnızca eşleşme olunca getAll ile).
 */
export const onLikeCreated = firestore.onDocumentCreated("likes/{likeId}", async (event) => {
  const like = event.data?.data();
  const { from, to } = (like ?? {}) as { from?: string; to?: string };
  if (!from || !to || from === to) return;

  const reverseRef = db.collection("likes").doc(`${to}_${from}`);
  const matchId = [from, to].sort().join("_");
  const matchRef = db.collection("matches").doc(matchId);

  let matched = false;
  try {
    await db.runTransaction(async (tx) => {
      const reverse = await tx.get(reverseRef);
      if (!reverse.exists) return;
      const existing = await tx.get(matchRef);
      if (existing.exists) return;
      matched = true;
      tx.set(matchRef, {
        users: [from, to],
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        lastMessage: "",
        lastMessageAt: null,
      });
      tx.update(db.collection("users").doc(from), {
        matchedWith: admin.firestore.FieldValue.arrayUnion(to),
      });
      tx.update(db.collection("users").doc(to), {
        matchedWith: admin.firestore.FieldValue.arrayUnion(from),
      });
    });
  } catch (error) {
    logger.warn("Eşleşme oluşturulamadı", error);
    return;
  }

  if (!matched) return;

  const pushTokens: string[] = [];
  try {
    const [fromSnap, toSnap] = await db.getAll(
      db.collection("users").doc(from),
      db.collection("users").doc(to)
    );
    for (const snap of [fromSnap, toSnap]) {
      const token = snap.data()?.pushToken;
      if (typeof token === "string" && EXPO_TOKEN_RE.test(token)) pushTokens.push(token);
    }
  } catch (error) {
    logger.warn("Kullanıcı push token'ları okunamadı", error);
  }

  for (const token of pushTokens) {
    await sendExpoPush(token, "Yeni eşleşme! ✦", "Sayılarınız buluştu — sohbete başlayın");
  }

  logger.info(`Eşleşme oluştu: ${matchId}`);
});