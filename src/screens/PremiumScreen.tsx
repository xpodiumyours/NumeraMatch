import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";
import { mockBackend } from "../services/mock";
import { IS_FIREBASE_CONFIGURED } from "../config/firebase";

interface Props {
  onBack: () => void;
}

const PREMIUM_FEATURES = [
  { icon: "∞", title: "Sınırsız Beğeni", desc: "Günlük beğeni limiti olmadan keşfet." },
  { icon: "👁", title: "Kim Baktı", desc: "Profilinize kimlerin baktığını görün." },
  { icon: "✦", title: "Uyum Analizi", desc: "Adaylarla detaylı sayı uyum raporu." },
  { icon: "💬", title: "Öncelikli Sohbet", desc: "Mesajlarınız öne çıksın." },
];

export default function PremiumScreen({ onBack }: Props) {
  const [purchasing, setPurchasing] = useState(false);

  const purchase = async () => {
    setPurchasing(true);
    // RevenueCat / Play Console abonelik entegrasyonu buraya gelecek
    await mockBackend.updatePremium(true);
    setPurchasing(false);
    alert("✦ Premium aktif! (Demo modunda anında aktif edildi)");
    onBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Text style={styles.backText}>‹ Geri</Text>
      </TouchableOpacity>

      <Text style={styles.crown}>✦</Text>
      <Text style={styles.title}>NumeraMatch Premium</Text>
      <Text style={styles.subtitle}>
        Kadim sayıların gücünü sınırsız kullanın
      </Text>

      <View style={styles.features}>
        {PREMIUM_FEATURES.map((f) => (
          <View key={f.title} style={styles.feature}>
            <Text style={styles.featureIcon}>{f.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>{f.title}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.priceBox}>
        <Text style={styles.price}>₺99,99</Text>
        <Text style={styles.pricePeriod}>/ ay</Text>
      </View>

      <TouchableOpacity style={styles.purchaseBtn} disabled={purchasing} onPress={purchase}>
        {purchasing ? (
          <ActivityIndicator color="#1A1030" />
        ) : (
          <Text style={styles.purchaseText}>Premium'a Geç</Text>
        )}
      </TouchableOpacity>
      <Text style={styles.tiny}>İptal edilebilir · 7 gün ücretsiz deneme</Text>
      {!IS_FIREBASE_CONFIGURED && (
        <Text style={styles.mockHint}>Demo mod: satın alım simüle edilir</Text>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: SPACING.lg },
  backBtn: { marginBottom: SPACING.md },
  backText: { color: COLORS.primary, fontSize: FONT.body, fontWeight: "600" },
  crown: { fontSize: 56, textAlign: "center", color: COLORS.gold, marginTop: SPACING.md },
  title: { color: COLORS.text, fontSize: FONT.title, fontWeight: "800", textAlign: "center", marginTop: SPACING.sm },
  subtitle: { color: COLORS.textMuted, textAlign: "center", marginTop: SPACING.xs, fontSize: FONT.body },
  features: { marginTop: SPACING.xl },
  feature: {
    flexDirection: "row",
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    alignItems: "center",
  },
  featureIcon: { fontSize: 22, marginRight: SPACING.md, color: COLORS.gold },
  featureTitle: { color: COLORS.text, fontWeight: "700", fontSize: FONT.body },
  featureDesc: { color: COLORS.textMuted, fontSize: FONT.small, marginTop: 2 },
  priceBox: { flexDirection: "row", alignItems: "baseline", justifyContent: "center", marginTop: SPACING.lg },
  price: { color: COLORS.gold, fontSize: 40, fontWeight: "800" },
  pricePeriod: { color: COLORS.textMuted, fontSize: FONT.body, marginLeft: 4 },
  purchaseBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: "center",
    marginTop: SPACING.md,
  },
  purchaseText: { color: "#1A1030", fontWeight: "800", fontSize: FONT.body },
  tiny: { color: COLORS.textMuted, fontSize: FONT.tiny, textAlign: "center", marginTop: SPACING.sm },
  mockHint: { color: COLORS.accent, fontSize: FONT.tiny, textAlign: "center", marginTop: SPACING.xs },
});