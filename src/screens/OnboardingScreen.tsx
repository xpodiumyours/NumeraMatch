import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";
import { calculateNumerology, zodiacSign } from "../engine/numerology";
import { meaningOf } from "../engine/meanings";
import { mockBackend } from "../services/mock";
import { IS_FIREBASE_CONFIGURED } from "../config/firebase";
import { registerWithEmail, initFirebase } from "../services/firebase";

interface Props {
  onDone: () => void;
}

export default function OnboardingScreen({ onDone }: Props) {
  const [step, setStep] = useState<"age" | "denied" | "form" | "result">("age");
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const birth = {
    day: Number(day),
    month: Number(month),
    year: Number(year),
  };
  const valid =
    name.trim() && surname.trim() && day && month && year &&
    Number(day) >= 1 && Number(day) <= 31 &&
    Number(month) >= 1 && Number(month) <= 12 &&
    Number(year) >= 1900 && Number(year) <= 2026;

  const handleSubmit = async () => {
    if (!valid) {
      setError("Lütfen tüm alanları doğru doldurun.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const firebaseReady = initFirebase();
      if (firebaseReady && IS_FIREBASE_CONFIGURED && email && password) {
        const user = await registerWithEmail(email, password, `${name} ${surname}`);
        const { saveUserProfile } = await import("../services/firebase");
        const num = calculateNumerology(name, surname, birth);
        await saveUserProfile(user.uid, {
          name,
          surname,
          email,
          birth,
          numerology: {
            pisagor: num.pisagor,
            keldani: num.keldani,
            yasamYolu: num.yasamYolu,
            kader: num.kader,
            ruhDurtusu: num.ruhDurtusu,
            kisilik: num.kisilik,
          },
          zodiac: zodiacSign(birth),
          bio: "",
          photos: [],
          premium: false,
        });
      } else {
        await mockBackend.register(email || "demo@numeramatch.app", password || "123456", name, surname, birth);
      }
      await mockBackend.setAgeVerified();
      setStep("result");
    } catch (e: any) {
      setError(e?.message || "Bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  if (step === "age") {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.logo}>✦ NumeraMatch</Text>
          <Text style={styles.ageTitle}>18 yaşından büyük müsün?</Text>
          <Text style={styles.ageSub}>
            NumeraMatch yalnızca 18 yaş ve üzeri kullanıcılar içindir. Devam ederek yaşınızı doğrulamış olursunuz.
          </Text>
          <TouchableOpacity testID="onboarding-age-yes" style={styles.primaryBtn} onPress={() => setStep("form")}>
            <Text style={styles.primaryText}>Devam Et</Text>
          </TouchableOpacity>
          <TouchableOpacity testID="onboarding-age-no" style={styles.ageNoBtn} onPress={() => setStep("denied")}>
            <Text style={styles.ageNoText}>Hayır</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (step === "denied") {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.deniedStar}>✕</Text>
          <Text style={styles.deniedTitle}>Bu uygulama yalnızca 18+ içindir</Text>
          <Text style={styles.deniedText}>
            NumeraMatch'i kullanmak için 18 yaşından büyük olmanız gerekir. Lütfen uygulamadan çıkın.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (step === "result") {
    const num = calculateNumerology(name, surname, birth);
    const m = meaningOf(num.yasamYolu);
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.resultContent}>
          <Text style={styles.star}>✦</Text>
          <Text style={styles.title}>Kadim Sayın</Text>
          <Text style={styles.bigNumber}>{num.yasamYolu}</Text>
          <Text style={styles.subtitle}>Yaşam Yolu Numarası</Text>

          <View style={styles.grid}>
            <View style={styles.numCard}>
              <Text style={styles.numValue}>{num.pisagor}</Text>
              <Text style={styles.numLabel}>Pisagor</Text>
            </View>
            <View style={styles.numCard}>
              <Text style={styles.numValue}>{num.keldani}</Text>
              <Text style={styles.numLabel}>Keldani</Text>
            </View>
            <View style={styles.numCard}>
              <Text style={styles.numValue}>{num.kader}</Text>
              <Text style={styles.numLabel}>Kader</Text>
            </View>
            <View style={styles.numCard}>
              <Text style={styles.numValue}>{num.ruhDurtusu}</Text>
              <Text style={styles.numLabel}>Ruh Dürtüsü</Text>
            </View>
          </View>

          <View style={styles.meaningCard}>
            <Text style={styles.meaningTitle}>
              {zodiacSign(birth)} burcu · {m.element} elementi · {m.gokyuzu}
            </Text>
            <Text style={styles.meaningText}>{m.genel}</Text>
            <Text style={styles.meaningStrengths}>Güçlü: {m.guclu}</Text>
            <Text style={styles.meaningWeak}>Dengelenmesi gereken: {m.zayif}</Text>
          </View>

          <TouchableOpacity testID="onboarding-continue" style={styles.primaryBtn} onPress={onDone}>
            <Text style={styles.primaryText}>Yıldızlara Yolculuk Başlasın</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.logo}>✦ NumeraMatch</Text>
          <Text style={styles.subtitle2}>
            İsim, soyisim ve doğum tarihin — kadim sayıların sırlarını açığa çıkaralım
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>İsim</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Örn. Ayşe"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Soyisim</Text>
            <TextInput
              style={styles.input}
              value={surname}
              onChangeText={setSurname}
              placeholder="Örn. Yılmaz"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={styles.label}>Gün</Text>
              <TextInput
                style={styles.input}
                value={day}
                onChangeText={setDay}
                keyboardType="number-pad"
                placeholder="14"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={styles.label}>Ay</Text>
              <TextInput
                style={styles.input}
                value={month}
                onChangeText={setMonth}
                keyboardType="number-pad"
                placeholder="8"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={[styles.field, { flex: 2 }]}>
              <Text style={styles.label}>Yıl</Text>
              <TextInput
                style={styles.input}
                value={year}
                onChangeText={setYear}
                keyboardType="number-pad"
                placeholder="1990"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          {!IS_FIREBASE_CONFIGURED && (
            <Text style={styles.mockHint}>
              (Firebase bağlanana dek demo hesabıyla devam edilir — e-posta isteğe bağlı)
            </Text>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>E-posta</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="ornek@eposta.com"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Şifre</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="••••••"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.primaryBtn, !valid && styles.btnDisabled]}
            disabled={loading}
            onPress={handleSubmit}
          >
            <Text style={styles.primaryText}>{loading ? "Yıldızlar Hesaplanıyor..." : "Sayılarımı Hesapla"}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xl * 2 },
  logo: {
    fontSize: FONT.title,
    fontWeight: "700",
    color: COLORS.gold,
    textAlign: "center",
    letterSpacing: 2,
    marginBottom: SPACING.sm,
  },
  subtitle2: {
    color: COLORS.textMuted,
    textAlign: "center",
    fontSize: FONT.body,
    marginBottom: SPACING.lg,
    lineHeight: 22,
  },
  field: { marginBottom: SPACING.md },
  label: { color: COLORS.textMuted, fontSize: FONT.small, marginBottom: SPACING.xs },
  input: {
    backgroundColor: COLORS.bgCard,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    color: COLORS.text,
    padding: SPACING.md,
    fontSize: FONT.body,
  },
  row: { flexDirection: "row", gap: SPACING.sm },
  mockHint: { color: COLORS.accent, fontSize: FONT.tiny, marginBottom: SPACING.md, textAlign: "center" },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: "center",
    marginTop: SPACING.sm,
  },
  btnDisabled: { opacity: 0.4 },
  primaryText: { color: "#1A1030", fontWeight: "700", fontSize: FONT.body },
  error: { color: COLORS.danger, marginBottom: SPACING.sm, textAlign: "center" },
  ageTitle: {
    color: COLORS.text,
    fontSize: FONT.heading,
    fontWeight: "700",
    textAlign: "center",
    marginTop: SPACING.xl,
  },
  ageSub: {
    color: COLORS.textMuted,
    fontSize: FONT.body,
    textAlign: "center",
    lineHeight: 22,
    marginVertical: SPACING.md,
  },
  ageNoBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: "center",
    marginTop: SPACING.sm,
  },
  ageNoText: { color: COLORS.textMuted, fontWeight: "600" },
  deniedStar: { fontSize: 44, color: COLORS.danger, textAlign: "center", marginTop: SPACING.xl },
  deniedTitle: {
    color: COLORS.danger,
    fontSize: FONT.heading,
    fontWeight: "700",
    textAlign: "center",
    marginTop: SPACING.md,
  },
  deniedText: {
    color: COLORS.textMuted,
    fontSize: FONT.body,
    textAlign: "center",
    lineHeight: 22,
    marginTop: SPACING.md,
  },

  resultContent: { padding: SPACING.lg, alignItems: "center" },
  star: { fontSize: 40, color: COLORS.gold, marginBottom: SPACING.sm },
  title: { color: COLORS.text, fontSize: FONT.heading, fontWeight: "600" },
  bigNumber: { fontSize: 84, fontWeight: "800", color: COLORS.primary, marginVertical: SPACING.xs },
  subtitle: { color: COLORS.textMuted, fontSize: FONT.small, letterSpacing: 1 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
    justifyContent: "center",
    marginVertical: SPACING.lg,
  },
  numCard: {
    backgroundColor: COLORS.bgCard2,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    minWidth: 74,
    alignItems: "center",
  },
  numValue: { color: COLORS.gold, fontSize: 26, fontWeight: "700" },
  numLabel: { color: COLORS.textMuted, fontSize: FONT.tiny, marginTop: 2 },
  meaningCard: {
    backgroundColor: COLORS.bgCard,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    width: "100%",
  },
  meaningTitle: { color: COLORS.accent, fontWeight: "600", fontSize: FONT.small, marginBottom: SPACING.sm },
  meaningText: { color: COLORS.text, fontSize: FONT.body, lineHeight: 22 },
  meaningStrengths: { color: COLORS.success, fontSize: FONT.small, marginTop: SPACING.sm },
  meaningWeak: { color: COLORS.danger, fontSize: FONT.small, marginTop: 2 },
});