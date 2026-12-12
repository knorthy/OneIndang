import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

export type AccessibilitySettings = {
  /** Multiplies every font size in the type scale (on top of the phone's own text size). */
  textScale: number;
  theme: 'system' | 'light' | 'dark';
  highContrast: boolean;
  /** Turns off app animations even when the phone's Reduce Motion is off. */
  reduceMotion: boolean;
  /** Grows every tap target to 56 pt instead of 44 pt. */
  largeTargets: boolean;
};

export const ACCESSIBILITY_DEFAULTS: AccessibilitySettings = {
  textScale: 1,
  theme: 'system',
  highContrast: false,
  reduceMotion: false,
  largeTargets: false,
};

const KEY = 'oneindang.accessibility.v1';
const listeners = new Set<() => void>();
let state = ACCESSIBILITY_DEFAULTS;

// shortcut: saved with AsyncStorage when that package is installed (npx expo install
// @react-native-async-storage/async-storage); without it the settings last for this session only.
let storage: { getItem(k: string): Promise<string | null>; setItem(k: string, v: string): Promise<void> } | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  storage = require('@react-native-async-storage/async-storage').default;
} catch {
  storage = null;
}

function apply(next: AccessibilitySettings) {
  state = next;
  // Also themes the native parts (keyboard, system dialogs); 'unspecified' hands control back to the phone.
  Appearance.setColorScheme(next.theme === 'system' ? 'unspecified' : next.theme);
  listeners.forEach((l) => l());
}

export function getAccessibility() {
  return state;
}

export function setAccessibility(patch: Partial<AccessibilitySettings>) {
  apply({ ...state, ...patch });
  storage?.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

export function resetAccessibility() {
  apply(ACCESSIBILITY_DEFAULTS);
  storage?.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

storage
  ?.getItem(KEY)
  .then((raw) => {
    if (raw) apply({ ...ACCESSIBILITY_DEFAULTS, ...JSON.parse(raw) });
  })
  .catch(() => {});

export function useAccessibility() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state
  );
}
