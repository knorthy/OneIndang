import React, { useRef } from "react";
import { View, Text, TouchableOpacity, Animated, PanResponder, Alert } from "react-native";
import * as Haptics from "expo-haptics";
import Ionicons from "react-native-vector-icons/Ionicons";
import { wp } from "../helpers/common";
import stylesMaker from "../styles/emergencyStyles";
import { useColors, useStyles } from '../hooks/use-colors';

// Slide is the fast path; the tap button below is the fallback for screen readers,
// switch control and anyone who can't drag, so it asks for confirmation first.
export default function SlideToCall911({ onCall }) {
  const colors = useColors();
  const styles = useStyles(stylesMaker);
  const pan = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const maxDistance = wp(68);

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

  const panResponder = useRef(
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
    })
  ).current;

  return (
    <View>
      <View style={styles.sliderTrack}>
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

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Call 911"
        accessibilityHint="Asks you to confirm, then dials the emergency number"
        style={{ minHeight: 48, justifyContent: "center", alignItems: "center", marginTop: 8 }}
        onPress={confirmAndCall}
      >
        <Text style={{ color: colors.accentText, fontWeight: "700", fontSize: 15 }}>Or tap to call 911</Text>
      </TouchableOpacity>
    </View>
  );
}
