import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";
import { mockBackend, Person } from "../services/mock";
import { computeCompatibility, CompatibilityResult, ZODIAC_ELEMENTS } from "../engine/numerology";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const CARD_W = SCREEN_W - SPACING.lg * 2;
const CARD_H = Math.min(SCREEN_H * 0.78, 640);
const SWIPE_THRESHOLD = 100;
const MAX_ROTATION = 8;

const AVATAR_GRADIENT_COLORS = [
  ["#3D1F6D", "#6B3FA0", "#9B6FD0"],
  ["#1F3D6D", "#3F6BA0", "#6F9BD0"],
  ["#6D1F3D", "#A03F6B", "#D06F9B"],
  ["#1F6D3D", "#3FA06B", "#6FD09B"],
  ["#6D3D1F", "#A06B3F", "#D09B6F"],
  ["#3D1F6D", "#5C2D91", "#7B4FB5"],
];

const INTENT_LABELS: Record<string, string> = {
  ciddi: "Ciddi İlişki",
  tanismak: "Tanışmak İstiyorum",
  arkadaslik: "Arkadaşlık",
  macera: "Macera Arayan",
};

function getGradientColors(uid: string): readonly string[] {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) hash = (hash * 31 + uid.charCodeAt(i)) % 997;
  return AVATAR_GRADIENT_COLORS[hash % AVATAR_GRADIENT_COLORS.length];
}

interface EnrichedCandidate {
  person: Person;
  compatibility: CompatibilityResult;
}

interface Props {
  onMatch: (name: string, score: number) => void;
}

export default function DiscoverScreen({ onMatch }: Props) {
  const [candidates, setCandidates] = useState<EnrichedCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedUid, setExpandedUid] = useState<string | null>(null);
  const [compatExpandedUid, setCompatExpandedUid] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await mockBackend.getCandidates(10);
    const enriched: EnrichedCandidate[] = list.map((person) => ({
      person,
      compatibility: computeCompatibility(
        "Numera", "Match", { day: 14, month: 8, year: 1990 },
        person.name, person.surname, person.birth
      ),
    }));
    setCandidates(enriched);
    setActiveIndex(0);
    setExpandedUid(null);
    setCompatExpandedUid(null);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleLike = useCallback(async (uid: string) => {
    setCandidates((prev) => prev.filter((c) => c.person.uid !== uid));
    setExpandedUid(null);
    setCompatExpandedUid(null);
    const score = await mockBackend.like(uid);
    if (score !== null) {
      const found = candidates.find((c) => c.person.uid === uid);
      const fullName = found ? `${found.person.name} ${found.person.surname}` : "";
      onMatch(fullName, score);
    }
  }, [candidates, onMatch]);

  const handlePass = useCallback(async (uid: string) => {
    setCandidates((prev) => prev.filter((c) => c.person.uid !== uid));
    setExpandedUid(null);
    setCompatExpandedUid(null);
    await mockBackend.pass(uid);
  }, []);

  const handleExpand = useCallback((uid: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedUid((prev) => (prev === uid ? null : uid));
    setCompatExpandedUid(null);
  }, []);

  const handleCompatExpand = useCallback((uid: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setCompatExpandedUid((prev) => (prev === uid ? null : uid));
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (candidates.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>✦</Text>
          <Text style={styles.emptyTitle}>Keşif listesi boşaldı</Text>
          <Text style={styles.emptySub}>
            Yeni adaylar için biraz bekle veya listeyi yenile.
          </Text>
          <TouchableOpacity style={styles.reloadBtn} onPress={load} activeOpacity={0.8}>
            <Text style={styles.reloadText}>Yenile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const current = candidates[activeIndex];
  const next = candidates[activeIndex + 1];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.logo}>✦ Keşif</Text>
      </View>

      <View style={styles.cardArea}>
        {next && (
          <View style={[styles.card, styles.cardBehind]}>
            <CardContent
              enriched={next}
              expanded={false}
              compatExpanded={false}
              onExpand={() => {}}
              onCompatExpand={() => {}}
              isBehind
            />
          </View>
        )}

        {current && (
          <SwipeCard
            key={current.person.uid}
            enriched={current}
            expanded={expandedUid === current.person.uid}
            compatExpanded={compatExpandedUid === current.person.uid}
            onExpand={handleExpand}
            onCompatExpand={handleCompatExpand}
            onLike={handleLike}
            onPass={handlePass}
            onSwipeComplete={(direction) => {
              if (direction === "right") handleLike(current.person.uid);
              else handlePass(current.person.uid);
            }}
          />
        )}
      </View>

      {current && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.passBtn]}
            onPress={() => handlePass(current.person.uid)}
            activeOpacity={0.7}
          >
            <Text style={styles.passIcon}>✕</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.expandBtn]}
            onPress={() => handleExpand(current.person.uid)}
            activeOpacity={0.7}
          >
            <Text style={styles.expandIcon}>⌄</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.likeBtn]}
            onPress={() => handleLike(current.person.uid)}
            activeOpacity={0.7}
          >
            <Text style={styles.likeIcon}>♥</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

// ─── Swipe Card ────────────────────────────────────────────────────────────────

function SwipeCard({
  enriched,
  expanded,
  compatExpanded,
  onExpand,
  onCompatExpand,
  onLike,
  onPass,
  onSwipeComplete,
}: {
  enriched: EnrichedCandidate;
  expanded: boolean;
  compatExpanded: boolean;
  onExpand: (uid: string) => void;
  onCompatExpand: (uid: string) => void;
  onLike: (uid: string) => void;
  onPass: (uid: string) => void;
  onSwipeComplete: (direction: "left" | "right") => void;
}) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const ready = useSharedValue(true);

  const gesture = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .onUpdate((e) => {
      if (!ready.value) return;
      translateX.value = e.translationX;
      translateY.value = e.translationY * 0.3;
    })
    .onEnd((e) => {
      if (!ready.value) return;
      if (e.translationX > SWIPE_THRESHOLD) {
        ready.value = false;
        translateX.value = withTiming(SCREEN_W + 200, { duration: 250 }, () => {
          runOnJS(onSwipeComplete)("right");
        });
      } else if (e.translationX < -SWIPE_THRESHOLD) {
        ready.value = false;
        translateX.value = withTiming(-SCREEN_W - 200, { duration: 250 }, () => {
          runOnJS(onSwipeComplete)("left");
        });
      } else {
        translateX.value = withSpring(0, { damping: 15, stiffness: 180 });
        translateY.value = withSpring(0, { damping: 15, stiffness: 180 });
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_W, 0, SCREEN_W],
      [-MAX_ROTATION, 0, MAX_ROTATION],
      Extrapolation.CLAMP
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const likeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));

  const passOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.card, cardStyle]}>
        <Animated.View style={[styles.swipeLabel, styles.likeLabel, likeOpacity]}>
          <Text style={styles.likeLabelText}>BEĞEN</Text>
        </Animated.View>
        <Animated.View style={[styles.swipeLabel, styles.passLabel, passOpacity]}>
          <Text style={styles.passLabelText}>GEÇ</Text>
        </Animated.View>

        <CardContent
          enriched={enriched}
          expanded={expanded}
          compatExpanded={compatExpanded}
          onExpand={onExpand}
          onCompatExpand={onCompatExpand}
        />
      </Animated.View>
    </GestureDetector>
  );
}

// ─── Card Content ──────────────────────────────────────────────────────────────

function CardContent({
  enriched,
  expanded,
  compatExpanded,
  onExpand,
  onCompatExpand,
  isBehind = false,
}: {
  enriched: EnrichedCandidate;
  expanded: boolean;
  compatExpanded: boolean;
  onExpand: (uid: string) => void;
  onCompatExpand: (uid: string) => void;
  isBehind?: boolean;
}) {
  const { person, compatibility } = enriched;
  const initials = `${person.name[0]}${person.surname[0]}`;
  const gradColors = getGradientColors(person.uid);
  const scoreColor =
    compatibility.score >= 75
      ? COLORS.success
      : compatibility.score >= 50
      ? COLORS.gold
      : COLORS.danger;

  const element = ZODIAC_ELEMENTS[person.zodiac] ?? "";
  const elementIcon =
    element === "fire" ? "🔥" : element === "water" ? "💧" : element === "air" ? "🌬" : "🌍";

  return (
    <View style={styles.cardInner}>
      {/* ─── LEVEL 1: Avatar ─── */}
      <View style={styles.avatarContainer}>
        <View style={[styles.avatarBg, { backgroundColor: gradColors[0] }]}>
          <View style={[styles.avatarOverlay, { backgroundColor: gradColors[1] }]} />
          <View style={[styles.avatarShine, { backgroundColor: gradColors[2] }]} />
          <Text style={styles.avatarInitials}>{initials}</Text>
        </View>

        {/* Score badge floating on avatar */}
        <View style={[styles.scoreBadge, { backgroundColor: scoreColor + "22", borderColor: scoreColor + "55" }]}>
          <Text style={[styles.scoreText, { color: scoreColor }]}>%{compatibility.score}</Text>
          <Text style={styles.scoreLabel}>Uyum</Text>
        </View>
      </View>

      {/* ─── LEVEL 1: Info ─── */}
      <View style={styles.infoSection}>
        <View style={styles.nameRow}>
          <Text style={styles.nameText} numberOfLines={1}>
            {person.name}, {person.age}
          </Text>
          {person.premium && <Text style={styles.premiumBadge}>✦</Text>}
        </View>

        <View style={styles.metaRow}>
          <MetaPill icon="📍" text={person.distance} />
          <MetaPill icon={elementIcon} text={`${person.zodiac}`} />
          <MetaPill icon="💫" text={INTENT_LABELS["ciddi"]} />
        </View>
      </View>

      {/* ─── LEVEL 2: Expanded numerology ─── */}
      {expanded && !isBehind && (
        <View style={styles.level2}>
          <View style={styles.divider} />

          <View style={styles.domainRow}>
            <DomainChip
              label="Pisagor"
              score={compatibility.pythagorean.scaled}
              detail={`YY:${person.numerology.yasamYolu} İfade:${person.numerology.pisagor}`}
            />
            <DomainChip
              label="Keldani"
              score={compatibility.chaldean.scaled}
              detail={`Kök:${person.numerology.keldani}`}
            />
            <DomainChip
              label="Burç"
              score={compatibility.astrology.scaled}
              detail={person.zodiac}
            />
          </View>

          <TouchableOpacity
            style={styles.compatToggle}
            onPress={() => onCompatExpand(person.uid)}
            activeOpacity={0.7}
          >
            <Text style={styles.compatToggleText}>
              {compatExpanded ? "Detayı Gizle" : "Uyum Detayını Gör"}
            </Text>
            <Text style={styles.compatToggleArrow}>{compatExpanded ? "⌃" : "⌄"}</Text>
          </TouchableOpacity>

          {/* ─── LEVEL 3: Compatibility detail ─── */}
          {compatExpanded && (
            <View style={styles.level3}>
              <View style={styles.divider} />

              <Text style={styles.sectionTitle}>Güçlü Yanlar</Text>
              {compatibility.explanation.strengths.map((s, i) => (
                <Text key={`s-${i}`} style={styles.strengthText}>✓ {s}</Text>
              ))}

              <Text style={[styles.sectionTitle, { marginTop: SPACING.sm }]}>Gerilim Alanları</Text>
              {compatibility.explanation.tensions.map((t, i) => (
                <Text key={`t-${i}`} style={styles.tensionText}>△ {t}</Text>
              ))}

              <View style={[styles.summaryBox, { borderColor: scoreColor + "44" }]}>
                <Text style={styles.summaryText}>{compatibility.explanation.summary}</Text>
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// ─── Small Components ──────────────────────────────────────────────────────────

function MetaPill({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.metaPill}>
      <Text style={styles.metaPillIcon}>{icon}</Text>
      <Text style={styles.metaPillText}>{text}</Text>
    </View>
  );
}

function DomainChip({ label, score, detail }: { label: string; score: number; detail: string }) {
  const color = score >= 75 ? COLORS.success : score >= 50 ? COLORS.gold : COLORS.textMuted;
  return (
    <View style={styles.domainChip}>
      <Text style={[styles.domainScore, { color }]}>{score}</Text>
      <Text style={styles.domainLabel}>{label}</Text>
      <Text style={styles.domainDetail}>{detail}</Text>
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  logo: {
    color: COLORS.gold,
    fontSize: FONT.heading,
    fontWeight: "700",
    letterSpacing: 1,
  },

  // ─── Card ───
  cardArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    position: "absolute",
    width: CARD_W,
    height: CARD_H,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  cardBehind: {
    top: 8,
    transform: [{ scale: 0.96 }],
    opacity: 0.6,
  },
  cardInner: {
    flex: 1,
  },

  // ─── Swipe labels ───
  swipeLabel: {
    position: "absolute",
    top: 40,
    zIndex: 20,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
  },
  likeLabel: {
    right: SPACING.lg,
    borderColor: COLORS.success,
    backgroundColor: COLORS.success + "18",
  },
  passLabel: {
    left: SPACING.lg,
    borderColor: COLORS.danger,
    backgroundColor: COLORS.danger + "18",
  },
  likeLabelText: {
    color: COLORS.success,
    fontSize: FONT.heading,
    fontWeight: "800",
    letterSpacing: 2,
  },
  passLabelText: {
    color: COLORS.danger,
    fontSize: FONT.heading,
    fontWeight: "800",
    letterSpacing: 2,
  },

  // ─── Avatar ───
  avatarContainer: {
    width: "100%",
    height: CARD_H * 0.58,
    position: "relative",
  },
  avatarBg: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.5,
  },
  avatarShine: {
    position: "absolute",
    top: 0,
    right: 0,
    width: "50%",
    height: "50%",
    opacity: 0.25,
    borderBottomLeftRadius: 120,
  },
  avatarInitials: {
    fontSize: 72,
    fontWeight: "800",
    color: "rgba(255,255,255,0.85)",
    letterSpacing: 4,
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
  scoreBadge: {
    position: "absolute",
    bottom: SPACING.md,
    right: SPACING.md,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    alignItems: "center",
  },
  scoreText: {
    fontSize: FONT.heading,
    fontWeight: "800",
  },
  scoreLabel: {
    fontSize: FONT.tiny,
    color: COLORS.textMuted,
    fontWeight: "500",
    marginTop: -2,
  },

  // ─── Info section ───
  infoSection: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  nameText: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: "700",
    flex: 1,
  },
  premiumBadge: {
    color: COLORS.gold,
    fontSize: 18,
  },
  metaRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.sm,
    flexWrap: "wrap",
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bgCard2,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 1,
    gap: 4,
  },
  metaPillIcon: {
    fontSize: 12,
  },
  metaPillText: {
    color: COLORS.textMuted,
    fontSize: FONT.small,
  },

  // ─── Level 2 ───
  level2: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  domainRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    justifyContent: "space-between",
  },
  domainChip: {
    flex: 1,
    backgroundColor: COLORS.bgCard2,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm + 2,
    alignItems: "center",
  },
  domainScore: {
    fontSize: 20,
    fontWeight: "800",
  },
  domainLabel: {
    color: COLORS.textMuted,
    fontSize: FONT.tiny,
    fontWeight: "500",
    marginTop: 2,
  },
  domainDetail: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
    opacity: 0.7,
  },
  compatToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: SPACING.md,
    gap: SPACING.xs,
  },
  compatToggleText: {
    color: COLORS.primary,
    fontSize: FONT.small,
    fontWeight: "600",
  },
  compatToggleArrow: {
    color: COLORS.primary,
    fontSize: FONT.small,
  },

  // ─── Level 3 ───
  level3: {
    paddingBottom: SPACING.sm,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT.small,
    fontWeight: "700",
    marginBottom: SPACING.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  strengthText: {
    color: COLORS.success,
    fontSize: FONT.small,
    lineHeight: 20,
    marginBottom: 2,
  },
  tensionText: {
    color: COLORS.accent,
    fontSize: FONT.small,
    lineHeight: 20,
    marginBottom: 2,
  },
  summaryBox: {
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.bgCard2,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  summaryText: {
    color: COLORS.text,
    fontSize: FONT.small,
    lineHeight: 20,
    textAlign: "center",
  },

  // ─── Actions ───
  actions: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: SPACING.xl,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  actionBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  passBtn: {
    borderColor: COLORS.danger + "66",
    backgroundColor: COLORS.danger + "15",
  },
  passIcon: {
    color: COLORS.danger,
    fontSize: 24,
    fontWeight: "300",
  },
  expandBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bgCard2,
  },
  expandIcon: {
    color: COLORS.textMuted,
    fontSize: 20,
  },
  likeBtn: {
    borderColor: COLORS.success + "66",
    backgroundColor: COLORS.success + "15",
  },
  likeIcon: {
    color: COLORS.success,
    fontSize: 26,
  },

  // ─── Empty state ───
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xl,
  },
  emptyIcon: {
    fontSize: 56,
    color: COLORS.gold,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: FONT.heading,
    fontWeight: "700",
    textAlign: "center",
  },
  emptySub: {
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: SPACING.sm,
    fontSize: FONT.body,
    lineHeight: 22,
  },
  reloadBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    marginTop: SPACING.lg,
  },
  reloadText: {
    color: "#1A1030",
    fontWeight: "700",
    fontSize: FONT.body,
  },
});
