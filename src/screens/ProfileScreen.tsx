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
  LayoutAnimation,
  UIManager,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SURFACES, SPACING, RADIUS, FONT } from "../theme";
import { mockBackend, UserProfile } from "../services/mock";
import { ZODIAC_ELEMENTS } from "../engine/numerology";
import { meaningOf } from "../engine/meanings";

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

const SHARE_MESSAGE =
  "NumeraMatch'te sayılarınız buluşsun! ✦ Numeroloji ve burç uyumuna göre eşleşen arkadaşlık platformu — ücretsiz keşfet: https://numeramatch.app";

const ELEMENT_LABEL: Record<string, string> = {
  fire: "Ateş",
  earth: "Toprak",
  air: "Hava",
  water: "Su",
};

interface Props {
  onLogout: () => void;
  onOpenPremium: () => void;
  onDeleteAccount: () => void;
}

export default function ProfileScreen({ onLogout, onOpenPremium, onDeleteAccount }: Props) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [expandedMeaning, setExpandedMeaning] = useState(false);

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

  const toggleMeaning = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedMeaning((prev) => !prev);
  };

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  const initials = `${profile.name[0]}${profile.surname[0]}`.toUpperCase();
  const element = ZODIAC_ELEMENTS[profile.zodiac] ?? "";
  const elementLabel = ELEMENT_LABEL[element] ?? element;
  const m = meaningOf(profile.numerology.yasamYolu);
  const age = new Date().getFullYear() - profile.birth.year;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* ── Profile Header ───────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>

          <Text style={styles.fullName}>
            {profile.name} {profile.surname}
          </Text>

          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{age} yaş</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaText}>{profile.zodiac}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaText}>{elementLabel}</Text>
          </View>

          {profile.premium && (
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumLabel}>✦ Premium</Text>
            </View>
          )}

          {profile.genderIdentity && (
            <View style={styles.chip}>
              <Text style={styles.chipText}>
                {profile.genderIdentity === "kadın"
                  ? "Kadın"
                  : profile.genderIdentity === "erkek"
                  ? "Erkek"
                  : "Diğer"}
              </Text>
            </View>
          )}

          <Text style={styles.birthDate}>
            {profile.birth.day}.{profile.birth.month}.{profile.birth.year}
          </Text>
        </View>

        {/* ── Numerology Identity ──────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>NumeraMatch Kimliğin</Text>

          <TouchableOpacity
            testID="profile-meaning-toggle"
            style={styles.lifePathCard}
            activeOpacity={0.85}
            onPress={toggleMeaning}
          >
            <View style={styles.lifePathHeader}>
              <Text style={styles.lifePathLabel}>Yaşam Yolu</Text>
              <Text style={styles.lifePathChevron}>{expandedMeaning ? "▾" : "▸"}</Text>
            </View>
            <Text style={styles.lifePathValue}>{profile.numerology.yasamYolu}</Text>
            <Text style={styles.lifePathSub}>
              {m.element} · {m.gokyuzu} · {m.renk}
            </Text>

            {expandedMeaning && (
              <View style={styles.expandedBody}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>İfade (Pisagor)</Text>
                  <Text style={styles.detailValue}>{profile.numerology.pisagor}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Ruh Dürtüsü</Text>
                  <Text style={styles.detailValue}>{profile.numerology.ruhDurtusu}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Kişilik</Text>
                  <Text style={styles.detailValue}>{profile.numerology.kisilik}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Kök (Keldani)</Text>
                  <Text style={styles.detailValue}>{profile.numerology.keldani}</Text>
                </View>

                <View style={styles.meaningDivider} />

                <Text style={styles.meaningText}>{m.genel}</Text>
                <Text style={styles.strengthText}>Güçlü yönler: {m.guclu}</Text>
                <Text style={styles.weakText}>Gelişim alanı: {m.zayif}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Actions ──────────────────────────────────────────── */}
        <View style={styles.actions}>
          <TouchableOpacity
            testID="profile-share"
            style={styles.actionPrimary}
            onPress={handleShare}
          >
            <Text style={styles.actionPrimaryText}>Bir Arkadaşı Davet Et</Text>
          </TouchableOpacity>

          {!profile.premium && (
            <TouchableOpacity
              testID="profile-premium"
              style={styles.actionGold}
              onPress={onOpenPremium}
            >
              <Text style={styles.actionGoldText}>Premium'a Yükselt</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity testID="profile-logout" style={styles.actionGhost} onPress={onLogout}>
            <Text style={styles.actionGhostText}>Çıkış Yap</Text>
          </TouchableOpacity>

          <TouchableOpacity
            testID="profile-delete"
            style={styles.actionDanger}
            onPress={() => setConfirmDelete(true)}
          >
            <Text style={styles.actionDangerText}>Hesabı Sil</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ── Delete Confirmation Modal ───────────────────────────── */}
      <Modal visible={confirmDelete} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Hesabı Sil</Text>
            <Text style={styles.modalText}>
              Hesabınız ve tüm verileriniz kalıcı olarak silinecek. Bu işlem geri alınamaz.
            </Text>
            <TouchableOpacity
              testID="profile-delete-confirm"
              style={styles.modalDangerBtn}
              disabled={deleting}
              onPress={handleDelete}
            >
              <Text style={styles.modalDangerText}>
                {deleting ? "Siliniyor…" : "Evet, Kalıcı Olarak Sil"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={() => setConfirmDelete(false)}
            >
              <Text style={styles.modalCancelText}>Vazgeç</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingBottom: SPACING.xl * 3 },

  /* ── Header ──────────────────────────────────────────── */
  header: {
    alignItems: "center",
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: COLORS.bgCard2,
    borderWidth: 2.5,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: COLORS.primary,
    fontSize: 40,
    fontWeight: "700",
    letterSpacing: 2,
  },
  fullName: {
    color: COLORS.text,
    fontSize: FONT.title,
    fontWeight: "700",
    marginTop: SPACING.md,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SPACING.sm,
  },
  metaText: { color: COLORS.accent, fontSize: FONT.body },
  metaDot: { color: COLORS.textMuted, marginHorizontal: 6, fontSize: FONT.body },
  premiumBadge: {
    marginTop: SPACING.sm,
    backgroundColor: "#3A2E14",
    borderColor: COLORS.gold,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  premiumLabel: { color: COLORS.gold, fontWeight: "700", fontSize: FONT.small },
  chip: {
    marginTop: SPACING.sm,
    backgroundColor: COLORS.bgCard,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  chipText: { color: COLORS.textMuted, fontSize: FONT.small },
  birthDate: {
    color: COLORS.textMuted,
    fontSize: FONT.small,
    marginTop: SPACING.xs,
  },

  /* ── Numerology Section ──────────────────────────────── */
  section: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  sectionLabel: {
    color: COLORS.primary,
    fontWeight: "600",
    fontSize: FONT.body,
    marginBottom: SPACING.md,
  },
  lifePathCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  lifePathHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  lifePathLabel: { color: COLORS.textMuted, fontSize: FONT.small, fontWeight: "600" },
  lifePathChevron: { color: COLORS.textMuted, fontSize: FONT.body },
  lifePathValue: {
    color: COLORS.gold,
    fontSize: 56,
    fontWeight: "700",
    marginTop: SPACING.xs,
    textAlign: "center",
  },
  lifePathSub: {
    color: COLORS.accent,
    fontSize: FONT.small,
    textAlign: "center",
    marginTop: SPACING.xs,
  },

  /* ── Expanded Detail ─────────────────────────────────── */
  expandedBody: { marginTop: SPACING.md },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  detailLabel: { color: COLORS.textMuted, fontSize: FONT.small },
  detailValue: { color: COLORS.text, fontSize: FONT.body, fontWeight: "600" },
  meaningDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  meaningText: { color: COLORS.text, fontSize: FONT.body, lineHeight: 22 },
  strengthText: { color: COLORS.success, fontSize: FONT.small, marginTop: SPACING.sm },
  weakText: { color: COLORS.danger, fontSize: FONT.small, marginTop: 2 },

  /* ── Actions ─────────────────────────────────────────── */
  actions: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    gap: SPACING.sm,
  },
  actionPrimary: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: "center",
  },
  actionPrimaryText: { color: "#fff", fontWeight: "600", fontSize: FONT.body },
  actionGold: {
    backgroundColor: "#3A2E14",
    borderColor: COLORS.gold,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: "center",
  },
  actionGoldText: { color: COLORS.gold, fontWeight: "600", fontSize: FONT.body },
  actionGhost: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: "center",
  },
  actionGhostText: { color: COLORS.textMuted, fontWeight: "600", fontSize: FONT.body },
  actionDanger: {
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: "center",
  },
  actionDangerText: { color: COLORS.danger, fontWeight: "600", fontSize: FONT.body },

  /* ── Modal ───────────────────────────────────────────── */
  modalOverlay: {
    flex: 1,
    backgroundColor: SURFACES.overlay,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    width: "100%",
    maxWidth: 400,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: FONT.heading,
    fontWeight: "700",
    marginBottom: SPACING.md,
  },
  modalText: {
    color: COLORS.textMuted,
    fontSize: FONT.body,
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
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
