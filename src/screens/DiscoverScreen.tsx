import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  PanResponder,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";
import { mockBackend, Person } from "../services/mock";

const { width } = Dimensions.get("window");

interface Props {
  onMatch: (name: string) => void;
}

export default function DiscoverScreen({ onMatch }: Props) {
  const [candidates, setCandidates] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const list = await mockBackend.getCandidates(10);
    setCandidates(list);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleLike = async (uid: string) => {
    setCandidates((c) => c.filter((x) => x.uid !== uid));
    const matched = await mockBackend.like(uid);
    if (matched) {
      const person = candidates.find((x) => x.uid === uid);
      onMatch(person ? `${person.name} ${person.surname}` : "");
    }
  };

  const handlePass = async (uid: string) => {
    setCandidates((c) => c.filter((x) => x.uid !== uid));
    await mockBackend.pass(uid);
  };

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
        <Text style={styles.emptyStar}>✦</Text>
        <Text style={styles.emptyTitle}>Yıldızlar birbirine yakınlaşıyor...</Text>
        <Text style={styles.emptySub}>Yeni adaylar geliyor. Birazdan tekrar dene.</Text>
        <TouchableOpacity style={styles.reloadBtn} onPress={load}>
          <Text style={styles.reloadText}>Yenile</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>✦ Keşif</Text>
      </View>

      {candidates.slice(0, 1).map((person) => (
        <SwipeCard key={person.uid} person={person} onLike={handleLike} onPass={handlePass} />
      ))}

      <View style={styles.bottomInfo}>
        <Text style={styles.hint}>Kaydır → sağa beğen, sola geç</Text>
      </View>
    </SafeAreaView>
  );
}

function SwipeCard({
  person,
  onLike,
  onPass,
}: {
  person: Person;
  onLike: (uid: string) => void;
  onPass: (uid: string) => void;
}) {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => {
        translateX.setValue(g.dx);
        translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dx > 110) {
          Animated.timing(translateX, { toValue: width + 100, duration: 200, useNativeDriver: true }).start(() =>
            onLike(person.uid)
          );
        } else if (g.dx < -110) {
          Animated.timing(translateX, { toValue: -width - 100, duration: 200, useNativeDriver: true }).start(() =>
            onPass(person.uid)
          );
        } else {
          Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
          Animated.spring(translateY, { toValue: 0, useNativeDriver: true }).start();
        }
      },
    })
  ).current;

  const rotate = translateX.interpolate({
    inputRange: [-width, 0, width],
    outputRange: ["-12deg", "0deg", "12deg"],
  });

  return (
    <Animated.View
      {...pan.panHandlers}
      style={[styles.card, { transform: [{ translateX }, { translateY }, { rotate }] }]}
    >
      <View style={styles.cardBody}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {person.name[0]}
            {person.surname[0]}
          </Text>
        </View>
        <Text style={styles.name}>
          {person.name} {person.surname}, {person.age}
        </Text>
        <Text style={styles.zodiac}>
          {person.zodiac} · {person.distance} · {person.premium ? "✦ Premium" : ""}
        </Text>
        <Text style={styles.bio}>{person.bio}</Text>

        <View style={styles.nums}>
          <NumPill label="Yaşam Yolu" value={person.numerology.yasamYolu} />
          <NumPill label="Pisagor" value={person.numerology.pisagor} />
          <NumPill label="Keldani" value={person.numerology.keldani} />
          <NumPill label="Kader" value={person.numerology.kader} />
        </View>
      </View>
    </Animated.View>
  );
}

function NumPill({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillValue}>{value}</Text>
      <Text style={styles.pillLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, alignItems: "center", justifyContent: "center" },
  header: {
    position: "absolute",
    top: SPACING.lg,
    left: SPACING.lg,
    right: SPACING.lg,
    zIndex: 10,
  },
  logo: { color: COLORS.gold, fontSize: FONT.heading, fontWeight: "700", letterSpacing: 1 },
  card: {
    width: width - SPACING.lg * 2,
    maxHeight: 520,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    position: "absolute",
    top: 90,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  cardBody: { flex: 1 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.bgCard2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignSelf: "center",
    marginBottom: SPACING.md,
  },
  avatarText: { color: COLORS.primary, fontSize: 30, fontWeight: "700" },
  name: { color: COLORS.text, fontSize: 22, fontWeight: "700", textAlign: "center" },
  zodiac: { color: COLORS.accent, fontSize: FONT.small, textAlign: "center", marginTop: 4 },
  bio: { color: COLORS.textMuted, fontSize: FONT.body, textAlign: "center", marginVertical: SPACING.md, lineHeight: 21 },
  nums: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm, justifyContent: "center" },
  pill: {
    backgroundColor: COLORS.bgCard2,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    alignItems: "center",
  },
  pillValue: { color: COLORS.gold, fontSize: 18, fontWeight: "700" },
  pillLabel: { color: COLORS.textMuted, fontSize: FONT.tiny },
  bottomInfo: { position: "absolute", bottom: SPACING.lg },
  hint: { color: COLORS.textMuted, fontSize: FONT.small },
  emptyStar: { fontSize: 48, color: COLORS.gold, textAlign: "center", marginBottom: SPACING.sm },
  emptyTitle: { color: COLORS.text, fontSize: FONT.heading, fontWeight: "600", textAlign: "center" },
  emptySub: { color: COLORS.textMuted, textAlign: "center", marginTop: SPACING.sm },
  reloadBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.xl,
  },
  reloadText: { color: "#1A1030", fontWeight: "700" },
});