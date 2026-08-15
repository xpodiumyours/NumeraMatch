import React from "react";
import { View, Text, StyleSheet, Modal, TouchableOpacity } from "react-native";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";

interface Props {
  visible: boolean;
  name: string;
  onClose: () => void;
  onChat: () => void;
  matchId?: string; // Eşleşme ID'si, sohbet ekranına yönlendirmek için
}

export default function MatchModal({ visible, name, onClose, onChat, matchId }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.star}>✦ ✧ ✦</Text>
          <Text style={styles.title}>Eşleşme!</Text>
          <Text style={styles.subtitle}>
            {name} ile sayılarınız buluştu
          </Text>
          <TouchableOpacity testID="match-modal-chat" style={styles.primaryBtn} onPress={onChat}>
            <Text style={styles.primaryText}>Mesaj Gönder</Text>
          </TouchableOpacity>
          <TouchableOpacity testID="match-modal-continue" style={styles.secondaryBtn} onPress={onClose}>
            <Text style={styles.secondaryText}>Keşfetmeye Devam Et</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(8, 6, 20, 0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: "82%",
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.gold,
    padding: SPACING.xl,
    alignItems: "center",
  },
  star: { fontSize: 26, color: COLORS.gold, letterSpacing: 6 },
  title: { color: COLORS.gold, fontSize: 30, fontWeight: "800", marginTop: SPACING.sm },
  subtitle: { color: COLORS.textMuted, fontSize: FONT.body, marginTop: SPACING.xs, marginBottom: SPACING.lg },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    width: "100%",
    alignItems: "center",
  },
  primaryText: { color: "#1A1030", fontWeight: "800" },
  secondaryBtn: { padding: SPACING.md, marginTop: SPACING.xs },
  secondaryText: { color: COLORS.textMuted },
});