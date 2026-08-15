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
  onDiscover?: () => void;
}

export default function MatchesScreen({ onOpenChat, onDiscover }: Props) {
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
      <Text style={styles.header}>Eşleşmeler</Text>
      {matches.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>✦</Text>
          <Text style={styles.emptyTitle}>Henüz eşleşme yok</Text>
          <Text style={styles.emptyDesc}>
            Keşfet ekranında sağa kaydır, sayılarınız buluşsun.
          </Text>
          {onDiscover && (
            <TouchableOpacity style={styles.emptyBtn} onPress={onDiscover}>
              <Text style={styles.emptyBtnText}>Keşfe Dön</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const lastMsg =
              item.chat.length > 0
                ? item.chat[item.chat.length - 1].text
                : undefined;
            return (
              <TouchableOpacity
                style={styles.card}
                onPress={() => onOpenChat(item)}
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {item.person.name[0]}
                    {item.person.surname[0]}
                  </Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={1}>
                    {item.person.name} {item.person.surname}
                  </Text>
                  {lastMsg && (
                    <Text style={styles.lastMsg} numberOfLines={1}>
                      {lastMsg}
                    </Text>
                  )}
                </View>
                <View style={styles.scoreBadge}>
                  <Text style={styles.scoreValue}>{item.score}%</Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    color: COLORS.gold,
    fontSize: FONT.heading,
    fontWeight: "700",
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  list: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.bgCard2,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  avatarText: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: "700",
  },
  info: {
    flex: 1,
  },
  name: {
    color: COLORS.text,
    fontSize: FONT.body,
    fontWeight: "700",
  },
  lastMsg: {
    color: COLORS.textMuted,
    fontSize: FONT.small,
    marginTop: 3,
    opacity: 0.8,
  },
  scoreBadge: {
    backgroundColor: COLORS.bgCard2,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginLeft: SPACING.sm,
  },
  scoreValue: {
    color: COLORS.success,
    fontSize: FONT.small,
    fontWeight: "700",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.xl,
  },
  emptyIcon: {
    fontSize: 48,
    color: COLORS.gold,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: FONT.heading,
    fontWeight: "700",
    marginBottom: SPACING.sm,
  },
  emptyDesc: {
    color: COLORS.textMuted,
    textAlign: "center",
    fontSize: FONT.body,
    lineHeight: 22,
    marginBottom: SPACING.lg,
  },
  emptyBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
  },
  emptyBtnText: {
    color: "#1A1030",
    fontWeight: "700",
    fontSize: FONT.body,
  },
});
