import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Share,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";
import { mockBackend, UserProfile } from "../services/mock";
import { meaningOf } from "../engine/meanings";

const SHARE_MESSAGE =
  "NumeraMatch'te sayılarınız buluşsun! ✦ Numeroloji ve burç uyumuna göre eşleşen arkadaşlık platformu — ücretsiz keşfet: https://numeramatch.app";

interface Props {
  onLogout: () => void;
  onOpenPremium: () => void;
  onDeleteAccount: () => void;
}

export default function ProfileScreen({ onLogout, onOpenPremium, onDeleteAccount }: Props) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    mockBackend.getProfile().then(setProfile);
  }, []);

  const handleShare = () => {
    Share.share({ message: SHARE_MESSAGE });
  };

  const handleDelete = async () => {
    setDeleting(true);
    await mockBackend.deleteAccount();
    onDeleteAccount();
  };

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  const m = meaningOf(profile.numerology.yasamYolu);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>✦ Profil</Text>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {profile.name[0]}
            {profile.surname[0]}
          </Text>
        </View>
        <Text style={styles.name}>
          {profile.name} {profile.surname}
        </Text>
        <Text style={styles.zodiac}>
          {profile.zodiac} burcu · {profile.birth.day}.{profile.birth.month}.{profile.birth.year}
        </Text>

        {profile.premium ? (
          <View style={styles.premiumBadge}>
            <Text style={styles.premiumText}>✦ Premium Üye</Text>
          </View>
        ) : (
          <TouchableOpacity testID="profile-premium" style={styles.premiumCta} onPress={onOpenPremium}>
            <Text style={styles.premiumCtaText}>✦ Premium'a Geç</Text>
          </TouchableOpacity>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sayı Haritanız</Text>
          <View style={styles.grid}>
            <Row label="Yaşam Yolu" value={profile.numerology.yasamYolu} />
            <Row label="Pisagor" value={profile.numerology.pisagor} />
            <Row label="Keldani" value={profile.numerology.keldani} />
            <Row label="Kader" value={profile.numerology.kader} />
            <Row label="Ruh Dürtüsü" value={profile.numerology.ruhDurtusu} />
            <Row label="Kişilik" value={profile.numerology.kisilik} />
          </View>
        </View>

        <View style={styles.meaningCard}>
          <Text style={styles.meaningTitle}>
            {m.element} · {m.gokyuzu} · {m.renk}
          </Text>
          <Text style={styles.meaningText}>{m.genel}</Text>
          <Text style={styles.strength}>Güçlü: {m.guclu}</Text>
          <Text style={styles.weak}>Dengelenmesi gereken: {m.zayif}</Text>
        </View>

        <TouchableOpacity testID="profile-share" style={styles.shareBtn} onPress={handleShare}>
          <Text style={styles.shareText}>✦ Arkadaşını Davet Et</Text>
        </TouchableOpacity>

        <TouchableOpacity testID="profile-logout" style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Çıkış Yap</Text>
        </TouchableOpacity>

        <TouchableOpacity testID="profile-delete" style={styles.deleteBtn} onPress={() => setConfirmDelete(true)}>
          <Text style={styles.deleteText}>Hesabımı Sil</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={confirmDelete} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Hesabı Sil</Text>
            <Text style={styles.modalText}>
              Hesabınız ve tüm verileriniz kalıcı silinir, emin misiniz?
            </Text>
            <TouchableOpacity
              testID="profile-delete-confirm"
              style={styles.modalDangerBtn}
              disabled={deleting}
              onPress={handleDelete}
            >
              <Text style={styles.modalDangerText}>Evet, Kalıcı Olarak Sil</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setConfirmDelete(false)}>
              <Text style={styles.modalCancelText}>Vazgeç</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.rowCard}>
      <Text style={styles.rowValue}>{value}</Text>
      <Text style={styles.rowLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xl * 2, alignItems: "center" },
  title: { color: COLORS.gold, fontSize: FONT.heading, fontWeight: "700", alignSelf: "flex-start" },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: COLORS.bgCard2,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: SPACING.lg,
  },
  avatarText: { color: COLORS.primary, fontSize: 32, fontWeight: "700" },
  name: { color: COLORS.text, fontSize: 24, fontWeight: "700", marginTop: SPACING.md },
  zodiac: { color: COLORS.accent, fontSize: FONT.small, marginTop: 4 },
  premiumBadge: {
    backgroundColor: "#3A2E14",
    borderColor: COLORS.gold,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    marginTop: SPACING.md,
  },
  premiumText: { color: COLORS.gold, fontWeight: "700", fontSize: FONT.small },
  premiumCta: {
    backgroundColor: "#3A2E14",
    borderColor: COLORS.gold,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.md,
  },
  premiumCtaText: { color: COLORS.gold, fontWeight: "700", fontSize: FONT.small },
  section: { width: "100%", marginTop: SPACING.lg },
  sectionTitle: { color: COLORS.primary, fontWeight: "600", fontSize: FONT.body, marginBottom: SPACING.md },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm },
  rowCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    minWidth: 96,
    alignItems: "center",
    flexGrow: 1,
  },
  rowValue: { color: COLORS.gold, fontSize: 22, fontWeight: "700" },
  rowLabel: { color: COLORS.textMuted, fontSize: FONT.tiny, marginTop: 2 },
  meaningCard: {
    width: "100%",
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginTop: SPACING.lg,
  },
  meaningTitle: { color: COLORS.accent, fontWeight: "600", fontSize: FONT.small, marginBottom: SPACING.sm },
  meaningText: { color: COLORS.text, fontSize: FONT.body, lineHeight: 22 },
  strength: { color: COLORS.success, fontSize: FONT.small, marginTop: SPACING.sm },
  weak: { color: COLORS.danger, fontSize: FONT.small, marginTop: 2 },
  logoutBtn: {
    marginTop: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    paddingHorizontal: SPACING.xl,
  },
  logoutText: { color: COLORS.textMuted, fontWeight: "600" },
  shareBtn: {
    marginTop: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    paddingHorizontal: SPACING.xl,
    alignItems: "center",
  },
  shareText: { color: COLORS.gold, fontWeight: "600", fontSize: FONT.body },
  deleteBtn: {
    marginTop: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    paddingHorizontal: SPACING.xl,
    alignItems: "center",
  },
  deleteText: { color: COLORS.danger, fontWeight: "600" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    width: "100%",
    maxWidth: 400,
  },
  modalTitle: { color: COLORS.text, fontSize: FONT.heading, fontWeight: "700", marginBottom: SPACING.md },
  modalText: { color: COLORS.textMuted, fontSize: FONT.body, lineHeight: 22, marginBottom: SPACING.xl },
  modalDangerBtn: {
    backgroundColor: COLORS.danger,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: "center",
  },
  modalDangerText: { color: "#fff", fontWeight: "600" },
  modalCancelBtn: {
    marginTop: SPACING.md,
    padding: SPACING.md,
    alignItems: "center",
  },
  modalCancelText: { color: COLORS.textMuted, fontWeight: "600" },
});