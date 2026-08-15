import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";
import { mockBackend } from "../services/mock";

interface Props {
  onDone: () => void;
}

const INTERESTS = [
  "Kitap", "Müzik", "Seyahat", "Spor", "Sanat",
  "Doğa", "Teknoloji", "Yemek", "Sinema", "Dans",
];

export default function ProfileSetupScreen({ onDone }: Props) {
  const [bio, setBio] = useState("");
  const [selectedInterests, setSelectedInterests] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) => {
      const next = new Set(prev);
      if (next.has(interest)) next.delete(interest);
      else next.add(interest);
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const raw = await AsyncStorage.getItem("nm_user");
      if (raw) {
        const profile = JSON.parse(raw);
        profile.bio = bio;
        profile.interests = Array.from(selectedInterests);
        await AsyncStorage.setItem("nm_user", JSON.stringify(profile));
      }
    } catch {}
    setSaving(false);
    onDone();
  };

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Text style={s.title}>Profilini Tamamla</Text>
        <Text style={s.subtitle}>Diğerlerinin seni tanımasına yardım et</Text>

        <Text style={s.sectionLabel}>Fotoğraflar</Text>
        <View style={s.photoGrid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <TouchableOpacity
              key={i}
              style={s.photoSlot}
              onPress={() => Alert.alert("Yakında", "Fotoğraf ekleme özelliği yakında gelecek.")}
              activeOpacity={0.7}
            >
              <Text style={s.photoPlus}>+</Text>
              {i < 2 && <Text style={s.photoHint}>Gerekli</Text>}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={s.sectionLabel}>Biyografi</Text>
        <View style={s.bioContainer}>
          <TextInput
            style={s.bioInput}
            placeholder="Kendinden bir cümle..."
            placeholderTextColor={COLORS.textMuted}
            value={bio}
            onChangeText={(t) => setBio(t.slice(0, 150))}
            multiline
            maxLength={150}
          />
          <Text style={s.bioCounter}>{bio.length}/150</Text>
        </View>

        <Text style={s.sectionLabel}>İlgi Alanları</Text>
        <View style={s.interestsGrid}>
          {INTERESTS.map((interest) => {
            const active = selectedInterests.has(interest);
            return (
              <TouchableOpacity
                key={interest}
                style={[s.chip, active && s.chipActive]}
                onPress={() => toggleInterest(interest)}
                activeOpacity={0.7}
              >
                <Text style={[s.chipText, active && s.chipTextActive]}>{interest}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[s.cta, saving && s.ctaDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator size="small" color={COLORS.bg} />
          ) : (
            <Text style={s.ctaText}>Profili Kaydet</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, padding: SPACING.lg, paddingTop: SPACING.xl },
  title: { fontSize: FONT.title, fontWeight: "700", color: COLORS.text, textAlign: "center" },
  subtitle: { fontSize: FONT.body, color: COLORS.textMuted, textAlign: "center", marginTop: SPACING.xs, marginBottom: SPACING.xl },
  sectionLabel: { fontSize: FONT.small, fontWeight: "600", color: COLORS.textMuted, marginBottom: SPACING.sm, letterSpacing: 0.5 },
  photoGrid: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm, marginBottom: SPACING.lg },
  photoSlot: {
    width: "30%", aspectRatio: 1, borderRadius: RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.border, borderStyle: "dashed",
    alignItems: "center", justifyContent: "center", backgroundColor: COLORS.bgCard,
  },
  photoPlus: { fontSize: 28, color: COLORS.textMuted },
  photoHint: { fontSize: FONT.tiny, color: COLORS.textMuted, marginTop: 2 },
  bioContainer: { marginBottom: SPACING.lg },
  bioInput: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md, padding: SPACING.md,
    fontSize: FONT.body, color: COLORS.text, minHeight: 80, textAlignVertical: "top",
  },
  bioCounter: { fontSize: FONT.tiny, color: COLORS.textMuted, textAlign: "right", marginTop: SPACING.xs },
  interestsGrid: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm, marginBottom: SPACING.xl },
  chip: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.bgCard,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: FONT.small, color: COLORS.textMuted },
  chipTextActive: { color: COLORS.bg, fontWeight: "600" },
  cta: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingVertical: SPACING.md, alignItems: "center", marginBottom: SPACING.xl,
  },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { fontSize: FONT.body, fontWeight: "600", color: COLORS.bg },
});
