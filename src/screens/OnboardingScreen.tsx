import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";
import { calculateNumerology, zodiacSign, ZODIAC_ELEMENTS, BirthInput } from "../engine/numerology";
import { meaningOf } from "../engine/meanings";
import { mockBackend } from "../services/mock";

interface Props {
  onDone: () => void;
}

type Step =
  | "welcome"
  | "birthDate"
  | "name"
  | "gender"
  | "interest"
  | "relationship"
  | "numerologyName"
  | "profileReveal";

const STEPS: Step[] = [
  "welcome",
  "birthDate",
  "name",
  "gender",
  "interest",
  "relationship",
  "numerologyName",
  "profileReveal",
];

const GENDER_OPTIONS = [
  { label: "Kadın", value: "kadın" as const },
  { label: "Erkek", value: "erkek" as const },
  { label: "Diğer", value: "diger" as const },
  { label: "Belirtmek istemiyorum", value: "belirtmek_istemiyorum" as const },
];

const INTEREST_OPTIONS = [
  { label: "Kadınlar", value: "kadın" as const },
  { label: "Erkekler", value: "erkek" as const },
  { label: "Fark etmez", value: "fark_etmez" as const },
];

const RELATIONSHIP_OPTIONS = [
  { label: "Flört", value: "flört" },
  { label: "Kısa vadeli ilişki", value: "kisa_vadeli" },
  { label: "Uzun vadeli ilişki", value: "uzun_vadeli" },
  { label: "Yeni insanlarla tanışma", value: "yeni_tanisma" },
  { label: "Henüz emin değilim", value: "emin_degilim" },
];

const ELEMENT_TR: Record<string, string> = {
  fire: "Ateş",
  earth: "Toprak",
  air: "Hava",
  water: "Su",
};

const CURRENT_YEAR = new Date().getFullYear();

function isValidDate(d: string, m: string, y: string): boolean {
  const day = Number(d);
  const month = Number(m);
  const year = Number(y);
  if (year < 1900 || year > CURRENT_YEAR) return false;
  if (month < 1 || month > 12) return false;
  const maxDay = new Date(year, month, 0).getDate();
  if (day < 1 || day > maxDay) return false;
  const now = new Date();
  let age = now.getFullYear() - year;
  if (now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day)) {
    age--;
  }
  return age >= 18;
}

function getAge(d: string, m: string, y: string): number {
  const now = new Date();
  let age = now.getFullYear() - Number(y);
  if (now.getMonth() + 1 < Number(m) || (now.getMonth() + 1 === Number(m) && now.getDate() < Number(d))) {
    age--;
  }
  return age;
}

export default function OnboardingScreen({ onDone }: Props) {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [fadeAnim] = useState(() => new Animated.Value(1));

  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [gender, setGender] = useState<string>("");
  const [interest, setInterest] = useState<string>("");
  const [relationship, setRelationship] = useState<string>("");
  const [numerologyName, setNumerologyName] = useState("");
  const [loading, setLoading] = useState(false);
  const [dateError, setDateError] = useState("");

  const stepName = STEPS[currentStep];

  useEffect(() => {
    if (stepName === "numerologyName" && name) {
      setNumerologyName(name);
    }
  }, [stepName, name]);

  const animateToStep = useCallback(
    (nextStep: number) => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }).start(() => {
        setCurrentStep(nextStep);
        fadeAnim.setValue(0);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }).start();
      });
    },
    [fadeAnim]
  );

  const goNext = useCallback(() => {
    if (currentStep < STEPS.length - 1) {
      animateToStep(currentStep + 1);
    }
  }, [currentStep, animateToStep]);

  const goBack = useCallback(() => {
    if (currentStep > 0) {
      animateToStep(currentStep - 1);
    }
  }, [currentStep, animateToStep]);

  const birth: BirthInput = { day: Number(day), month: Number(month), year: Number(year) };

  const handleDateNext = () => {
    if (!day || !month || !year) {
      setDateError("Lütfen tüm alanları doldurun.");
      return;
    }
    if (!isValidDate(day, month, year)) {
      setDateError("Geçerli bir tarih girin ve 18 yaşından büyük olun.");
      return;
    }
    setDateError("");
    goNext();
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      const email = `${name.toLowerCase().replace(/\s+/g, "")}.${surname.toLowerCase().replace(/\s+/g, "")}@numeramatch.app`;
      await mockBackend.register(email, "onboarding", name, surname, birth);
      await mockBackend.setAgeVerified();
      goNext();
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const renderProgress = () => {
    const total = STEPS.length - 1;
    const progress = currentStep / total;
    return (
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
      </View>
    );
  };

  const renderBack = () => {
    if (currentStep === 0) return null;
    return (
      <TouchableOpacity style={styles.backBtn} onPress={goBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
        <Text style={styles.backText}>←</Text>
      </TouchableOpacity>
    );
  };

  const renderOption = (label: string, selected: boolean, onPress: () => void) => (
    <TouchableOpacity
      key={label}
      style={[styles.optionBtn, selected && styles.optionBtnActive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.radio, selected && styles.radioActive]}>
        {selected && <View style={styles.radioDot} />}
      </View>
      <Text style={[styles.optionText, selected && styles.optionTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  const renderWelcome = () => (
    <View style={styles.stepContent}>
      <View style={styles.welcomeCenter}>
        <Text style={styles.brandMark}>✦</Text>
        <Text style={styles.brandName}>NumeraMatch</Text>
        <Text style={styles.tagline}>
          İnsanları yalnızca görünüşe göre değil, ritimleriniz ve uyumunuz üzerinden keşfet.
        </Text>
      </View>
      <TouchableOpacity style={styles.primaryBtn} onPress={goNext} activeOpacity={0.8}>
        <Text style={styles.primaryText}>Keşfe Başla</Text>
      </TouchableOpacity>
    </View>
  );

  const renderBirthDate = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Doğum tarihin?</Text>
      <Text style={styles.stepSub}>Numerolojik haritanı oluşturmak için doğum tarihine ihtiyacımız var.</Text>

      <View style={styles.dateRow}>
        <View style={styles.dateField}>
          <Text style={styles.label}>Gün</Text>
          <TextInput
            style={styles.input}
            value={day}
            onChangeText={(t) => { setDay(t.replace(/[^0-9]/g, "").slice(0, 2)); setDateError(""); }}
            keyboardType="number-pad"
            placeholder="14"
            placeholderTextColor={COLORS.textMuted}
            maxLength={2}
          />
        </View>
        <View style={styles.dateField}>
          <Text style={styles.label}>Ay</Text>
          <TextInput
            style={styles.input}
            value={month}
            onChangeText={(t) => { setMonth(t.replace(/[^0-9]/g, "").slice(0, 2)); setDateError(""); }}
            keyboardType="number-pad"
            placeholder="8"
            placeholderTextColor={COLORS.textMuted}
            maxLength={2}
          />
        </View>
        <View style={[styles.dateField, { flex: 1.4 }]}>
          <Text style={styles.label}>Yıl</Text>
          <TextInput
            style={styles.input}
            value={year}
            onChangeText={(t) => { setYear(t.replace(/[^0-9]/g, "").slice(0, 4)); setDateError(""); }}
            keyboardType="number-pad"
            placeholder="1990"
            placeholderTextColor={COLORS.textMuted}
            maxLength={4}
          />
        </View>
      </View>

      {dateError ? <Text style={styles.errorText}>{dateError}</Text> : null}

      {day && month && year && Number(day) > 0 && Number(month) > 0 && Number(year) >= 1900 && (
        <Text style={styles.agePreview}>
          {isValidDate(day, month, year) ? `${getAge(day, month, year)} yaşında` : ""}
        </Text>
      )}

      <TouchableOpacity
        style={[styles.primaryBtn, (!day || !month || !year) && styles.btnDisabled]}
        onPress={handleDateNext}
        activeOpacity={0.8}
      >
        <Text style={styles.primaryText}>Devam</Text>
      </TouchableOpacity>
    </View>
  );

  const renderName = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Adın ve soyadın?</Text>
      <Text style={styles.stepSub}>Numeroloji hesaplamaları için isim ve soyisim gerekli.</Text>

      <View style={styles.field}>
        <Text style={styles.label}>Ad</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Örn. Ayşe"
          placeholderTextColor={COLORS.textMuted}
          autoCapitalize="words"
          textContentType="givenName"
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Soyad</Text>
        <TextInput
          style={styles.input}
          value={surname}
          onChangeText={setSurname}
          placeholder="Örn. Yılmaz"
          placeholderTextColor={COLORS.textMuted}
          autoCapitalize="words"
          textContentType="familyName"
        />
      </View>

      <TouchableOpacity
        style={[styles.primaryBtn, (!name.trim() || !surname.trim()) && styles.btnDisabled]}
        onPress={goNext}
        activeOpacity={0.8}
      >
        <Text style={styles.primaryText}>Devam</Text>
      </TouchableOpacity>
    </View>
  );

  const renderGender = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Cinsiyetin?</Text>
      <Text style={styles.stepSub}>Profilini doğru göstermek için.</Text>

      <View style={styles.optionsContainer}>
        {GENDER_OPTIONS.map((opt) => renderOption(opt.label, gender === opt.value, () => setGender(opt.value)))}
      </View>

      <TouchableOpacity
        style={[styles.primaryBtn, !gender && styles.btnDisabled]}
        onPress={goNext}
        activeOpacity={0.8}
        disabled={!gender}
      >
        <Text style={styles.primaryText}>Devam</Text>
      </TouchableOpacity>
    </View>
  );

  const renderInterest = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Kimlerle tanışmak istersin?</Text>
      <Text style={styles.stepSub}>Eşleşme tercihlerini belirle.</Text>

      <View style={styles.optionsContainer}>
        {INTEREST_OPTIONS.map((opt) => renderOption(opt.label, interest === opt.value, () => setInterest(opt.value)))}
      </View>

      <TouchableOpacity
        style={[styles.primaryBtn, !interest && styles.btnDisabled]}
        onPress={goNext}
        activeOpacity={0.8}
        disabled={!interest}
      >
        <Text style={styles.primaryText}>Devam</Text>
      </TouchableOpacity>
    </View>
  );

  const renderRelationship = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Şu an ne arıyorsun?</Text>
      <Text style={styles.stepSub}>Seni en iyi tanımlayanı seç.</Text>

      <View style={styles.optionsContainer}>
        {RELATIONSHIP_OPTIONS.map((opt) =>
          renderOption(opt.label, relationship === opt.value, () => setRelationship(opt.value))
        )}
      </View>

      <TouchableOpacity
        style={[styles.primaryBtn, !relationship && styles.btnDisabled]}
        onPress={goNext}
        activeOpacity={0.8}
        disabled={!relationship}
      >
        <Text style={styles.primaryText}>Devam</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.skipBtn} onPress={goNext} activeOpacity={0.7}>
        <Text style={styles.skipText}>Atla</Text>
      </TouchableOpacity>
    </View>
  );

  const renderNumerologyName = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Numeroloji için kullandığın isim</Text>
      <Text style={styles.stepSub}>Bazıları doğum adı yerine farklı bir isim kullanır. İstersen değiştirebilirsin.</Text>

      <View style={styles.field}>
        <Text style={styles.label}>Numeroloji ismi</Text>
        <TextInput
          style={styles.input}
          value={numerologyName}
          onChangeText={setNumerologyName}
          placeholder="Adın"
          placeholderTextColor={COLORS.textMuted}
          autoCapitalize="words"
        />
      </View>

      <TouchableOpacity
        style={[styles.primaryBtn, !numerologyName.trim() && styles.btnDisabled]}
        onPress={handleRegister}
        activeOpacity={0.8}
        disabled={loading || !numerologyName.trim()}
      >
        <Text style={styles.primaryText}>{loading ? "Hesaplanıyor..." : "Profilimi Oluştur"}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderProfileReveal = () => {
    const num = calculateNumerology(numerologyName, surname, birth);
    const m = meaningOf(num.yasamYolu);
    const zodiac = zodiacSign(birth);
    const element = ELEMENT_TR[ZODIAC_ELEMENTS[zodiac]] || m.element;

    return (
      <ScrollView contentContainerStyle={styles.resultContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.revealIcon}>✦</Text>
        <Text style={styles.revealTitle}>Profilin Hazır</Text>

        <View style={styles.heroNumber}>
          <Text style={styles.heroValue}>{num.yasamYolu}</Text>
          <Text style={styles.heroLabel}>Yaşam Yolu</Text>
        </View>

        <View style={styles.zodiacRow}>
          <Text style={styles.zodiacText}>{zodiac}</Text>
          <Text style={styles.zodiacDot}>·</Text>
          <Text style={styles.zodiacText}>{element}</Text>
          <Text style={styles.zodiacDot}>·</Text>
          <Text style={styles.zodiacText}>{m.gokyuzu}</Text>
        </View>

        <View style={styles.numGrid}>
          <View style={styles.numCard}>
            <Text style={styles.numValue}>{num.pisagor}</Text>
            <Text style={styles.numLabel}>Pisagor</Text>
          </View>
          <View style={styles.numCard}>
            <Text style={styles.numValue}>{num.keldani}</Text>
            <Text style={styles.numLabel}>Keldani</Text>
          </View>
          <View style={styles.numCard}>
            <Text style={styles.numValue}>{num.ruhDurtusu}</Text>
            <Text style={styles.numLabel}>Ruh Dürtüsü</Text>
          </View>
          <View style={styles.numCard}>
            <Text style={styles.numValue}>{num.kisilik}</Text>
            <Text style={styles.numLabel}>Kişilik</Text>
          </View>
        </View>

        <View style={styles.meaningCard}>
          <Text style={styles.meaningTitle}>Yaşam Yolu {num.yasamYolu}</Text>
          <Text style={styles.meaningText}>{m.genel}</Text>
          <View style={styles.meaningRow}>
            <Text style={styles.meaningStrengths}>Güçlü: {m.guclu}</Text>
          </View>
          <View style={styles.meaningRow}>
            <Text style={styles.meaningWeak}>Denge: {m.zayif}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.primaryBtn} onPress={onDone} activeOpacity={0.8}>
          <Text style={styles.primaryText}>Keşfe Başla</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  const renderStep = () => {
    switch (stepName) {
      case "welcome":
        return renderWelcome();
      case "birthDate":
        return renderBirthDate();
      case "name":
        return renderName();
      case "gender":
        return renderGender();
      case "interest":
        return renderInterest();
      case "relationship":
        return renderRelationship();
      case "numerologyName":
        return renderNumerologyName();
      case "profileReveal":
        return renderProfileReveal();
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {renderBack()}
      {renderProgress()}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.keyboard}
      >
        <Animated.View style={[styles.animatedWrap, { opacity: fadeAnim }]}>
          {renderStep()}
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  keyboard: {
    flex: 1,
  },
  animatedWrap: {
    flex: 1,
  },
  progressContainer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  progressBar: {
    height: 3,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  backBtn: {
    position: "absolute",
    top: SPACING.sm + 4,
    left: SPACING.md,
    zIndex: 10,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  backText: {
    color: COLORS.textMuted,
    fontSize: 22,
    fontWeight: "600",
  },
  stepContent: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  stepTitle: {
    color: COLORS.text,
    fontSize: FONT.heading,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: SPACING.sm,
  },
  stepSub: {
    color: COLORS.textMuted,
    fontSize: FONT.body,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },

  // Welcome
  welcomeCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: SPACING.xl,
  },
  brandMark: {
    fontSize: 48,
    color: COLORS.gold,
    marginBottom: SPACING.md,
  },
  brandName: {
    fontSize: FONT.title + 4,
    fontWeight: "800",
    color: COLORS.text,
    letterSpacing: 1,
    marginBottom: SPACING.lg,
  },
  tagline: {
    color: COLORS.textMuted,
    fontSize: FONT.body,
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: SPACING.lg,
  },

  // Date
  dateRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  dateField: {
    flex: 1,
  },
  agePreview: {
    color: COLORS.success,
    fontSize: FONT.small,
    textAlign: "center",
    marginBottom: SPACING.md,
  },

  // Fields
  field: {
    marginBottom: SPACING.md,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: FONT.small,
    marginBottom: SPACING.xs,
  },
  input: {
    backgroundColor: COLORS.bgCard,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    color: COLORS.text,
    padding: SPACING.md,
    fontSize: FONT.body,
  },

  // Options (radio)
  optionsContainer: {
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  optionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bgCard,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  optionBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.bgCard2,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.textMuted,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  radioActive: {
    borderColor: COLORS.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  optionText: {
    color: COLORS.text,
    fontSize: FONT.body,
  },
  optionTextActive: {
    color: COLORS.text,
    fontWeight: "600",
  },

  // CTA
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: "center",
    marginTop: SPACING.sm,
  },
  btnDisabled: {
    opacity: 0.35,
  },
  primaryText: {
    color: "#1A1030",
    fontWeight: "700",
    fontSize: FONT.body,
  },

  // Skip
  skipBtn: {
    alignItems: "center",
    paddingVertical: SPACING.md,
    marginTop: SPACING.sm,
  },
  skipText: {
    color: COLORS.textMuted,
    fontSize: FONT.body,
  },

  // Error
  errorText: {
    color: COLORS.danger,
    fontSize: FONT.small,
    textAlign: "center",
    marginBottom: SPACING.md,
  },

  // Result
  resultContent: {
    padding: SPACING.lg,
    alignItems: "center",
    paddingBottom: SPACING.xl * 2,
  },
  revealIcon: {
    fontSize: 40,
    color: COLORS.gold,
    marginBottom: SPACING.sm,
  },
  revealTitle: {
    color: COLORS.text,
    fontSize: FONT.heading,
    fontWeight: "700",
    marginBottom: SPACING.lg,
  },
  heroNumber: {
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  heroValue: {
    fontSize: 72,
    fontWeight: "800",
    color: COLORS.primary,
    lineHeight: 80,
  },
  heroLabel: {
    color: COLORS.textMuted,
    fontSize: FONT.small,
    letterSpacing: 1,
    marginTop: SPACING.xs,
  },
  zodiacRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.xl,
  },
  zodiacText: {
    color: COLORS.accent,
    fontSize: FONT.body,
    fontWeight: "600",
  },
  zodiacDot: {
    color: COLORS.textMuted,
    fontSize: FONT.body,
    marginHorizontal: SPACING.sm,
  },
  numGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
    justifyContent: "center",
    marginBottom: SPACING.lg,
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
  numValue: {
    color: COLORS.gold,
    fontSize: 24,
    fontWeight: "700",
  },
  numLabel: {
    color: COLORS.textMuted,
    fontSize: FONT.tiny,
    marginTop: 2,
  },
  meaningCard: {
    backgroundColor: COLORS.bgCard,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    width: "100%",
    marginBottom: SPACING.lg,
  },
  meaningTitle: {
    color: COLORS.accent,
    fontWeight: "600",
    fontSize: FONT.small,
    marginBottom: SPACING.sm,
  },
  meaningText: {
    color: COLORS.text,
    fontSize: FONT.body,
    lineHeight: 22,
    marginBottom: SPACING.sm,
  },
  meaningRow: {
    marginTop: 2,
  },
  meaningStrengths: {
    color: COLORS.success,
    fontSize: FONT.small,
  },
  meaningWeak: {
    color: COLORS.danger,
    fontSize: FONT.small,
  },
});
