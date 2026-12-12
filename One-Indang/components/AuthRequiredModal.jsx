import React from 'react';
import { View, Text, Modal, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useColors, useStyles } from '../hooks/use-colors';
import Touchable from './Touchable';
import { TYPE } from '../constants/type';

// Asks a signed-out visitor to sign in or sign up before an action that needs an account.
export default function AuthRequiredModal({ visible, onClose, message = 'Please sign in or create an account to continue.' }) {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const go = (path) => { onClose(); router.push(path); };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Touchable accessibilityRole="button" accessibilityLabel="Close" style={styles.modalClose} onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.textSecondary} />
          </Touchable>
          <View style={styles.modalIconContainer}>
            <Ionicons name="lock-closed" size={48} color={colors.accentText} />
          </View>
          <Text style={styles.modalTitle}>Sign In Required</Text>
          <Text style={styles.modalMessage}>{message}</Text>
          <Touchable accessibilityRole="button" style={styles.modalPrimaryBtn} onPress={() => go('/(tabs)/login')}>
            <Text style={styles.modalPrimaryBtnText}>Sign In</Text>
          </Touchable>
          <Touchable accessibilityRole="button" style={styles.modalSecondaryBtn} onPress={() => go('/(tabs)/signup')}>
            <Text style={styles.modalSecondaryBtnText}>Create Account</Text>
          </Touchable>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: colors.surface, borderRadius: 20, padding: 24, width: '100%', maxWidth: 340, alignItems: 'center' },
  modalClose: { position: 'absolute', top: 12, right: 12, padding: 4 },
  modalIconContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.accentSoft, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: TYPE.heading, fontWeight: 'bold', color: colors.primaryText, marginBottom: 8 },
  modalMessage: { fontSize: TYPE.label, color: colors.textSecondary, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  modalPrimaryBtn: { backgroundColor: colors.accent, paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12, width: '100%', alignItems: 'center', marginBottom: 12 },
  modalPrimaryBtnText: { color: colors.textInverse, fontWeight: 'bold', fontSize: TYPE.body },
  modalSecondaryBtn: { backgroundColor: colors.surfaceMuted, paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12, width: '100%', alignItems: 'center' },
  modalSecondaryBtnText: { color: colors.text, fontWeight: '600', fontSize: TYPE.body },
});
