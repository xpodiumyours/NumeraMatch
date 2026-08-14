import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react-native";
import OnboardingScreen from "../OnboardingScreen";

describe("OnboardingScreen", () => {
  async function goToForm() {
    await fireEvent.press(screen.getByTestId("onboarding-age-yes"));
  }

  test("form görünür ve boş submit'te hata gösterir", async () => {
    await render(<OnboardingScreen onDone={jest.fn()} />);
    await goToForm();

    expect(screen.getByText("Sayılarımı Hesapla")).toBeTruthy();
    await fireEvent.press(screen.getByText("Sayılarımı Hesapla"));
    expect(await screen.findByText("Lütfen tüm alanları doğru doldurun.")).toBeTruthy();
  });

  test("geçerli form sonucu hesaplar ve onDone tetiklenir", async () => {
    const onDone = jest.fn();
    await render(<OnboardingScreen onDone={onDone} />);
    await goToForm();

    await fireEvent.changeText(screen.getByPlaceholderText("Örn. Ayşe"), "Ayşe");
    await fireEvent.changeText(screen.getByPlaceholderText("Örn. Yılmaz"), "Yılmaz");
    await fireEvent.changeText(screen.getByPlaceholderText("14"), "14");
    await fireEvent.changeText(screen.getByPlaceholderText("8"), "8");
    await fireEvent.changeText(screen.getByPlaceholderText("1990"), "1990");

    await fireEvent.press(screen.getByText("Sayılarımı Hesapla"));

    expect(await screen.findByText("Kadim Sayın")).toBeTruthy();
    expect(screen.getByText("Yaşam Yolu Numarası")).toBeTruthy();
    expect(screen.getByText("Aslan burcu · Hava elementi · Merkür")).toBeTruthy();

    await fireEvent.press(screen.getByText("Yıldızlara Yolculuk Başlasın"));
    expect(onDone).toHaveBeenCalled();
  });
});