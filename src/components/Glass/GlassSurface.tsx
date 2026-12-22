import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
import type { GlassStyle } from "expo-glass-effect";
import type { ReactNode } from "react";
import { Platform, View } from "react-native";
import type {
  ColorValue,
  StyleProp,
  ViewProps,
  ViewStyle,
} from "react-native";
import { useColorScheme } from "nativewind";
import { twMerge } from "tailwind-merge";

type Props = {
  children?: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  glassEffectStyle?: GlassStyle;
  tintColor?: ColorValue;
  fallbackColor?: ColorValue;
  isGlass?: boolean;
  pointerEvents?: ViewProps["pointerEvents"];
};

export function GlassSurface({
  children,
  className,
  style,
  glassEffectStyle = "regular",
  tintColor,
  fallbackColor,
  isGlass = true,
  pointerEvents,
}: Props) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const supportsLiquidGlass =
    isGlass &&
    Platform.OS === "ios" &&
    isGlassEffectAPIAvailable() &&
    isLiquidGlassAvailable();
  const resolvedFallbackColor =
    fallbackColor ?? (isDark ? "rgba(12, 12, 16, 0.82)" : "rgba(255, 255, 255, 0.78)");

  return (
    <View
      className={twMerge("overflow-hidden", className)}
      style={[
        isGlass && {
          backgroundColor: supportsLiquidGlass
            ? "transparent"
            : resolvedFallbackColor,
        },
        style,
      ]}
      pointerEvents={pointerEvents}
    >
      {supportsLiquidGlass ? (
        <GlassView
          pointerEvents="none"
          glassEffectStyle={glassEffectStyle}
          tintColor={tintColor ?? (isDark ? "#17171c" : "#ffffff")}
          colorScheme={isDark ? "dark" : "light"}
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
          }}
        />
      ) : null}
      {children}
    </View>
  );
}
