import * as Notifications from "expo-notifications";
import { dailyMessage } from "../../engine/meanings";
import type { UserProfile } from "../mock";
import {
  DAILY_CHANNEL_ID,
  DAILY_TITLE,
  DEMO_PUSH_TOKEN,
  configureNotificationHandler,
  getPushToken,
  requestPermissionIfNeeded,
  scheduleDailyForProfile,
} from "../notifications";

jest.mock("expo-notifications", () => ({
  __esModule: true,
  scheduleNotificationAsync: jest.fn(async () => "scheduled-id"),
  cancelScheduledNotificationAsync: jest.fn(async () => {}),
  getAllScheduledNotificationsAsync: jest.fn(async () => []),
  getPermissionsAsync: jest.fn(async () => ({ granted: true, status: "granted" })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true, status: "granted" })),
  setNotificationChannelAsync: jest.fn(async () => null),
  setNotificationHandler: jest.fn(),
  getExpoPushTokenAsync: jest.fn(async () => ({ data: "ExponentPushToken[test]" })),
  addPushTokenListener: jest.fn(() => ({ remove: jest.fn() })),
  SchedulableTriggerInputTypes: { DATE: "date" },
  AndroidImportance: { HIGH: 4 },
}));

const mocked = jest.mocked(Notifications);

const profile = {
  numerology: { yasamYolu: 7 },
  zodiac: "Koç",
} as unknown as UserProfile;

const ISTANBUL_UTC_OFFSET_MS = 3 * 60 * 60 * 1000;

function lastScheduledRequest(): any {
  return mocked.scheduleNotificationAsync.mock.calls[0][0];
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("scheduleDailyForProfile", () => {
  test("yarınki mesajı dailyMessage ile aynı string ile programlar", async () => {
    const expected = dailyMessage(7, "Koç");

    await scheduleDailyForProfile(profile);

    const request = lastScheduledRequest();
    expect(request.content.title).toBe(DAILY_TITLE);
    expect(request.content.body).toBe(expected);
    expect(request.content.sound).toBe("default");
    expect(request.content.data).toEqual({ screen: "Daily" });
    expect(mocked.cancelScheduledNotificationAsync).not.toHaveBeenCalled();
  });

  test("kanalı token/izin'den önce oluşturur (daily kanalı)", async () => {
    await scheduleDailyForProfile(profile);

    expect(mocked.setNotificationChannelAsync).toHaveBeenCalledWith(
      DAILY_CHANNEL_ID,
      expect.objectContaining({
        name: "Günlük Mesaj",
        importance: Notifications.AndroidImportance.HIGH,
        sound: "default",
      })
    );
  });

  test("mevcut daily bildirimi varsa iptal eder, başka bildirimlere dokunmaz", async () => {
    mocked.getAllScheduledNotificationsAsync.mockResolvedValueOnce([
      { identifier: "old-daily", content: { data: { screen: "Daily" } } },
      { identifier: "other", content: { data: { screen: "Chat" } } },
    ] as any);

    await scheduleDailyForProfile(profile);

    expect(mocked.cancelScheduledNotificationAsync).toHaveBeenCalledWith("old-daily");
    expect(mocked.cancelScheduledNotificationAsync).not.toHaveBeenCalledWith("other");
  });

  test("trigger tarihi yarın 08:00 Türkiye saati (UTC+3, DST yok)", async () => {
    await scheduleDailyForProfile(profile);

    const triggerDate = new Date(lastScheduledRequest().trigger.date);
    expect(lastScheduledRequest().trigger.type).toBe(
      Notifications.SchedulableTriggerInputTypes.DATE
    );

    const istanbulWall = new Date(triggerDate.getTime() + ISTANBUL_UTC_OFFSET_MS);
    expect(istanbulWall.getUTCHours()).toBe(8);
    expect(istanbulWall.getUTCMinutes()).toBe(0);

    const istanbulNow = new Date(Date.now() + ISTANBUL_UTC_OFFSET_MS);
    const tomorrow = new Date(
      Date.UTC(
        istanbulNow.getUTCFullYear(),
        istanbulNow.getUTCMonth(),
        istanbulNow.getUTCDate() + 1
      )
    );
    expect(istanbulWall.getUTCFullYear()).toBe(tomorrow.getUTCFullYear());
    expect(istanbulWall.getUTCMonth()).toBe(tomorrow.getUTCMonth());
    expect(istanbulWall.getUTCDate()).toBe(tomorrow.getUTCDate());
  });
});

describe("getPushToken", () => {
  test("projectId boşken hata fırlatmaz, demo token döner", async () => {
    await expect(getPushToken()).resolves.toMatchObject({
      token: DEMO_PUSH_TOKEN,
      subscription: null,
    });
    expect(mocked.getExpoPushTokenAsync).not.toHaveBeenCalled();
  });
});

describe("requestPermissionIfNeeded", () => {
  test("izin zaten verilmişse tekrar istemez", async () => {
    await expect(requestPermissionIfNeeded()).resolves.toBe(true);
    expect(mocked.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  test("izin yoksa ister ve sonucu döndürür", async () => {
    mocked.getPermissionsAsync.mockResolvedValueOnce({
      granted: false,
      status: "denied",
    } as any);

    await expect(requestPermissionIfNeeded()).resolves.toBe(true);
    expect(mocked.requestPermissionsAsync).toHaveBeenCalled();
  });
});

describe("configureNotificationHandler", () => {
  test("SDK 57 davranış alanlarını kullanır (shouldShowAlert yok)", async () => {
    configureNotificationHandler();

    const handler = mocked.setNotificationHandler.mock
      .calls[0][0] as Notifications.NotificationHandler;
    const behavior = await handler.handleNotification({} as Notifications.Notification);

    expect(behavior).toEqual({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    });
    expect((behavior as any).shouldShowAlert).toBeUndefined();
  });
});