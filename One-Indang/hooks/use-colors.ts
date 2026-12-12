import { useMemo } from 'react';

import { palette, type Palette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

/** The semantic palette for the current appearance. */
export function useColors(): Palette {
  return useColorScheme() === 'dark' ? palette.dark : palette.light;
}

/** Builds a screen's StyleSheet from the current palette; rebuilt only when the appearance changes. */
export function useStyles<T>(make: (colors: Palette) => T): T {
  const colors = useColors();
  return useMemo(() => make(colors), [make, colors]);
}
