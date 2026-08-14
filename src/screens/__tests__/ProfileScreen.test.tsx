import React from "react";
import { render, screen, waitFor } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { calculateNumerology, zodiacSign } from "../../engine/numerology";
import ProfileScreen from "../ProfileScreen";

const profile = {
  uid: "me",
  name: "Numera",
  surname: "Match",
  email: "sen@numeramatch.app",
  birth: { day: 14, month: 8, year: 1990 },
  zodiac: zodiacSign({ day: 14, month: 8, year: 1990 }),
  numerology: calculateNumerology("Numera", "Match", { day: 14, month: 8, year: 1990 }),
  premium: false,
};

describe("ProfileScreen", () => {
  test("profil bilgileri ve sayı haritası görünür", async () => {
    await AsyncStorage.setItem("nm_user", JSON.stringify(profile));
    await render(<ProfileScreen onLogout={jest.fn()} onOpenPremium={jest.fn()} onDeleteAccount={jest.fn()} />);

    await waitFor(() => expect(screen.getByText("✦ Profil")).toBeTruthy());
    expect(screen.getByText("Numera Match")).toBeTruthy();
    expect(screen.getByText(/Aslan burcu · 14.8.1990/)).toBeTruthy();
    expect(screen.getByText("Sayı Haritanız")).toBeTruthy();
  });
});