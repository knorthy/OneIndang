import React from "react";
import { ScrollView } from "react-native";
import { useLayout } from "../hooks/use-layout";

// Vertical ScrollView whose content stays a readable, centered column on tablets and clears the
// notch in landscape. On a phone in portrait it is a plain ScrollView.
export default function ColumnScrollView({ contentContainerStyle, ...rest }) {
  const { columnStyle } = useLayout();
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      {...rest}
      contentContainerStyle={[contentContainerStyle, columnStyle]}
    />
  );
}
