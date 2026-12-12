import { Platform } from 'react-native';

// Semantic color roles. Screens never hold hex values: they read these roles through
// useColors() / useStyles(). Dark is composed (blue-tinted surfaces, lifted brand tints),
// not an inversion of light. Brand: Indang blue #003087, Indang red #D32F2F.
const light = {
  isDark: false,
  statusBar: 'dark-content' as 'dark-content' | 'light-content',

  // surfaces
  canvas: '#F8FAFF',
  surface: '#FFFFFF',
  surfaceMuted: '#F3F4F6',
  surfaceSunken: '#E8EAF0',
  border: '#E5E7EB',
  borderStrong: '#CBD0DA',

  // text
  text: '#1A2233',
  textSecondary: '#4B5565',
  textTertiary: '#5F6779',
  textInverse: '#FFFFFF',

  // brand blue: `primary` is a fill that carries white text, `primaryText` is blue used as text/icon/outline
  primary: '#003087',
  primaryText: '#003087',
  primarySoft: '#E3F2FD',
  onPrimaryMuted: '#BBDEFB',

  // brand red
  accent: '#D32F2F',
  accentText: '#C62828',
  accentSoft: '#FFEBEE',

  // status and category
  success: '#2E7D32',
  successFill: '#2E7D32',
  successSoft: '#E8F5E9',
  info: '#0070BC',
  teal: '#00796B',
  star: '#F5A700',
  warningSoft: '#FFF3E0',
  earth: '#8D6E63',
  earthSoft: '#D7CCC8',

  // chrome
  fillStrong: '#333333',
  disabledFill: '#9CA3AF',
  scrim: 'rgba(0,0,0,0.5)',
  overlay: 'rgba(255,255,255,0.92)',
  headerScrim: 'rgba(0,0,0,0)',
};

export type Palette = Omit<typeof light, 'isDark' | 'statusBar'> & {
  isDark: boolean;
  statusBar: 'dark-content' | 'light-content';
};

const dark: Palette = {
  isDark: true,
  statusBar: 'light-content',

  canvas: '#0B1020',
  surface: '#131A2B',
  surfaceMuted: '#1A2236',
  surfaceSunken: '#232C44',
  border: '#26304A',
  borderStrong: '#3A4666',

  text: '#E9EDF7',
  textSecondary: '#AEB8CE',
  textTertiary: '#8A95AE',
  textInverse: '#FFFFFF',

  primary: '#2F5BD0',
  primaryText: '#8FB0FF',
  primarySoft: '#172A55',
  onPrimaryMuted: '#E1EAFF',

  accent: '#D93B3B',
  accentText: '#FF8A8A',
  accentSoft: '#3A1C24',

  success: '#6FD28F',
  successFill: '#277A45',
  successSoft: '#123222',
  info: '#62B0F5',
  teal: '#34D3B5',
  star: '#FFC531',
  warningSoft: '#3A2A12',
  earth: '#BCA298',
  earthSoft: '#3B312D',

  fillStrong: '#2A3550',
  disabledFill: '#3A4666',
  scrim: 'rgba(0,0,0,0.65)',
  overlay: 'rgba(19,26,43,0.92)',
  headerScrim: 'rgba(11,16,32,0.78)',
};

export const palette: { light: Palette; dark: Palette } = { light, dark };

// Accessibility > High contrast: same roles, pushed to the extremes. Text is pure black/white,
// secondary text clears 7:1, and borders clear 3:1 so every field and card edge can be seen.
export const paletteHighContrast: { light: Palette; dark: Palette } = {
  light: {
    ...light,
    text: '#000000',
    textSecondary: '#1A1F2E',
    textTertiary: '#2E3547',
    border: '#4A5266',
    primary: '#001F5C',
    primaryText: '#001F5C',
    accent: '#A31515',
    accentText: '#8F0F0F',
    info: '#00508C',
  },
  dark: {
    ...dark,
    text: '#FFFFFF',
    textSecondary: '#EEF1F8',
    textTertiary: '#D3D9E8',
    border: '#9AA4C0',
    primaryText: '#C2D5FF',
    accentText: '#FFB0B0',
  },
};

// Shape used by the Expo template components (themed-text, collapsible, tab layouts).
export const Colors = {
  light: {
    text: light.text,
    background: light.canvas,
    tint: light.primaryText,
    icon: light.textTertiary,
    tabIconDefault: light.textTertiary,
    tabIconSelected: light.primaryText,
  },
  dark: {
    text: dark.text,
    background: dark.canvas,
    tint: dark.primaryText,
    icon: dark.textTertiary,
    tabIconDefault: dark.textTertiary,
    tabIconSelected: dark.primaryText,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
