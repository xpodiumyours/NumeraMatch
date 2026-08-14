import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";
import { mockBackend, Match } from "../services/mock";

interface Props {
  onOpenChat: (match: Match) => void;
}

export default function MatchesScreen({ onOpenChat }: Props) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mockBackend.getMatches().then((m) => {
      setMatches(m);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>✦ Eşleşmeler</Text>
      {matches.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyStar}>✧</Text>
          <Text style={styles.emptyText}>
            Henüz eşleşme yok. Keşfet ekranında sağa kaydır; sayılarınız buluşsun.
          </Text>
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => onOpenChat(item)}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {item.person.name[0]}
                  {item.person.surname[0]}
                </Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>
                  {item.person.name} {item.person.surname}
                </Text>
                <Text style={styles.score}>
                  Uyum: <Text style={styles.scoreValue}>{item.score}%</Text> · {item.person.zodiac}
                </Text>
                <Text style={styles.lastMsg} numberOfLines={1}>
                  {item.chat[item.chat.length - 1]?.text}
                </Text>
              </View>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, paddingTop: SPACING.lg },
  title: { color: COLORS.gold, fontSize: FONT.heading, fontWeight: "700", marginHorizontal: SPACING.lg, marginBottom: SPACING.md },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.bgCard2,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  avatarText: { color: COLORS.primary, fontSize: 20, fontWeight: "700" },
  info: { flex: 1 },
  name: { color: COLORS.text, fontSize: FONT.body, fontWeight: "700" },
  score: { color: COLORS.textMuted, fontSize: FONT.small, marginTop: 2 },
  scoreValue: { color: COLORS.success, fontWeight: "700" },
  lastMsg: { color: COLORS.textMuted, fontSize: FONT.small, marginTop: 4, opacity: 0.8 },
  arrow: { color: COLORS.textMuted, fontSize: 28, marginLeft: SPACING.sm },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: SPACING.xl },
  emptyStar: { fontSize: 44, color: COLORS.gold, marginBottom: SPACING.md },
  emptyText: { color: COLORS.textMuted, textAlign: "center", fontSize: FONT.body, lineHeight: 22 },
});