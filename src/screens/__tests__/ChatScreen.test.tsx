import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { calculateNumerology } from "../../engine/numerology";
import { Match } from "../../services/mock";
import ChatScreen from "../ChatScreen";

const match: Match = {
  id: "m_test",
  person: {
    uid: "mock-0",
    name: "Elif",
    surname: "Yılmaz",
    age: 30,
    birth: { day: 1, month: 1, year: 1996 },
    bio: "Kahve, kitap ve uzun sohbetler.",
    zodiac: "Aslan",
    numerology: calculateNumerology("Elif", "Yılmaz", { day: 1, month: 1, year: 1996 }),
    photos: [],
    premium: false,
    distance: "5 km",
    daily: "",
  },
  score: 87,
  note: "Sayılarınız güçlü bir uyum gösteriyor.",
  chat: [{ id: "1", from: "mock-0", text: "Merhaba! Sayılarımız konuşsun bakalım.", at: 0 }],
};

describe("ChatScreen", () => {
  test("eşleşme bilgileri ve mesajlar görünür", async () => {
    await render(<ChatScreen match={match} onBack={jest.fn()} />);

    expect(screen.getByText("Elif Yılmaz")).toBeTruthy();
    expect(screen.getByText(/Uyum %87/)).toBeTruthy();
    expect(screen.getByText("Merhaba! Sayılarımız konuşsun bakalım.")).toBeTruthy();
  });

  test("mesaj gönderilir ve listede görünür", async () => {
    await AsyncStorage.setItem("nm_matches", JSON.stringify([match]));
    await render(<ChatScreen match={match} onBack={jest.fn()} />);

    await fireEvent.changeText(screen.getByPlaceholderText("Mesajınızı yazın..."), "Selam Elif!");
    await fireEvent.press(screen.getByText("➤"));

    await waitFor(() => expect(screen.getByText("Selam Elif!")).toBeTruthy());
  });
});