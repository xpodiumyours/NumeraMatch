import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  TouchableWithoutFeedback,
} from "react-native";
import { COLORS, SURFACES, SPACING, RADIUS, FONT } from "../theme";

interface Props {
  visible: boolean;
  name: string;
  score: number;
  onClose: () => void;
  onChat: () => void;
}

export default function MatchModal({
  visible,
  name,
  score,
  onClose,
  onChat,
}: Props) {
  const leftSlide = useRef(new Animated.Value(-60)).current;
  const rightSlide = useRef(new Animated.Value(60)).current;
  const scoreScale = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      leftSlide.setValue(-60);
      rightSlide.setValue(60);
      scoreScale.setValue(0);
      contentOpacity.setValue(0);
      return;
    }

    Animated.parallel([
      Animated.timing(leftSlide, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(rightSlide, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(150),
        Animated.spring(scoreScale, {
          toValue: 1,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 300,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.card}>
              <View style={styles.chipsRow}>
                <Animated.View
                  style={[
                    styles.chip,
                    { transform: [{ translateX: leftSlide }] },
                  ]}
                >
                  <View style={[styles.initialCircle, styles.initialLeft]}>
                    <Text style={styles.initialText}>S</Text>
                  </View>
                  <Text style={styles.chipLabel}>Sen</Text>
                </Animated.View>

                <Animated.View
                  style={[
                    styles.scoreBadge,
                    { transform: [{ scale: scoreScale }] },
                  ]}
                >
                  <Text style={styles.scoreNumber}>{score}</Text>
                </Animated.View>

                <Animated.View
                  style={[
                    styles.chip,
                    { transform: [{ translateX: rightSlide }] },
                  ]}
                >
                  <View style={[styles.initialCircle, styles.initialRight]}>
                    <Text style={styles.initialText}>
                      {name[0]?.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.chipLabel}>{name}</Text>
                </Animated.View>
              </View>

              <Animated.View style={{ opacity: contentOpacity }}>
                <Text style={styles.subtitle}>Sayılarınız buluştu</Text>

                <TouchableOpacity style={styles.primaryBtn} onPress={onChat}>
                  <Text style={styles.primaryText}>Mesaj Gönder</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.secondaryBtn} onPress={onClose}>
                  <Text style={styles.secondaryText}>Keşfe Devam Et</Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: SURFACES.overlay,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: "84%",
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.gold,
    padding: SPACING.xl,
    alignItems: "center",
  },
  chipsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bgCard2,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  initialCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  initialLeft: {
    backgroundColor: COLORS.primary,
  },
  initialRight: {
    backgroundColor: COLORS.accent,
  },
  initialText: {
    color: "#1A1030",
    fontSize: FONT.small,
    fontWeight: "700",
  },
  chipLabel: {
    color: COLORS.text,
    fontSize: FONT.small,
    fontWeight: "600",
  },
  scoreBadge: {
    backgroundColor: COLORS.gold,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  scoreNumber: {
    color: "#1A1030",
    fontSize: FONT.heading,
    fontWeight: "800",
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: FONT.body,
    textAlign: "center",
    marginBottom: SPACING.lg,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    width: "100%",
    alignItems: "center",
  },
  primaryText: {
    color: "#1A1030",
    fontWeight: "800",
    fontSize: FONT.body,
  },
  secondaryBtn: {
    padding: SPACING.md,
    marginTop: SPACING.xs,
    alignItems: "center",
  },
  secondaryText: {
    color: COLORS.textMuted,
    fontSize: FONT.small,
  },
});
