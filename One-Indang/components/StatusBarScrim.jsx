import React from "react";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "../hooks/use-colors";

// Keeps the status-bar icons legible where a photo runs under them: light icons over a soft dark
// fade at the top edge. Pass over={false} once the screen has scrolled onto a solid header, and
// the icons go back to following the theme.
export default function StatusBarScrim({ over = true }) {
  const colors = useColors();
  const { top } = useSafeAreaInsets();
  if (!over) return <StatusBar style={colors.isDark ? "light" : "dark"} />;

  const height = top + 28;
  return (
    <>
      <StatusBar style="light" />
      <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height }}>
        {[1, 0.65, 0.35, 0.12].map((opacity) => (
          <View key={opacity} style={{ height: height / 4, backgroundColor: colors.scrim, opacity }} />
        ))}
      </View>
    </>
  );
}
