import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useColors, useStyles } from '../../hooks/use-colors';
import { useAccessibility, setAccessibility, resetAccessibility } from '../../hooks/use-accessibility';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { hp, wp } from '../../helpers/common';
import { TYPE } from '../../constants/type';

const TEXT_SIZES = [
  { label: 'Default', value: 1 },
  { label: 'Large', value: 1.2 },
  { label: 'Extra large', value: 1.4 },
];
const THEMES = [
  { label: 'Phone setting', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export default function AccessibilityScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const settings = useAccessibility();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.header}>
        <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.backBtn} onPress={() => router.back()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </Touchable>
        <Text accessibilityRole="header" style={styles.headerTitle}>Accessibility</Text>
      </View>

      <ColumnScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(6) }}>
        <Text style={styles.intro}>These settings work on top of your phone’s own accessibility options, such as screen reader, text size and remove animations.</Text>

        {/* TEXT SIZE */}
        <Text accessibilityRole="header" style={styles.sectionTitle}>Text size</Text>
        <View accessibilityRole="radiogroup" style={styles.segment}>
          {TEXT_SIZES.map((o) => (
            <Option key={o.value} label={o.label} selected={settings.textScale === o.value} onPress={() => setAccessibility({ textScale: o.value })} />
          ))}
        </View>
        <View style={styles.preview}>
          <Text style={styles.previewTitle}>Indang Municipal Hall</Text>
          <Text style={styles.previewBody}>Open Monday to Friday, 8 AM to 5 PM. Bring a valid ID for any transaction.</Text>
        </View>

        {/* DISPLAY */}
        <Text accessibilityRole="header" style={styles.sectionTitle}>Display</Text>
        <Text style={styles.groupLabel}>Appearance</Text>
        <View accessibilityRole="radiogroup" style={styles.segment}>
          {THEMES.map((o) => (
            <Option key={o.value} label={o.label} selected={settings.theme === o.value} onPress={() => setAccessibility({ theme: o.value })} />
          ))}
        </View>
        <SwitchRow
          label="High contrast"
          hint="Stronger text and border colors that are easier to see."
          value={settings.highContrast}
          onChange={(v) => setAccessibility({ highContrast: v })}
        />

        {/* MOTION AND TOUCH */}
        <Text accessibilityRole="header" style={styles.sectionTitle}>Motion and touch</Text>
        <SwitchRow
          label="Reduce animations"
          hint="Turns off sliding and fading in the app."
          value={settings.reduceMotion}
          onChange={(v) => setAccessibility({ reduceMotion: v })}
        />
        <SwitchRow
          label="Larger touch targets"
          hint="Makes every button easier to hit by growing its tap area."
          value={settings.largeTargets}
          onChange={(v) => setAccessibility({ largeTargets: v })}
        />

        <Touchable accessibilityRole="button" style={styles.reset} onPress={resetAccessibility}>
          <Text style={styles.resetText}>Reset to defaults</Text>
        </Touchable>
      </ColumnScrollView>
    </SafeAreaView>
  );
}

function Option({ label, selected, onPress }) {
  const styles = useStyles(makeStyles);
  return (
    <Touchable accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={onPress} style={[styles.option, selected && styles.optionSelected]}>
      <Text maxFontSizeMultiplier={1.3} style={[styles.optionText, selected && styles.optionTextSelected]}>{label}</Text>
    </Touchable>
  );
}

function SwitchRow({ label, hint, value, onChange }) {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  return (
    <Touchable accessibilityRole="switch" accessibilityLabel={label} accessibilityHint={hint} accessibilityState={{ checked: value }} onPress={() => onChange(!value)} style={styles.switchRow} activeOpacity={0.7}>
      <View style={styles.switchText}>
        <Text style={styles.switchLabel}>{label}</Text>
        <Text style={styles.switchHint}>{hint}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.surface}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
    </Touchable>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: wp(3), paddingVertical: 8, gap: 4 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: TYPE.heading, fontWeight: '800', color: colors.text },
  intro: { fontSize: TYPE.label, color: colors.textSecondary, lineHeight: 22, paddingHorizontal: wp(5), marginTop: 4 },

  sectionTitle: { fontSize: TYPE.title, fontWeight: '700', color: colors.text, paddingHorizontal: wp(5), marginTop: hp(3.5), marginBottom: hp(1) },
  groupLabel: { fontSize: TYPE.label, fontWeight: '600', color: colors.textSecondary, paddingHorizontal: wp(5), marginBottom: 8 },
  segment: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: wp(5) },
  option: { minHeight: 48, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  optionSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { fontSize: TYPE.label, fontWeight: '600', color: colors.text },
  optionTextSelected: { color: colors.textInverse },

  preview: { marginHorizontal: wp(5), marginTop: hp(2), padding: 16, borderRadius: 14, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border },
  previewTitle: { fontSize: TYPE.subtitle, fontWeight: '700', color: colors.text },
  previewBody: { fontSize: TYPE.body, color: colors.textSecondary, marginTop: 6, lineHeight: 24 },

  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 64, paddingHorizontal: wp(5), paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  switchText: { flex: 1 },
  switchLabel: { fontSize: TYPE.body, fontWeight: '600', color: colors.text },
  switchHint: { fontSize: TYPE.label, color: colors.textSecondary, marginTop: 2, lineHeight: 20 },

  reset: { minHeight: 52, marginHorizontal: wp(5), marginTop: hp(4), borderRadius: 14, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  resetText: { fontSize: TYPE.body, fontWeight: '700', color: colors.text },
});
