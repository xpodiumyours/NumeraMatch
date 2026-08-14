import React from "react";
import { render, screen, waitFor } from "@testing-library/react-native";
import App from "../../App";

describe("App", () => {
  test("demo modda onboarding ekranıyla açılır", async () => {
    await render(<App />);

    await waitFor(() => expect(screen.getByText("Sayılarımı Hesapla")).toBeTruthy());
  });
});