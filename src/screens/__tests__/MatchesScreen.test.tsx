import React from "react";
import { render, screen, waitFor } from "@testing-library/react-native";
import MatchesScreen from "../MatchesScreen";

describe("MatchesScreen", () => {
  test("eşleşme yokken boş durum görünür", async () => {
    await render(<MatchesScreen onOpenChat={jest.fn()} />);

    await waitFor(() =>
      expect(screen.getByText(/Henüz eşleşme yok/)).toBeTruthy()
    );
  });
});