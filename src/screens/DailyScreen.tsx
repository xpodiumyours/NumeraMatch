import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";
import { mockBackend, UserProfile } from "../services/mock";
import { meaningOf, dailyMessage } from "../engine/meanings";
import {
  requestPermissionIfNeeded,
  scheduleDailyForProfile,
} from "../services/notifications";

interface Props {
  onOpenPremium: () => void;
}

export default function DailyScreen({ onOpenPremium }: Props) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [msg, setMsg] = useState("");
  const [notifOn, setNotifOn] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const p = await mockBackend.getProfile();
      setProfile(p);
      if (p) setMsg(dailyMessage(p.numerology.yasamYolu, p.zodiac));
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        setNotifOn(await requestPermissionIfNeeded());
      } catch {
        setNotifOn(false);
      }
    })();
  }, []);

  const onEnableNotifications = async () => {
    try {
      const granted = await requestPermissionIfNeeded();
      setNotifOn(granted);
      if (granted) {
        const p = await mockBackend.getProfile();
        if (p) await scheduleDailyForProfile(p);
      }
    } catch {
      setNotifOn(false);
    }
  };

  if (!profile || !msg) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  const m = meaningOf(profile.numerology.yasamYolu);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.day}>Bugün · {new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}</Text>
        <Text style={styles.title}>Günün Mesajı</Text>

        <View style={styles.sunCard}>
          <View style={styles.sunRow}>
            <View style={styles.sunNum}>
              <Text style={styles.sunNumText}>{profile.numerology.yasamYolu}</Text>
              <Text style={styles.sunNumLabel}>Yaşam Yolu</Text>
            </View>
            <View style={styles.sunMeta}>
              <Text style={styles.sunZodiac}>{profile.zodiac}</Text>
              <Text style={styles.sunElement}>{m.element} · {m.gokyuzu}</Text>
            </View>
          </View>
        </View>

        <View style={styles.msgCard}>
          <Text style={styles.msgText}>{msg}</Text>
        </View>

        {notifOn === null ? null : notifOn ? (
          <Text style={styles.tip}>Bildirim açık: her sabah 08:00</Text>
        ) : (
          <>
            <Text style={styles.tip}>
              Bildirim kapalı: sabah mesajınızı kaçırmayın. Yıldızlar sizinle konuşuyor ✦
            </Text>
            <TouchableOpacity style={styles.notifBtn} onPress={onEnableNotifications}>
              <Text style={styles.notifText}>Bildirimleri Aç</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity style={styles.premiumBtn} onPress={onOpenPremium}>
          <Text style={styles.premiumText}>✦ Detaylı Uyum Analizini Aç</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { flex: 1, padding: SPACING.lg, alignItems: "center" },
  day: { color: COLORS.textMuted, fontSize: FONT.small, letterSpacing: 1, textTransform: "uppercase" },
  title: { color: COLORS.gold, fontSize: FONT.title, fontWeight: "800", marginTop: 4 },
  sunCard: {
    width: "100%",
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.gold,
    padding: SPACING.lg,
    marginTop: SPACING.lg,
    alignItems: "center",
  },
  sunRow: { flexDirection: "row", alignItems: "center", gap: SPACING.lg },
  sunNum: { alignItems: "center" },
  sunNumText: { color: COLORS.primary, fontSize: 56, fontWeight: "800" },
  sunNumLabel: { color: COLORS.textMuted, fontSize: FONT.tiny, letterSpacing: 1 },
  sunMeta: { alignItems: "center" },
  sunZodiac: { color: COLORS.text, fontSize: 22, fontWeight: "700" },
  sunElement: { color: COLORS.accent, fontSize: FONT.small, marginTop: 4 },
  msgCard: {
    width: "100%",
    backgroundColor: COLORS.bgCard2,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  msgText: { color: COLORS.text, fontSize: FONT.body, lineHeight: 26, textAlign: "center", fontStyle: "italic" },
  tip: { color: COLORS.textMuted, fontSize: FONT.small, textAlign: "center", marginTop: SPACING.lg, lineHeight: 20 },
  notifBtn: {
    backgroundColor: COLORS.bgCard,
    borderColor: COLORS.primary,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    paddingHorizontal: SPACING.xl,
    marginTop: SPACING.md,
  },
  notifText: { color: COLORS.primary, fontWeight: "700" },
  premiumBtn: {
    backgroundColor: COLORS.bgCard,
    borderColor: COLORS.gold,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    paddingHorizontal: SPACING.xl,
    marginTop: SPACING.lg,
  },
  premiumText: { color: COLORS.gold, fontWeight: "700" },
});