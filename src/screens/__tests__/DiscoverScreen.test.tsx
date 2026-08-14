import React from "react";
import { render, screen, waitFor } from "@testing-library/react-native";
import DiscoverScreen from "../DiscoverScreen";

const CANDIDATE_NAMES = /Elif|Zeynep|Mert|Deniz|Selim|Ece|Kaan|Leyla|Baran|Selin|Emre|Nil|Ozan|Derya|Kerem|Aylin/;

describe("DiscoverScreen", () => {
  test("adaylar yüklenir ve ilk kart görünür", async () => {
    await render(<DiscoverScreen onMatch={jest.fn()} />);

    await waitFor(() => expect(screen.getByText("✦ Keşif")).toBeTruthy());
    expect(screen.getByText(/Kaydır → sağa beğen, sola geç/)).toBeTruthy();
    expect(screen.getByText(CANDIDATE_NAMES)).toBeTruthy();
  });
});