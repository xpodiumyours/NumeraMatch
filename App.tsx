import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { COLORS } from "./src/theme";
import { mockBackend, Match } from "./src/services/mock";
import OnboardingScreen from "./src/screens/OnboardingScreen";
import DiscoverScreen from "./src/screens/DiscoverScreen";
import MatchesScreen from "./src/screens/MatchesScreen";
import ChatScreen from "./src/screens/ChatScreen";
import DailyScreen from "./src/screens/DailyScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import PremiumScreen from "./src/screens/PremiumScreen";
import MatchModal from "./src/components/MatchModal";
import {
  configureNotificationHandler,
  ensureAndroidChannel,
  requestPermissionIfNeeded,
  scheduleDailyForProfile,
} from "./src/services/notifications";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const StarIcon = ({ color }: { color: string }) => (
  <Text style={{ color, fontSize: 18 }}>✦</Text>
);

function MainTabs({
  onOpenChat,
  onOpenPremium,
  onMatch,
  onLogout,
  onDeleteAccount,
}: {
  onOpenChat: (m: Match) => void;
  onOpenPremium: () => void;
  onMatch: (name: string, score: number) => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
}) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: COLORS.bgCard, borderTopColor: COLORS.border },
        tabBarActiveTintColor: COLORS.gold,
        tabBarInactiveTintColor: COLORS.textMuted,
      }}
    >
      <Tab.Screen name="Günlük" options={{ tabBarLabel: "Günlük", tabBarIcon: StarIcon }}>
        {() => <DailyScreen />}
      </Tab.Screen>
      <Tab.Screen name="Keşif" options={{ tabBarLabel: "Keşif", tabBarIcon: StarIcon }}>
        {() => <DiscoverScreen onMatch={onMatch} />}
      </Tab.Screen>
      <Tab.Screen name="Eşleşmeler" options={{ tabBarLabel: "Eşleşmeler", tabBarIcon: StarIcon }}>
        {() => <MatchesScreen onOpenChat={onOpenChat} />}
      </Tab.Screen>
       <Tab.Screen name="Profil" options={{ tabBarLabel: "Profil", tabBarIcon: StarIcon }}>
        {() => (
          <ProfileScreen
            onOpenPremium={onOpenPremium}
            onDeleteAccount={onDeleteAccount}
            onLogout={onLogout}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.bg,
    card: COLORS.bgCard,
    text: COLORS.text,
    border: COLORS.border,
    primary: COLORS.primary,
  },
};

export default function App() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [matchName, setMatchName] = useState("");
  const [matchScore, setMatchScore] = useState(0);
  const [matchVisible, setMatchVisible] = useState(false);
  const [activeChat, setActiveChat] = useState<Match | null>(null);
  const [premiumOpen, setPremiumOpen] = useState(false);

  useEffect(() => {
    mockBackend.getProfile().then((p) => setAuthed(Boolean(p)));
  }, []);

  useEffect(() => {
    configureNotificationHandler();
  }, []);

  useEffect(() => {
    if (!authed) return;
    (async () => {
      try {
        await ensureAndroidChannel();
        const granted = await requestPermissionIfNeeded();
        if (!granted) return;
        const profile = await mockBackend.getProfile();
        if (profile) await scheduleDailyForProfile(profile);
      } catch {
        // Bildirim zorunlu değil; sessizce geç
      }
    })();
  }, [authed]);

  const handleMatch = (name: string, score: number) => {
    setMatchName(name);
    setMatchScore(score);
    setMatchVisible(true);
  };

  if (authed === null) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={{ flex: 1, backgroundColor: COLORS.bg, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator size="large" color={COLORS.gold} />
        </View>
      </GestureHandlerRootView>
    );
  }

  if (activeChat) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <ChatScreen match={activeChat} onBack={() => setActiveChat(null)} />
          <StatusBar style="light" />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer theme={navTheme}>
          {authed ? (
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Main">
                {() => (
                  <>
                    <MainTabs
                      onOpenChat={setActiveChat}
                      onOpenPremium={() => setPremiumOpen(true)}
                      onMatch={handleMatch}
                      onLogout={() => mockBackend.logout().then(() => setAuthed(false))}
                      onDeleteAccount={() => mockBackend.logout().then(() => setAuthed(false))}
                    />
                    <MatchModal
                      visible={matchVisible}
                      name={matchName}
                      score={matchScore}
                      onClose={() => setMatchVisible(false)}
                      onChat={() => setMatchVisible(false)}
                    />
                  </>
                )}
              </Stack.Screen>
              {premiumOpen && (
                <Stack.Screen name="Premium">
                  {() => <PremiumScreen onBack={() => setPremiumOpen(false)} />}
                </Stack.Screen>
              )}
            </Stack.Navigator>
          ) : (
            <OnboardingScreen onDone={() => setAuthed(true)} />
          )}
        </NavigationContainer>
        <StatusBar style="light" />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}