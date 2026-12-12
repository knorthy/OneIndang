import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useAccessibility } from '@/hooks/use-accessibility';

/** True when the phone's Reduce Motion is on or the in-app Reduce animations setting is. */
export function useReduceMotion() {
  const { reduceMotion } = useAccessibility();
  const [system, setSystem] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => alive && setSystem(v));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystem);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return system || reduceMotion;
}
