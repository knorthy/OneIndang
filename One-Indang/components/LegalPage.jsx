import React from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors, useStyles } from '../hooks/use-colors';
import Touchable from './Touchable';
import ColumnScrollView from './ColumnScrollView';
import { TYPE } from '../constants/type';

export default function LegalPage({ doc }) {
  const colors = useColors();
  const styles = useStyles(make);
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.back} onPress={() => router.back()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </Touchable>
        <Text accessibilityRole="header" style={styles.title}>{doc.title}</Text>
      </View>
      <ColumnScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{doc.intro}</Text>
        {doc.sections.map((s) => (
          <View key={s.heading} style={styles.section}>
            <Text accessibilityRole="header" style={styles.heading}>{s.heading}</Text>
            {s.body.map((p) => <Text key={p} style={styles.para}>{p}</Text>)}
          </View>
        ))}
      </ColumnScrollView>
    </SafeAreaView>
  );
}

const make = (colors) => ({
  container: { flex: 1, backgroundColor: colors.canvas },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, gap: 4 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: TYPE.heading, fontWeight: '800', color: colors.text },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  intro: { fontSize: TYPE.body, lineHeight: TYPE.body * 1.5, color: colors.textSecondary, marginBottom: 8 },
  section: { marginTop: 20, gap: 8 },
  heading: { fontSize: TYPE.subtitle, fontWeight: '800', color: colors.primaryText },
  para: { fontSize: TYPE.body, lineHeight: TYPE.body * 1.5, color: colors.text },
});
