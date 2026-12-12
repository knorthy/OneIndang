import React from 'react';
import { StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import Touchable from './Touchable';
import { useColors } from '../hooks/use-colors';
import { useProfilePhoto } from '../hooks/use-profile-photo';

// The one profile button. Home and Transport both render it, so the photo and the look stay in
// sync: signed-in users open their profile page; guests get `onGuestPress` (default: Log in).
export default function ProfileAvatar({ isLoggedIn, onGuestPress, style }) {
  const colors = useColors();
  const router = useRouter();
  const photo = useProfilePhoto();

  const onPress = () => {
    if (isLoggedIn) router.push('/profile');
    else if (onGuestPress) onGuestPress();
    else router.push('/login');
  };

  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={isLoggedIn ? 'Open your profile' : 'Sign in or create an account'}
      style={[styles.button, { backgroundColor: colors.surface }, style]}
      onPress={onPress}
    >
      {photo && isLoggedIn ? (
        <Image source={{ uri: photo }} alt="Your profile photo" style={styles.photo} />
      ) : (
        <Ionicons name="person-circle-outline" size={32} color={colors.primaryText} />
      )}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  button: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  photo: { width: 32, height: 32, borderRadius: 16 },
});
