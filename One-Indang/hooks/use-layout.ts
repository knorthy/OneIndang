import { useWindowDimensions, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type SizeClass = 'compact' | 'medium' | 'expanded';

export type WindowLayout = {
  width: number;
  height: number;
  isLandscape: boolean;
  sizeClass: SizeClass;
  /** Widest a single reading column may grow; undefined on phones, where the window is the column. */
  maxContentWidth: number | undefined;
};

// Window size classes (not device checks), so split-screen and multi-window behave too.
export function layoutFor(width: number, height: number): WindowLayout {
  const sizeClass: SizeClass = width < 600 ? 'compact' : width < 840 ? 'medium' : 'expanded';
  return {
    width,
    height,
    isLandscape: width > height,
    sizeClass,
    maxContentWidth: sizeClass === 'compact' ? undefined : sizeClass === 'medium' ? 720 : 960,
  };
}

export function useLayout() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const layout = layoutFor(width, height);

  /** Style for a scroll view's content container: a centered column that clears landscape notches. */
  const columnStyle: ViewStyle = {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    marginLeft: insets.left,
    marginRight: insets.right,
  };

  /** Grid column count: `base` on phones, one more when medium, two more when expanded. */
  const columns = (base: number) =>
    layout.sizeClass === 'compact' ? base : layout.sizeClass === 'medium' ? base + 1 : base + 2;

  return { ...layout, insets, columnStyle, columns };
}
