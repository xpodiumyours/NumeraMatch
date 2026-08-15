import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Notifications from "expo-notifications";
import { COLORS, SURFACES, SPACING, RADIUS, FONT } from "../theme";
import { mockBackend, UserProfile } from "../services/mock";
import { dailyMessage } from "../engine/meanings";
import { personalYear, personalMonth, personalDay } from "../engine/numerology";
import { scheduleDailyForProfile } from "../services/notifications";

const NOTIF_ASKED_KEY = "nm_notif_asked";

export default function DailyScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [msg, setMsg] = useState("");
  const [py, setPy] = useState(0);
  const [pm, setPm] = useState(0);
  const [pd, setPd] = useState(0);
  const [showNotifBanner, setShowNotifBanner] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await mockBackend.getProfile();
      if (!p) return;
      setProfile(p);
      setMsg(dailyMessage(p.numerology.yasamYolu, p.zodiac));

      const now = new Date();
      setPy(personalYear(p.birth, now));
      setPm(personalMonth(p.birth, now));
      setPd(personalDay(p.birth, now));

      const { status } = await Notifications.getPermissionsAsync();
      if (status === "undetermined") {
        setShowNotifBanner(true);
      }
    })();
  }, []);

  const handleNotifChoice = async (yes: boolean) => {
    setShowNotifBanner(false);
    if (yes) {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status === "granted" && profile) {
        await scheduleDailyForProfile(profile);
      }
    }
  };

  if (!profile || !msg) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  const today = new Date();
  const dateStr = today.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Bugün</Text>
        <Text style={styles.date}>{dateStr}</Text>

        <View style={styles.dayNumberCard}>
          <Text style={styles.dayNumber}>{pd}</Text>
          <Text style={styles.dayLabel}>Kişisel Gün</Text>
        </View>

        <View style={styles.contextLine}>
          <Text style={styles.contextText}>
            Yıl {py} · Ay {pm} · Gün {pd}
          </Text>
        </View>

        <View style={styles.msgCard}>
          <Text style={styles.msgText}>{msg}</Text>
        </View>
      </View>

      {showNotifBanner && (
        <View style={styles.notifBanner}>
          <Text style={styles.notifText}>
            Her sabah kişisel mesajını almak ister misin?
          </Text>
          <View style={styles.notifActions}>
            <TouchableOpacity
              style={styles.notifBtnYes}
              onPress={() => handleNotifChoice(true)}
            >
              <Text style={styles.notifBtnYesText}>Evet</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.notifBtnNo}
              onPress={() => handleNotifChoice(false)}
            >
              <Text style={styles.notifBtnNoText}>Hayır</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
    alignItems: "center",
  },
  title: {
    color: COLORS.gold,
    fontSize: FONT.title,
    fontWeight: "800",
  },
  date: {
    color: COLORS.textMuted,
    fontSize: FONT.small,
    marginTop: SPACING.xs,
    letterSpacing: 0.5,
    textTransform: "capitalize",
  },
  dayNumberCard: {
    marginTop: SPACING.xl,
    alignItems: "center",
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.gold,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    width: "100%",
  },
  dayNumber: {
    color: COLORS.primary,
    fontSize: 64,
    fontWeight: "800",
  },
  dayLabel: {
    color: COLORS.textMuted,
    fontSize: FONT.tiny,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginTop: SPACING.xs,
  },
  contextLine: {
    marginTop: SPACING.md,
  },
  contextText: {
    color: COLORS.textMuted,
    fontSize: FONT.tiny,
    letterSpacing: 0.5,
  },
  msgCard: {
    width: "100%",
    backgroundColor: COLORS.bgCard2,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  msgText: {
    color: COLORS.text,
    fontSize: FONT.body,
    lineHeight: 26,
    textAlign: "center",
    fontStyle: "italic",
  },
  notifBanner: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: SURFACES.elevated,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  notifText: {
    color: COLORS.text,
    fontSize: FONT.body,
    textAlign: "center",
    marginBottom: SPACING.md,
  },
  notifActions: {
    flexDirection: "row",
    gap: SPACING.md,
  },
  notifBtnYes: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: "center",
  },
  notifBtnYesText: {
    color: "#1A1030",
    fontWeight: "700",
    fontSize: FONT.body,
  },
  notifBtnNo: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  notifBtnNoText: {
    color: COLORS.textMuted,
    fontWeight: "600",
    fontSize: FONT.body,
  },
});
