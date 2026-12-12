import React, { useCallback, useState } from "react";
import { TouchableOpacity } from "react-native";
import { useAccessibility } from "../hooks/use-accessibility";

const MIN_TARGET = 44;
const LARGE_TARGET = 56; // Accessibility > Larger touch targets

// Drop-in TouchableOpacity that keeps every control at least 44 x 44 pt (56 with the larger-targets
// setting) to touch without changing how it looks: it grows its hit area by the shortfall on each axis.
export default function Touchable({ hitSlop, onLayout, ...rest }) {
  const { largeTargets } = useAccessibility();
  const min = largeTargets ? LARGE_TARGET : MIN_TARGET;
  const [size, setSize] = useState(null);

  const handleLayout = useCallback(
    (e) => {
      const { width, height } = e.nativeEvent.layout;
      setSize((prev) => (prev && prev.width === width && prev.height === height ? prev : { width, height }));
      onLayout?.(e);
    },
    [onLayout]
  );

  const slop = size && {
    left: Math.max(0, Math.ceil((min - size.width) / 2)),
    right: Math.max(0, Math.ceil((min - size.width) / 2)),
    top: Math.max(0, Math.ceil((min - size.height) / 2)),
    bottom: Math.max(0, Math.ceil((min - size.height) / 2)),
  };

  return <TouchableOpacity {...rest} hitSlop={hitSlop ?? slop ?? undefined} onLayout={handleLayout} />;
}
