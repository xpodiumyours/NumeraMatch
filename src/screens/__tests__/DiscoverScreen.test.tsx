import React from "react";
import { Text } from "react-native";

jest.mock("react-native-reanimated", () => {
  const View = require("react-native").View;
  return {
    __esModule: true,
    default: { View, Text: View, ScrollView: View },
    useSharedValue: () => ({ value: 0 }),
    useAnimatedStyle: () => ({}),
    withSpring: (v: number) => v,
    withTiming: (v: number) => v,
    runOnJS: (fn: Function) => fn,
    interpolate: () => 0,
    Extrapolation: { CLAMP: "clamp" },
  };
});

jest.mock("react-native-gesture-handler", () => {
  const View = require("react-native").View;
  return {
    Gesture: { Pan: () => ({}) },
    GestureDetector: View,
    PanGestureHandler: View,
    State: {},
  };
});

import DiscoverScreen from "../DiscoverScreen";

describe("DiscoverScreen", () => {
  test("component imports correctly", () => {
    expect(DiscoverScreen).toBeDefined();
  });
});
