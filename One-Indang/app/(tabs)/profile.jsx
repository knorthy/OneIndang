import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import Constants from 'expo-constants';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { auth } from '../../services/supabase';
import { friendlyError } from '../../services/errors';
import { reportError } from '../../services/monitoring';
import { queryClient } from '../../services/queryClient';
import { showToast } from '../../components/Toast';
import { useColors, useStyles } from '../../hooks/use-colors';
import { useProfilePhoto, setProfilePhoto } from '../../hooks/use-profile-photo';
import { useNotifications } from '../../hooks/use-notifications';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { hp, wp } from '../../helpers/common';
import { TYPE } from '../../constants/type';

const initials = (name) => (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
const prettyPhone = (p) => (p && /^\+63\d{10}$/.test(p) ? `+63 ${p.slice(3, 6)} ${p.slice(6, 9)} ${p.slice(9)}` : p || 'Not added');

export default function ProfileScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const photo = useProfilePhoto();
  const { unreadCount } = useNotifications();

  const [user, setUser] = useState(undefined); // undefined = still checking, null = signed out
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    auth.getCurrentUser().then(({ user: u }) => setUser(u ?? null)).catch(() => setUser(null));
  }, []);

  const meta = user?.user_metadata ?? {};
  const fullName = meta.full_name || user?.email?.split('@')[0] || 'Resident';

  const startEdit = () => {
    setName(meta.full_name ?? '');
    setPhone((meta.phone ?? '').replace(/^\+63/, ''));
    setEditing(true);
  };

  const save = async () => {
    const digits = phone.replace(/\D/g, '');
    if (name.trim().length < 2) return showToast('Please enter your full name.');
    if (digits.length !== 10) return showToast('Please enter a valid 10-digit phone number.');
    setSaving(true);
    const { user: updated, error } = await auth.updateMetadata({ full_name: name.trim(), phone: `+63${digits}` });
    setSaving(false);
    if (error) return showToast(error.message || 'Could not save your changes.');
    if (updated) setUser(updated);
    setEditing(false);
    showToast('Profile updated');
  };

  const pickPhoto = async (camera) => {
    const perm = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', camera ? 'Allow camera access to take a photo.' : 'Allow photo access to choose a picture.');
      return;
    }
    const options = { allowsEditing: true, aspect: [1, 1], quality: 0.5 };
    const result = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    if (!result.canceled) setProfilePhoto(result.assets[0].uri);
  };

  const changePhoto = () =>
    Alert.alert('Profile photo', undefined, [
      { text: 'Take photo', onPress: () => pickPhoto(true) },
      { text: 'Choose from gallery', onPress: () => pickPhoto(false) },
      ...(photo ? [{ text: 'Remove photo', style: 'destructive', onPress: () => setProfilePhoto(null) }] : []),
      { text: 'Cancel', style: 'cancel' },
    ]);

  const logout = () =>
    Alert.alert('Log out?', 'You can sign back in any time.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          await auth.signOut();
          setProfilePhoto(null);
          router.replace('/main');
        },
      },
    ]);

  const deleteAccount = () =>
    Alert.alert(
      'Delete your account?',
      'This permanently deletes your profile and your order history. It cannot be undone.',
      [
        { text: 'Keep my account', style: 'cancel' },
        {
          text: 'Delete account',
          style: 'destructive',
          onPress: async () => {
            const { error } = await auth.deleteAccount();
            if (error) {
              reportError(error, 'delete account');
              showToast(friendlyError(error, 'We could not delete your account. Please try again.'));
              return;
            }
            setProfilePhoto(null);
            queryClient.clear();
            showToast('Your account was deleted.');
            router.replace('/main');
          },
        },
      ]
    );

  const Header = (
    <View style={styles.header}>
      <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.backBtn} onPress={() => router.back()}>
        <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
      </Touchable>
      <Text accessibilityRole="header" style={styles.headerTitle}>Profile</Text>
    </View>
  );

  if (user === undefined) {
    return <SafeAreaView style={styles.container}><Stack.Screen options={{ headerShown: false }} />{Header}</SafeAreaView>;
  }

  if (user === null) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <Stack.Screen options={{ headerShown: false }} />
        {Header}
        <View style={styles.guest}>
          <MaterialCommunityIcons name="account-circle-outline" size={72} color={colors.primaryText} />
          <Text style={styles.guestTitle}>Sign in to see your profile</Text>
          <Text style={styles.guestText}>Your orders, saved details and notifications live in your account.</Text>
          <Touchable accessibilityRole="button" style={styles.primaryBtn} onPress={() => router.push('/login')}>
            <Text style={styles.primaryBtnText}>Sign in</Text>
          </Touchable>
          <Touchable accessibilityRole="button" style={styles.secondaryBtn} onPress={() => router.push('/signup')}>
            <Text style={styles.secondaryBtnText}>Create account</Text>
          </Touchable>
          <Touchable accessibilityRole="button" style={styles.secondaryBtn} onPress={() => router.push('/accessibility')}>
            <Text style={styles.secondaryBtnText}>Accessibility settings</Text>
          </Touchable>
        </View>
      </SafeAreaView>
    );
  }

  const memberSince = user.created_at ? new Date(user.created_at).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' }) : null;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen options={{ headerShown: false }} />
      {Header}
      <ColumnScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(6) }}>
        {/* IDENTITY */}
        <View style={styles.identity}>
          <Touchable accessibilityRole="button" accessibilityLabel="Change profile photo" onPress={changePhoto} style={styles.avatarWrap}>
            {photo ? (
              <Image source={{ uri: photo }} alt="Your profile photo" style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarInitials}>{initials(fullName)}</Text>
              </View>
            )}
            <View style={styles.cameraBadge}>
              <MaterialCommunityIcons name="camera-outline" size={16} color={colors.textInverse} />
            </View>
          </Touchable>
          <Text style={styles.name}>{fullName}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.chips}>
            {user.email_confirmed_at && (
              <View style={styles.chip}>
                <MaterialCommunityIcons name="check-decagram-outline" size={14} color={colors.primaryText} />
                <Text maxFontSizeMultiplier={1.3} style={styles.chipText}>Email verified</Text>
              </View>
            )}
            {memberSince && (
              <View style={styles.chip}>
                <Text maxFontSizeMultiplier={1.3} style={styles.chipText}>Member since {memberSince}</Text>
              </View>
            )}
          </View>
        </View>

        {/* PERSONAL INFORMATION */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Personal information</Text>
            {!editing && (
              <Touchable accessibilityRole="button" accessibilityLabel="Edit personal information" onPress={startEdit}>
                <Text style={styles.link}>Edit</Text>
              </Touchable>
            )}
          </View>
          {editing ? (
            <View style={styles.form}>
              <Text style={styles.label}>Full name</Text>
              <TextInput accessibilityLabel="Full name" value={name} onChangeText={setName} style={styles.input} placeholder="Juan Dela Cruz" placeholderTextColor={colors.textTertiary} autoCapitalize="words" />
              <Text style={styles.label}>Mobile number</Text>
              <View style={styles.phoneRow}>
                <Text style={styles.prefix}>+63</Text>
                <TextInput accessibilityLabel="Mobile number, 10 digits" value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))} style={[styles.input, styles.phoneInput]} placeholder="9XX XXX XXXX" placeholderTextColor={colors.textTertiary} keyboardType="number-pad" maxLength={10} />
              </View>
              <Text style={styles.label}>Email</Text>
              <Text style={styles.readonly}>{user.email}</Text>
              <View style={styles.formActions}>
                <Touchable accessibilityRole="button" style={[styles.secondaryBtn, styles.half]} onPress={() => setEditing(false)} disabled={saving}>
                  <Text style={styles.secondaryBtnText}>Cancel</Text>
                </Touchable>
                <Touchable accessibilityRole="button" accessibilityState={{ disabled: saving }} style={[styles.primaryBtn, styles.half, saving && { opacity: 0.6 }]} onPress={save} disabled={saving}>
                  <Text style={styles.primaryBtnText}>{saving ? 'Saving…' : 'Save'}</Text>
                </Touchable>
              </View>
            </View>
          ) : (
            <>
              <Info label="Full name" value={meta.full_name || 'Not added'} />
              <Info label="Mobile number" value={prettyPhone(meta.phone)} />
              <Info label="Email" value={user.email} />
            </>
          )}
        </View>

        {/* ACTIVITY */}
        <View style={styles.section}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, styles.sectionTitlePad]}>Activity</Text>
          <Row icon="receipt-text-outline" label="My orders" onPress={() => router.push('/(business)/orders')} />
          <Row icon="cart-outline" label="Basket" onPress={() => router.push('/(business)/cart')} />
          <Row icon="bell-outline" label="Notifications" badge={unreadCount} onPress={() => router.push('/notifications')} />
        </View>

        {/* SETTINGS */}
        <View style={styles.section}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, styles.sectionTitlePad]}>Settings</Text>
          <Row icon="wheelchair-accessibility" label="Accessibility" onPress={() => router.push('/accessibility')} />
          <Row icon="lock-reset" label="Change password" onPress={() => router.push('/forgotpassword')} />
        </View>

        {/* HELP */}
        <View style={styles.section}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, styles.sectionTitlePad]}>Help</Text>
          <Row icon="phone-alert-outline" label="Emergency hotlines" onPress={() => router.push('/emergency')} />
          <Row icon="book-open-page-variant-outline" label="Citizen's guide" onPress={() => router.push({ pathname: '/services', params: { tab: 'citizen' } })} />
          <Row icon="shield-lock-outline" label="Privacy policy" onPress={() => router.push('/privacy')} />
          <Row icon="file-document-outline" label="Terms of use" onPress={() => router.push('/terms')} />
        </View>

        <Touchable accessibilityRole="button" style={styles.logout} onPress={logout}>
          <MaterialCommunityIcons name="logout" size={20} color={colors.accentText} />
          <Text style={styles.logoutText}>Log out</Text>
        </Touchable>
        <Touchable accessibilityRole="button" style={styles.deleteAccount} onPress={deleteAccount}>
          <Text style={styles.deleteAccountText}>Delete account</Text>
        </Touchable>
        <Text style={styles.version}>One Indang · v{Constants.expoConfig?.version ?? '1.0.0'}</Text>
      </ColumnScrollView>
    </SafeAreaView>
  );
}

function Info({ label, value }) {
  const styles = useStyles(makeStyles);
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.info}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function Row({ icon, label, onPress, badge = 0 }) {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  return (
    <Touchable accessibilityRole="button" accessibilityLabel={badge > 0 ? `${label}, ${badge} unread` : label} style={styles.row} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={22} color={colors.primaryText} />
      <Text style={styles.rowLabel}>{label}</Text>
      {badge > 0 && (
        <View style={styles.badge}><Text maxFontSizeMultiplier={1.3} style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text></View>
      )}
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textTertiary} />
    </Touchable>
  );
}

// Flat on purpose: hairlines separate rows; nothing floats.
const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: wp(3), paddingVertical: 8, gap: 4 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: TYPE.heading, fontWeight: '800', color: colors.text },

  identity: { alignItems: 'center', paddingTop: hp(1), paddingHorizontal: wp(5) },
  avatarWrap: { width: 104, height: 104 },
  avatar: { width: 104, height: 104, borderRadius: 52, backgroundColor: colors.surfaceSunken },
  avatarFallback: { backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { fontSize: TYPE.hero, fontWeight: '800', color: colors.primaryText },
  cameraBadge: { position: 'absolute', right: 0, bottom: 0, width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, borderWidth: 3, borderColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: TYPE.heading, fontWeight: '800', color: colors.text, marginTop: 14, textAlign: 'center' },
  email: { fontSize: TYPE.label, color: colors.textSecondary, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, backgroundColor: colors.primarySoft },
  chipText: { fontSize: TYPE.caption, fontWeight: '600', color: colors.primaryText },

  section: { marginTop: hp(3.5) },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: wp(5), marginBottom: 4 },
  sectionTitle: { fontSize: TYPE.title, fontWeight: '700', color: colors.text },
  sectionTitlePad: { paddingHorizontal: wp(5), marginBottom: 4 },
  link: { fontSize: TYPE.body, fontWeight: '700', color: colors.primaryText, paddingVertical: 8 },

  info: { paddingHorizontal: wp(5), paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  infoLabel: { fontSize: TYPE.caption, color: colors.textSecondary },
  infoValue: { fontSize: TYPE.body, color: colors.text, marginTop: 2 },

  form: { paddingHorizontal: wp(5), paddingTop: 4 },
  label: { fontSize: TYPE.label, fontWeight: '600', color: colors.textSecondary, marginTop: 14, marginBottom: 6 },
  input: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceMuted, paddingHorizontal: 14, fontSize: TYPE.body, color: colors.text },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  prefix: { fontSize: TYPE.body, fontWeight: '600', color: colors.text },
  phoneInput: { flex: 1 },
  readonly: { fontSize: TYPE.body, color: colors.textSecondary, paddingVertical: 6 },
  formActions: { flexDirection: 'row', gap: 12, marginTop: hp(2.5) },
  half: { flex: 1 },

  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingHorizontal: wp(5), borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { flex: 1, fontSize: TYPE.body, color: colors.text },
  badge: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: colors.textInverse, fontSize: TYPE.caption, fontWeight: '700' },

  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 52, marginHorizontal: wp(5), marginTop: hp(4), borderRadius: 14, borderWidth: 1, borderColor: colors.accent },
  logoutText: { fontSize: TYPE.body, fontWeight: '700', color: colors.accentText },
  deleteAccount: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: hp(1) },
  deleteAccountText: { fontSize: TYPE.label, fontWeight: '600', color: colors.textSecondary, textDecorationLine: 'underline' },
  version: { textAlign: 'center', fontSize: TYPE.caption, color: colors.textTertiary, marginTop: hp(2) },

  guest: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: wp(8), gap: 10 },
  guestTitle: { fontSize: TYPE.heading, fontWeight: '800', color: colors.text, textAlign: 'center', marginTop: 8 },
  guestText: { fontSize: TYPE.body, color: colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 12 },
  primaryBtn: { minHeight: 50, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  primaryBtnText: { color: colors.textInverse, fontSize: TYPE.body, fontWeight: '700' },
  secondaryBtn: { minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  secondaryBtnText: { color: colors.text, fontSize: TYPE.body, fontWeight: '700' },
});
