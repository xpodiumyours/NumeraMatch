export const COLORS = {
  bg: "#0A0A0F",
  bgCard: "#141420",
  bgCard2: "#1C1C2E",
  text: "#F5F0EB",
  textMuted: "#8A8698",
  primary: "#9B8EC4",
  accent: "#D4B896",
  gold: "#C9A96E",
  danger: "#E85D5D",
  success: "#5CB870",
  border: "#2A2A3C",
  gradient: ["#2A1F3D", "#3D2F5C"] as const,
};

export const SURFACES = {
  base: "#0A0A0F",
  raised: "#141420",
  elevated: "#1C1C2E",
  overlay: "rgba(10, 10, 15, 0.85)",
} as const;

export const MOTION = {
  default: {
    duration: 300,
    easing: "ease-in-out" as const,
  },
  fast: {
    duration: 150,
    easing: "ease-out" as const,
  },
  slow: {
    duration: 500,
    easing: "ease-in-out" as const,
  },
  spring: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },
} as const;

export const TYPOGRAPHY = {
  weight: {
    regular: "400" as const,
    medium: "500" as const,
    semibold: "600" as const,
    bold: "700" as const,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.7,
  },
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const RADIUS = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
};

export const FONT = {
  title: 28,
  heading: 20,
  body: 16,
  small: 13,
  tiny: 11,
};