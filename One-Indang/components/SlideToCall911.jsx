import React, { useMemo, useState } from "react";
import { View, Text, Animated, PanResponder, Alert } from "react-native";
import * as Haptics from "expo-haptics";
import { hp, wp } from "../helpers/common";
import stylesMaker from "../styles/emergencyStyles";
import { useColors, useStyles } from '../hooks/use-colors';
import Touchable from './Touchable';
import { TYPE } from '../constants/type';
import { Ionicons } from '@expo/vector-icons';

// Slide is the fast path; the tap button below is the fallback for screen readers,
// switch control and anyone who can't drag, so it asks for confirmation first.
export default function SlideToCall911({ onCall }) {
  const colors = useColors();
  const styles = useStyles(stylesMaker);
  const [pan] = useState(() => new Animated.Value(0));
  const [scaleAnim] = useState(() => new Animated.Value(1));
  // Travel is measured from the real track, so the slider fits any card width (tablet, landscape).
  const KNOB_INSET = 5;
  const [trackWidth, setTrackWidth] = useState(wp(80));
  const knobSize = hp(6);
  const maxDistance = Math.max(1, trackWidth - knobSize - KNOB_INSET * 2);

  const textOpacity = pan.interpolate({
    inputRange: [0, maxDistance * 0.8],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  const snapBack = () =>
    Animated.spring(pan, { toValue: 0, useNativeDriver: true, bounciness: 0, speed: 30 }).start();

  const confirmAndCall = () =>
    Alert.alert("Call 911?", "This will dial the emergency number now.", [
      { text: "Cancel", style: "cancel" },
      { text: "Call 911", style: "destructive", onPress: onCall },
    ]);

  const panResponder = useMemo(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        if (gesture.dx >= 0 && gesture.dx <= maxDistance) pan.setValue(gesture.dx);
      },
      onPanResponderRelease: (_, gesture) => {
        // Must reach 95% to trigger, otherwise snap back to start
        if (gesture.dx >= maxDistance * 0.95) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Animated.parallel([
            Animated.timing(pan, { toValue: maxDistance, useNativeDriver: true, duration: 80 }),
            Animated.sequence([
              Animated.timing(scaleAnim, { toValue: 1.2, duration: 100, useNativeDriver: true }),
              Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
            ]),
          ]).start(() => {
            onCall();
            setTimeout(() => {
              Animated.spring(pan, { toValue: 0, useNativeDriver: true, friction: 12 }).start();
            }, 1000);
          });
        } else {
          snapBack();
        }
      },
      // Another view (e.g. the scroll view) took the gesture: never leave the knob stranded.
      onPanResponderTerminate: snapBack,
    }),
  // snapBack and the Animated values are stable per mount; only the track width changes the gesture.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [maxDistance]);

  return (
    <View>
      <View style={styles.sliderTrack} onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}>
        <Animated.View style={[styles.sliderContent, { opacity: textOpacity }]}>
          <Text style={styles.sliderText}>Slide to Call 911</Text>
          <Ionicons name="arrow-forward" size={wp(5)} color={colors.accentText} style={styles.arrowPos} />
        </Animated.View>

        <Animated.View
          {...panResponder.panHandlers}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={[styles.sliderKnob, { transform: [{ translateX: pan }, { scale: scaleAnim }] }]}
        >
          <Ionicons name="call" size={wp(6)} color={colors.textInverse} />
        </Animated.View>
      </View>

      <Touchable
        accessibilityRole="button"
        accessibilityLabel="Call 911"
        accessibilityHint="Asks you to confirm, then dials the emergency number"
        style={{ minHeight: 48, justifyContent: "center", alignItems: "center", marginTop: 8 }}
        onPress={confirmAndCall}
      >
        <Text style={{ color: colors.accentText, fontWeight: "700", fontSize: TYPE.body }}>Or tap to call 911</Text>
      </Touchable>
    </View>
  );
}
