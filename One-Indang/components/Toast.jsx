import React, { useState, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors, useStyles } from '../hooks/use-colors';
import Touchable from './Touchable';
import { TYPE } from '../constants/type';

let showToastFunction = null;

const Toast = () => {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const slideAnim = useRef(new Animated.Value(-100)).current;

  const show = (msg) => {
    setMessage(msg);
    setVisible(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        hide();
      }, 3000); // Auto hide after 3 seconds
    });
  };

  const hide = () => {
    Animated.timing(slideAnim, {
      toValue: -100,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setVisible(false));
  };

  // Expose the show function globally
  showToastFunction = show;

  if (!visible) return null;

  return (
    <Animated.View accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.toastContainer, { transform: [{ translateY: slideAnim }] }]}>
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
    top: 50,
    left: 20,
    right: 20,
    zIndex: 1000,
  },
  toastContent: {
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

// Export the component and the show function
export default Toast;
export const showToast = (message) => {
  if (showToastFunction) {
    showToastFunction(message);
  }
};