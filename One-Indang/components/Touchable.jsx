import React, { useCallback, useState } from "react";
import { TouchableOpacity } from "react-native";

const MIN_TARGET = 44;

// Drop-in TouchableOpacity that keeps every control at least 44 x 44 pt to touch without
// changing how it looks: after layout it grows its hit area by the shortfall on each axis.
export default function Touchable({ hitSlop, onLayout, ...rest }) {
  const [slop, setSlop] = useState(null);

  const handleLayout = useCallback(
    (e) => {
      const { width, height } = e.nativeEvent.layout;
      const x = Math.max(0, Math.ceil((MIN_TARGET - width) / 2));
      const y = Math.max(0, Math.ceil((MIN_TARGET - height) / 2));
      setSlop((prev) => (prev && prev.left === x && prev.top === y ? prev : { left: x, right: x, top: y, bottom: y }));
      onLayout?.(e);
    },
    [onLayout]
  );

  return <TouchableOpacity {...rest} hitSlop={hitSlop ?? slop ?? undefined} onLayout={handleLayout} />;
}
