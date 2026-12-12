import { useEffect } from 'react';
import { BackHandler } from 'react-native';
import { useNavigation } from 'expo-router';

/**
 * For a screen that swaps a detail view in place: while `open`, hardware back closes the detail
 * and the iOS edge swipe is disabled, so neither leaves the list by surprise. Prefer a real route.
 */
export function useInlineDetailBack(open: boolean, close: () => void) {
  const navigation = useNavigation();
  useEffect(() => {
    navigation.setOptions({ gestureEnabled: !open });
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => sub.remove();
  }, [navigation, open, close]);
}
