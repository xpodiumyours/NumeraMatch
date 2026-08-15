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
  test("profil bilgileri görünür", async () => {
    await AsyncStorage.setItem("nm_user", JSON.stringify(profile));
    await render(<ProfileScreen onLogout={jest.fn()} onOpenPremium={jest.fn()} onDeleteAccount={jest.fn()} />);

    await waitFor(() => expect(screen.getByText("Numera Match")).toBeTruthy());
    expect(screen.getByText("NumeraMatch Kimliğin")).toBeTruthy();
  });
});
