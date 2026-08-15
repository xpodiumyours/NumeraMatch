import React, { useEffect, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";
import { computeCompatibility, ZODIAC_ELEMENTS } from "../engine/numerology";
import { Person, UserProfile } from "../services/mock";
import type { CompatibilityResult, DomainScore } from "../engine/numerology";

interface Props {
  person: Person;
  profile: UserProfile;
  onBack: () => void;
  onSendMessage: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const DOMAIN_META: Record<
  string,
  { label: string; weight: string; color: string }
> = {
  pythagorean: {
    label: "Pisagor",
    weight: "%40",
    color: COLORS.primary,
  },
  chaldean: {
    label: "Keldani",
    weight: "%30",
    color: COLORS.accent,
  },
  astrology: {
    label: "Astroloji",
    weight: "%30",
    color: COLORS.gold,
  },
};

function DomainCard({
  domain,
  score,
}: {
  domain: keyof Pick<CompatibilityResult, "pythagorean" | "chaldean" | "astrology">;
  score: DomainScore;
}) {
  const meta = DOMAIN_META[domain];
  const pct = Math.min(100, Math.max(0, score.scaled));

  return (
    <View style={styles.domainCard}>
      <View style={styles.domainHeader}>
        <Text style={styles.domainLabel}>{meta.label}</Text>
        <Text style={[styles.domainWeight, { color: meta.color }]}>
          {meta.weight}
        </Text>
      </View>

      <View style={styles.domainScoreRow}>
        <Text style={[styles.domainScore, { color: meta.color }]}>
          {score.scaled}
        </Text>
        <View style={styles.domainBarTrack}>
          <View
            style={[
              styles.domainBarFill,
              { width: `${pct}%`, backgroundColor: meta.color },
            ]}
          />
        </View>
      </View>

      <View style={styles.evidenceList}>
        {score.evidence.map((item, i) => (
          <Text key={i} style={styles.evidenceItem}>
            {item}
          </Text>
        ))}
      </View>
    </View>
  );
}

export default function CompatibilityDetailScreen({
  person,
  profile,
  onBack,
  onSendMessage,
}: Props) {
  const [result, setResult] = useState<CompatibilityResult | null>(null);

  useEffect(() => {
    const r = computeCompatibility(
      profile.name,
      profile.surname,
      profile.birth,
      person.name,
      person.surname,
      person.birth
    );
    setResult(r);
  }, [person, profile]);

  if (!result) return null;

  const userElement = ZODIAC_ELEMENTS[profile.zodiac] ?? "—";
  const personElement = ZODIAC_ELEMENTS[person.zodiac] ?? "—";

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Brand Mark */}
      <Text style={styles.brand}>{"✦ Uyum Analizi"}</Text>

      {/* Profile Chips */}
      <View style={styles.chipsRow}>
        <View style={styles.chip}>
          <View style={[styles.chipDot, { backgroundColor: COLORS.primary }]} />
          <Text style={styles.chipText}>Sen</Text>
          <Text style={styles.chipSub}>
            {profile.zodiac} / {userElement}
          </Text>
        </View>

        <Text style={styles.chipArrow}>{"→"}</Text>

        <View style={styles.chip}>
          <View
            style={[styles.chipDot, { backgroundColor: COLORS.accent }]}
          />
          <Text style={styles.chipText}>{person.name}</Text>
          <Text style={styles.chipSub}>
            {person.zodiac} / {personElement}
          </Text>
        </View>
      </View>

      {/* Score Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroScore}>{result.score}</Text>
        <Text style={styles.heroLabel}>NumeraMatch Uyum</Text>
      </View>

      {/* Domain Cards */}
      <View style={styles.domainsSection}>
        <Text style={styles.sectionTitle}>Alan Detayları</Text>
        <DomainCard domain="pythagorean" score={result.pythagorean} />
        <DomainCard domain="chaldean" score={result.chaldean} />
        <DomainCard domain="astrology" score={result.astrology} />
      </View>

      {/* Strengths */}
      <View style={[styles.tintCard, styles.strengthsCard]}>
        <Text style={styles.tintTitle}>Güçlü Yönler</Text>
        {result.explanation.strengths.map((s, i) => (
          <Text key={i} style={styles.tintItem}>
            {"+ "}{s}
          </Text>
        ))}
      </View>

      {/* Tensions */}
      <View style={[styles.tintCard, styles.tensionsCard]}>
        <Text style={styles.tintTitle}>Gerilim Alanları</Text>
        {result.explanation.tensions.map((t, i) => (
          <Text key={i} style={[styles.tintItem, styles.tensionItem]}>
            {"− "}{t}
          </Text>
        ))}
      </View>

      {/* Summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Özet</Text>
        <Text style={styles.summaryText}>{result.explanation.summary}</Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.ctaButton}
          activeOpacity={0.8}
          onPress={onSendMessage}
        >
          <Text style={styles.ctaText}>Mesaj Gönder</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          activeOpacity={0.7}
          onPress={onBack}
        >
          <Text style={styles.secondaryText}>Geri</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl * 2,
  },

  // Brand
  brand: {
    fontSize: FONT.small,
    color: COLORS.gold,
    textAlign: "center",
    letterSpacing: 2,
    marginBottom: SPACING.lg,
    fontWeight: "600",
  },

  // Chips
  chipsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  chip: {
    alignItems: "center",
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    minWidth: SCREEN_WIDTH * 0.3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: SPACING.xs,
  },
  chipText: {
    color: COLORS.text,
    fontSize: FONT.body,
    fontWeight: "600",
  },
  chipSub: {
    color: COLORS.textMuted,
    fontSize: FONT.tiny,
    marginTop: 2,
    textTransform: "capitalize",
  },
  chipArrow: {
    color: COLORS.textMuted,
    fontSize: FONT.heading,
  },

  // Hero
  hero: {
    alignItems: "center",
    marginBottom: SPACING.xl,
    paddingVertical: SPACING.lg,
  },
  heroScore: {
    fontSize: 80,
    fontWeight: "700",
    color: COLORS.text,
    lineHeight: 88,
  },
  heroLabel: {
    fontSize: FONT.small,
    color: COLORS.textMuted,
    letterSpacing: 1.5,
    marginTop: SPACING.xs,
  },

  // Sections
  sectionTitle: {
    fontSize: FONT.body,
    fontWeight: "600",
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
    letterSpacing: 0.5,
  },

  // Domain Cards
  domainsSection: {
    marginBottom: SPACING.lg,
  },
  domainCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  domainHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  domainLabel: {
    color: COLORS.text,
    fontSize: FONT.body,
    fontWeight: "600",
  },
  domainWeight: {
    fontSize: FONT.small,
    fontWeight: "500",
  },
  domainScoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  domainScore: {
    fontSize: FONT.heading,
    fontWeight: "700",
    width: 36,
    textAlign: "right",
  },
  domainBarTrack: {
    flex: 1,
    height: 4,
    backgroundColor: COLORS.bgCard2,
    borderRadius: 2,
    overflow: "hidden",
  },
  domainBarFill: {
    height: "100%",
    borderRadius: 2,
  },
  evidenceList: {
    gap: SPACING.xs,
  },
  evidenceItem: {
    fontSize: FONT.tiny,
    color: COLORS.textMuted,
    lineHeight: 16,
  },

  // Tint Cards
  tintCard: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  strengthsCard: {
    backgroundColor: "rgba(92, 184, 112, 0.08)",
    borderColor: "rgba(92, 184, 112, 0.25)",
  },
  tensionsCard: {
    backgroundColor: "rgba(201, 169, 110, 0.08)",
    borderColor: "rgba(201, 169, 110, 0.25)",
  },
  tintTitle: {
    fontSize: FONT.body,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  tintItem: {
    fontSize: FONT.small,
    color: COLORS.success,
    lineHeight: 20,
    marginBottom: SPACING.xs,
  },
  tensionItem: {
    color: COLORS.gold,
  },

  // Summary
  summaryCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  summaryLabel: {
    fontSize: FONT.small,
    fontWeight: "600",
    color: COLORS.primary,
    marginBottom: SPACING.xs,
    letterSpacing: 0.5,
  },
  summaryText: {
    fontSize: FONT.body,
    color: COLORS.text,
    lineHeight: 24,
  },

  // Actions
  actions: {
    gap: SPACING.sm,
  },
  ctaButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: "center",
  },
  ctaText: {
    color: COLORS.text,
    fontSize: FONT.body,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: SPACING.md,
    alignItems: "center",
  },
  secondaryText: {
    color: COLORS.textMuted,
    fontSize: FONT.body,
    fontWeight: "500",
  },
});
