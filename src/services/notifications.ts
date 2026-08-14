import * as Notifications from "expo-notifications";
import { EXPO_PROJECT_ID } from "../config/firebase";
import { dailyMessage } from "../engine/meanings";
import type { UserProfile } from "./mock";

export const DAILY_CHANNEL_ID = "daily";
export const DAILY_TITLE = "Günün Mesajı ✦";
export const DEMO_PUSH_TOKEN = "ExponentPushToken[demo-numeramatch]";

// Europe/Istanbul: UTC+3, DST yok
const ISTANBUL_UTC_OFFSET_MS = 3 * 60 * 60 * 1000;

/** İstanbul duvar saatiyle "yarın 08:00" için gerçek epoch döndürür. */
function tomorrowAtEightIstanbul(): Date {
  const istanbulNow = new Date(Date.now() + ISTANBUL_UTC_OFFSET_MS);
  const tomorrow = new Date(
    Date.UTC(
      istanbulNow.getUTCFullYear(),
      istanbulNow.getUTCMonth(),
      istanbulNow.getUTCDate() + 1,
      8,
      0,
      0
    )
  );
  return new Date(tomorrow.getTime() - ISTANBUL_UTC_OFFSET_MS);
}

export interface PushTokenResult {
  token: string;
  /** Token yenilenince yeni token'ı dinleyen abonelik; kullanılmıyorsa remove() çağırın. */
  subscription: ReturnType<typeof Notifications.addPushTokenListener> | null;
}

/**
 * Expo push token'ı alır. projectId boşsa (demo mod) hata fırlatmadan örnek token döner.
 * Not: Android 13+'te kanal (ensureAndroidChannel) token'dan ÖNCE oluşturulmalıdır.
 */
export async function getPushToken(): Promise<PushTokenResult> {
  if (!EXPO_PROJECT_ID) {
    return { token: DEMO_PUSH_TOKEN, subscription: null };
  }
  const token = await Notifications.getExpoPushTokenAsync({ projectId: EXPO_PROJECT_ID });
  const subscription = Notifications.addPushTokenListener((t) => {
    console.log("[notifications] push token yenilendi:", t.data);
  });
  return { token: token.data, subscription };
}

/** Android 8+ için günlük mesaj kanalı. Token/izin'den ÖNCE çağrılmalı. */
export async function ensureAndroidChannel(): Promise<void> {
  await Notifications.setNotificationChannelAsync(DAILY_CHANNEL_ID, {
    name: "Günlük Mesaj",
    importance: Notifications.AndroidImportance.HIGH,
    sound: "default",
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#D4AF37",
  });
}

/** İzin yoksa ister; sonucu boolean döndürür. */
export async function requestPermissionIfNeeded(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current?.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return Boolean(requested?.granted);
}

/** Önceki "Daily" bildirimlerini iptal eder, sonra yarın 08:00 (İstanbul) için tek seferlik bildirim programlar. */
export async function scheduleTomorrowMorning(message: string): Promise<string> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const req of scheduled ?? []) {
    const data = req.content.data as { screen?: string } | undefined;
    if (data?.screen === "Daily") {
      await Notifications.cancelScheduledNotificationAsync(req.identifier);
    }
  }
  return Notifications.scheduleNotificationAsync({
    content: {
      title: DAILY_TITLE,
      body: message,
      sound: "default",
      data: { screen: "Daily" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: tomorrowAtEightIstanbul(),
    },
  });
}

/** Profilin numerolojisinden yarınki mesajı üretir ve yerel bildirim olarak programlar. */
export async function scheduleDailyForProfile(profile: UserProfile): Promise<string> {
  await ensureAndroidChannel();
  const hasPermission = await requestPermissionIfNeeded();
  if (!hasPermission) {
    console.warn("[notifications] Bildirim izni yok, günlük mesaj programlanamadı");
    return "";
  }
  const message = dailyMessage(profile.numerology.yasamYolu, profile.zodiac);
  return scheduleTomorrowMorning(message);
}

/** SDK 57: shouldShowAlert deprecated — banner/list/sound/badge alanları kullanılır. */
export function configureNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}
