import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";
import { calculateNumerology, zodiacSign, ZODIAC_ELEMENTS } from "../engine/numerology";
import { meaningOf } from "../engine/meanings";
import { mockBackend } from "../services/mock";

interface Props {
  onDone: () => void;
}

export default function ProfileRevealScreen({ onDone }: Props) {
  const [profile, setProfile] = useState<any>(null);
  const [expanded, setExpanded] = useState(false);

  const lifePathOpacity = useRef(new Animated.Value(0)).current;
  const nameOpacity = useRef(new Animated.Value(0)).current;
  const numbersOpacity = useRef(new Animated.Value(0)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    mockBackend.getProfile().then((p) => {
      setProfile(p);
      Animated.sequence([
        Animated.timing(lifePathOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(nameOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(numbersOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(ctaOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, []);

  if (!profile) {
    return (
      <SafeAreaView style={s.container}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </SafeAreaView>
    );
  }

  const num = profile.numerology;
  const zodiac = zodiacSign(profile.birth);
  const element = ZODIAC_ELEMENTS[zodiac] || "fire";
  const meaning = meaningOf(num.yasamYolu);

  const elementTR: Record<string, string> = {
    fire: "Ateş", earth: "Toprak", air: "Hava", water: "Su",
  };

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={[s.brand, { opacity: lifePathOpacity }]}>
          <Text style={s.brandText}>✦ NumeraMatch</Text>
        </Animated.View>

        <Animated.View style={[s.hero, { opacity: lifePathOpacity }]}>
          <Text style={s.lifePathNumber}>{num.yasamYolu}</Text>
          <Text style={s.lifePathLabel}>Yaşam Yolu</Text>
        </Animated.View>

        <Animated.View style={[s.nameSection, { opacity: nameOpacity }]}>
          <Text style={s.userName}>{profile.name} {profile.surname}</Text>
          <Text style={s.zodiacLine}>{zodiac} · {elementTR[element] || element}</Text>
        </Animated.View>

        <Animated.View style={[s.numbersSection, { opacity: numbersOpacity }]}>
          <TouchableOpacity
            style={s.expandToggle}
            onPress={() => setExpanded(!expanded)}
            activeOpacity={0.7}
          >
            <Text style={s.expandText}>
              {expanded ? "Detayları Gizle" : "Detayları Göster"}
            </Text>
            <Text style={s.expandChevron}>{expanded ? "▲" : "▼"}</Text>
          </TouchableOpacity>

          {expanded && (
            <View style={s.detailGrid}>
              <View style={s.detailRow}>
                <View style={s.detailItem}>
                  <Text style={s.detailNumber}>{num.pisagor}</Text>
                  <Text style={s.detailLabel}>İfade</Text>
                </View>
                <View style={s.detailItem}>
                  <Text style={s.detailNumber}>{num.ruhDurtusu}</Text>
                  <Text style={s.detailLabel}>Ruh Dürtüsü</Text>
                </View>
              </View>
              <View style={s.detailRow}>
                <View style={s.detailItem}>
                  <Text style={s.detailNumber}>{num.kisilik}</Text>
                  <Text style={s.detailLabel}>Kişilik</Text>
                </View>
                <View style={s.detailItem}>
                  <Text style={s.detailNumber}>{num.keldani}</Text>
                  <Text style={s.detailLabel}>Kökök</Text>
                </View>
              </View>
              <View style={s.elementRow}>
                <Text style={s.elementText}>☀ {zodiac}</Text>
                <Text style={s.elementText}>✧ {elementTR[element]}</Text>
              </View>
            </View>
          )}
        </Animated.View>

        <View style={s.meaningCard}>
          <Text style={s.meaningText}>{meaning.genel}</Text>
        </View>

        <Animated.View style={{ opacity: ctaOpacity }}>
          <TouchableOpacity style={s.cta} onPress={onDone} activeOpacity={0.8}>
            <Text style={s.ctaText}>Keşfe Başla</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, alignItems: "center", padding: SPACING.lg, paddingTop: SPACING.xl },
  brand: { marginBottom: SPACING.xl },
  brandText: { fontSize: FONT.small, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase" },
  hero: { alignItems: "center", marginBottom: SPACING.lg },
  lifePathNumber: { fontSize: 84, fontWeight: "700", color: COLORS.primary, lineHeight: 90 },
  lifePathLabel: { fontSize: FONT.small, color: COLORS.textMuted, marginTop: SPACING.xs, letterSpacing: 1 },
  nameSection: { alignItems: "center", marginBottom: SPACING.lg },
  userName: { fontSize: FONT.heading, fontWeight: "600", color: COLORS.text },
  zodiacLine: { fontSize: FONT.body, color: COLORS.textMuted, marginTop: SPACING.xs },
  numbersSection: { width: "100%", marginBottom: SPACING.lg },
  expandToggle: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    paddingVertical: SPACING.sm, gap: SPACING.sm,
  },
  expandText: { fontSize: FONT.small, color: COLORS.accent },
  expandChevron: { fontSize: FONT.tiny, color: COLORS.accent },
  detailGrid: { gap: SPACING.md, marginTop: SPACING.md },
  detailRow: { flexDirection: "row", gap: SPACING.md },
  detailItem: {
    flex: 1, backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md,
    padding: SPACING.md, alignItems: "center",
  },
  detailNumber: { fontSize: FONT.heading, fontWeight: "700", color: COLORS.text },
  detailLabel: { fontSize: FONT.tiny, color: COLORS.textMuted, marginTop: SPACING.xs },
  elementRow: {
    flexDirection: "row", justifyContent: "center", gap: SPACING.lg,
    marginTop: SPACING.sm,
  },
  elementText: { fontSize: FONT.small, color: COLORS.textMuted },
  meaningCard: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md,
    padding: SPACING.lg, width: "100%", marginBottom: SPACING.lg,
  },
  meaningText: { fontSize: FONT.body, color: COLORS.textMuted, lineHeight: 22, textAlign: "center" },
  cta: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingVertical: SPACING.md, paddingHorizontal: SPACING.xl, width: "100%", alignItems: "center",
  },
  ctaText: { fontSize: FONT.body, fontWeight: "600", color: COLORS.bg },
});
