import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING, RADIUS, FONT } from "../theme";
import { mockBackend, Match } from "../services/mock";

interface Props {
  match: Match;
  onBack: () => void;
}

export default function ChatScreen({ match, onBack }: Props) {
  const [messages, setMessages] = useState(match.chat);
  const [text, setText] = useState("");
  const listRef = useRef<FlatList>(null);

  const send = async () => {
    if (!text.trim()) return;
    const trimmedText = text.trim();
    setText("");
    await mockBackend.sendMessage(match.id, trimmedText);
    setMessages((m) => [...m, { id: String(Date.now()), from: "me", text: trimmedText, at: Date.now() }]);
  };

  useEffect(() => {
    listRef.current?.scrollToEnd({ animated: true });
  }, [messages.length]);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack}>
            <Text style={styles.back}>‹</Text>
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.name}>
              {match.person.name} {match.person.surname}
            </Text>
            <Text style={styles.score}>Uyum %{match.score} · {match.person.zodiac}</Text>
          </View>
        </View>

        <View style={styles.noteBox}>
          <Text style={styles.noteText}>✦ {match.note}</Text>
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m, i) => `${m.id}-${i}`}
          contentContainerStyle={styles.messages}
          renderItem={({ item }) => {
            const mine = item.from === "me";
            return (
              <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
                <Text style={mine ? styles.bubbleTextMine : styles.bubbleTextTheirs}>{item.text}</Text>
              </View>
            );
          }}
        />

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Mesajınızı yazın..."
            placeholderTextColor={COLORS.textMuted}
            multiline
          />
          <TouchableOpacity style={styles.sendBtn} onPress={send}>
            <Text style={styles.sendText}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  back: { color: COLORS.primary, fontSize: 34, marginRight: SPACING.md, marginTop: -4 },
  headerInfo: { flex: 1 },
  name: { color: COLORS.text, fontSize: FONT.body, fontWeight: "700" },
  score: { color: COLORS.accent, fontSize: FONT.tiny, marginTop: 2 },
  noteBox: {
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    padding: SPACING.md,
  },
  noteText: { color: COLORS.textMuted, fontSize: FONT.small, lineHeight: 19, fontStyle: "italic" },
  messages: { padding: SPACING.md, flexGrow: 1 },
  bubble: {
    maxWidth: "78%",
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  bubbleMine: { alignSelf: "flex-end", backgroundColor: COLORS.primary },
  bubbleTheirs: { alignSelf: "flex-start", backgroundColor: COLORS.bgCard2 },
  bubbleTextMine: { color: "#1A1030" },
  bubbleTextTheirs: { color: COLORS.text },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    color: COLORS.text,
    padding: SPACING.md,
    maxHeight: 100,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  sendText: { color: "#1A1030", fontSize: 18 },
});