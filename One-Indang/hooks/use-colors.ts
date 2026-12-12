import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import { palette, type Palette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { layoutFor, type WindowLayout } from '@/hooks/use-layout';

/** The semantic palette for the current appearance. */
export function useColors(): Palette {
  return useColorScheme() === 'dark' ? palette.dark : palette.light;
}

/**
 * Builds a screen's StyleSheet from the current palette and window; rebuilt only when the
 * appearance or the window size changes. `make(colors, layout)` may ignore the second argument.
 */
export function useStyles<T>(make: (colors: Palette, layout: WindowLayout) => T): T {
  const colors = useColors();
  const { width, height } = useWindowDimensions();
  return useMemo(() => make(colors, layoutFor(width, height)), [make, colors, width, height]);
}
