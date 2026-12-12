import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import { palette, paletteHighContrast, type Palette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAccessibility } from '@/hooks/use-accessibility';
import { layoutFor, type WindowLayout } from '@/hooks/use-layout';

/** The semantic palette for the current appearance (system or in-app theme, optional high contrast). */
export function useColors(): Palette {
  const scheme = useColorScheme();
  const { highContrast } = useAccessibility();
  const set = highContrast ? paletteHighContrast : palette;
  return scheme === 'dark' ? set.dark : set.light;
}

/**
 * Builds a screen's StyleSheet from the current palette and window; rebuilt only when the
 * appearance, the in-app text size or the window size changes. `make(colors, layout)` may ignore
 * the second argument.
 */
export function useStyles<T>(make: (colors: Palette, layout: WindowLayout) => T): T {
  const colors = useColors();
  const { textScale } = useAccessibility();
  const { width, height } = useWindowDimensions();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- textScale is read through TYPE inside make
  return useMemo(() => make(colors, layoutFor(width, height)), [make, colors, width, height, textScale]);
}
