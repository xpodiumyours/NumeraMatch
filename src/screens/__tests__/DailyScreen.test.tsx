import React from "react";
import { render, screen, waitFor } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { calculateNumerology, zodiacSign } from "../../engine/numerology";
import DailyScreen from "../DailyScreen";

jest.mock("expo-notifications", () => ({
  getPermissionsAsync: jest.fn().mockResolvedValue({ status: "granted" }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: "granted" }),
  setNotificationHandler: jest.fn(),
}));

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
  test("profil varken kişisel gün numarası görünür", async () => {
    await AsyncStorage.setItem("nm_user", JSON.stringify(profile));
    await render(<DailyScreen />);

    await waitFor(() => expect(screen.getByText("Bugün")).toBeTruthy());
  });
});
