import React from "react";
import { render, screen } from "@testing-library/react-native";
import OnboardingScreen from "../OnboardingScreen";

describe("OnboardingScreen", () => {
  test("welcome screen shows brand and CTA", async () => {
    await render(<OnboardingScreen onDone={jest.fn()} />);
    expect(screen.getByText("NumeraMatch")).toBeTruthy();
    expect(screen.getByText("Keşfe Başla")).toBeTruthy();
  });

  test("welcome has tagline", async () => {
    await render(<OnboardingScreen onDone={jest.fn()} />);
    expect(screen.getByText(/ritimleriniz ve uyumunuz/)).toBeTruthy();
  });
});
