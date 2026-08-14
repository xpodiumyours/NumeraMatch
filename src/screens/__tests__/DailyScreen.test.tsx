import React from "react";
import { render, screen, waitFor } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { calculateNumerology, zodiacSign } from "../../engine/numerology";
import DailyScreen from "../DailyScreen";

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

describe("DailyScreen", () => {
  test("profil varken günün mesajı görünür", async () => {
    await AsyncStorage.setItem("nm_user", JSON.stringify(profile));
    await render(<DailyScreen onOpenPremium={jest.fn()} />);

    await waitFor(() => expect(screen.getByText("Günün Mesajı")).toBeTruthy());
    expect(screen.getByText(/Bugün ·/)).toBeTruthy();
    expect(screen.getByText("✦ Detaylı Uyum Analizini Aç")).toBeTruthy();
  });
});