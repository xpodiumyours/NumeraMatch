import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react-native";
import PremiumScreen from "../PremiumScreen";

describe("PremiumScreen", () => {
  test("premium içeriği görünür ve satın alım demo modda çalışır", async () => {
    global.alert = jest.fn();
    const onBack = jest.fn();
    await render(<PremiumScreen onBack={onBack} />);

    expect(screen.getByText("NumeraMatch Premium")).toBeTruthy();
    expect(screen.getByText("₺99,99")).toBeTruthy();
    expect(screen.getByText("Demo mod: satın alım simüle edilir")).toBeTruthy();

    await fireEvent.press(screen.getByText("Premium'a Geç"));
    await waitFor(() => expect(onBack).toHaveBeenCalled());
  });
});