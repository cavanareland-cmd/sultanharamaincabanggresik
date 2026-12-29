import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f4f5f7",
    foreground: "#181a1f",
    card: "#ffffff",
    cardForeground: "#181a1f",
    primary: "#805d12",
    primaryForeground: "#ffffff",
    secondary: "#e8eaee",
    secondaryForeground: "#181a1f",
    muted: "#e8eaee",
    mutedForeground: "#4e545e",
    destructive: "#c02b26",
    destructiveForeground: "#ffffff",
    border: "#dcdfe4",
    input: "#e8eaee",
    heroGround: "#f4f5f7",
    heroForeground: "#181a1f",
    heroMuted: "#373b43",
    heroOverlayStart: "#f4f5f700",
    heroOverlayEnd: "#f4f5f7e6",
  },
  dark: {
    background: "#0c1118",
    foreground: "#f6f4ee",
    card: "#141b24",
    cardForeground: "#f6f4ee",
    primary: "#d4af37",
    primaryForeground: "#161109",
    secondary: "#202833",
    secondaryForeground: "#f4f2eb",
    muted: "#202833",
    mutedForeground: "#adb4be",
    destructive: "#f26b64",
    destructiveForeground: "#1c0908",
    border: "#2b3440",
    input: "#202833",
    heroGround: "#0c1118",
    heroForeground: "#ffffff",
    heroMuted: "#e0dcd0",
    heroOverlayStart: "#0c111800",
    heroOverlayEnd: "#0c1118de",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
