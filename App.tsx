import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, Text, View } from "react-native";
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
  onMatch: (name: string, matchId: string) => void;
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
        {() => <DailyScreen onOpenPremium={onOpenPremium} />}
      </Tab.Screen>
      <Tab.Screen name="Keşif" options={{ tabBarLabel: "Keşif", tabBarIcon: StarIcon }}>
        {(props) => <DiscoverScreen {...props} onMatch={onMatch} />}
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
  const [matchId, setMatchId] = useState<string | undefined>(undefined);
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

  const handleMatch = (name: string, id: string) => {
    setMatchName(name);
    setMatchId(id);
    setMatchVisible(true);
  };

  const handleMatchChat = () => {
    setMatchVisible(false);
    // Eşleşme ID'si ile sohbet ekranını açmak için activeChat'i ayarla
    if (matchId) {
      mockBackend.getMatches().then((matches) => {
        const match = matches.find((m) => m.id === matchId);
        if (match) setActiveChat(match);
      });
    }
  };

  if (authed === null) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </View>
    );
  }

  if (activeChat) {
    return (
      <SafeAreaProvider>
        <ChatScreen match={activeChat} onBack={() => setActiveChat(null)} />
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  return (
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
                    onClose={() => setMatchVisible(false)}
                    onChat={handleMatchChat}
                    matchId={matchId}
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
  );
}