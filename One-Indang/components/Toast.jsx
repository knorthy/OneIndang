import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors, useStyles } from '../hooks/use-colors';
import Touchable from './Touchable';
import { useReduceMotion } from '../hooks/use-reduce-motion';
import { TYPE } from '../constants/type';

let showToastFunction = null;

const SHOW_MS = 3000;
const OFFSCREEN = -240; // clears the notch plus the toast's own height

const Toast = () => {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const { top } = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [slideAnim] = useState(() => new Animated.Value(OFFSCREEN));
  const timer = useRef(null);
  const reduceMotion = useReduceMotion();
  const ms = reduceMotion ? 0 : 250;

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    Animated.timing(slideAnim, { toValue: OFFSCREEN, duration: ms, useNativeDriver: true })
      .start(({ finished }) => finished && setVisible(false));
  }, [slideAnim, ms]);

  const show = useCallback((msg) => {
    // A new message replaces the old one and restarts the countdown, so the earlier timer can't cut it short.
    clearTimeout(timer.current);
    setMessage(msg);
    setVisible(true);
    Animated.timing(slideAnim, { toValue: 0, duration: ms, useNativeDriver: true }).start();
    timer.current = setTimeout(hide, SHOW_MS);
  }, [slideAnim, hide, ms]);

  useEffect(() => {
    showToastFunction = show;
    return () => {
      showToastFunction = null;
      clearTimeout(timer.current);
    };
  }, [show]);

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents="box-none"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.toastContainer, { top: top + 8, transform: [{ translateY: slideAnim }] }]}
    >
      <View style={styles.toastContent}>
        <Text style={styles.toastText}>{message}</Text>
        <Touchable accessibilityRole="button" accessibilityLabel="Dismiss message" onPress={hide} style={styles.closeButton}>
          <Ionicons name="close" size={20} color={colors.textInverse} />
        </Touchable>
      </View>
    </Animated.View>
  );
};

const makeStyles = (colors) => StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 1000,
  },
  toastContent: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: colors.fillStrong,
    padding: 15,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toastText: {
    color: colors.textInverse,
    fontSize: TYPE.body,
    flex: 1,
  },
  closeButton: {
    marginLeft: 10,
  },
});

export default Toast;
export const showToast = (message) => {
  if (showToastFunction) {
    showToastFunction(message);
  }
};
