import React, { useState } from 'react';
import { View, Text, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useColors, useStyles } from '../../hooks/use-colors';
import { useNotifications, timeAgo } from '../../hooks/use-notifications';
import { useLayout } from '../../hooks/use-layout';
import Touchable from '../../components/Touchable';
import { wp, hp } from '../../helpers/common';
import { TYPE } from '../../constants/type';

export default function NotificationsScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const { columnStyle } = useLayout();
  const { user, items, loading, error, refresh, markAllRead, isUnread, unreadCount } = useNotifications();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const open = (item) => {
    if (item.kind === 'order') router.push('/(business)/orders');
  };

  const empty = () => {
    if (loading) return null;
    if (!user) {
      return (
        <View style={styles.empty}>
          <MaterialCommunityIcons name="bell-outline" size={64} color={colors.primaryText} />
          <Text style={styles.emptyTitle}>Sign in to see notifications</Text>
          <Text style={styles.emptyText}>Order updates and account news show up here once you are signed in.</Text>
          <Touchable accessibilityRole="button" style={styles.primaryBtn} onPress={() => router.push('/login')}>
            <Text style={styles.primaryBtnText}>Sign in</Text>
          </Touchable>
        </View>
      );
    }
    return (
      <View style={styles.empty}>
        <MaterialCommunityIcons name="bell-outline" size={64} color={colors.primaryText} />
        <Text style={styles.emptyTitle}>No notifications yet</Text>
        <Text style={styles.emptyText}>Order updates and account news will show up here.</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.header}>
        <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.backBtn} onPress={() => router.back()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </Touchable>
        <Text accessibilityRole="header" style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 && (
          <Touchable accessibilityRole="button" onPress={markAllRead}>
            <Text style={styles.link}>Mark all as read</Text>
          </Touchable>
        )}
      </View>

      {error && user && (
        <Touchable accessibilityRole="button" accessibilityLabel="Order updates could not be loaded. Tap to retry" style={styles.errorBar} onPress={onRefresh}>
          <MaterialCommunityIcons name="wifi-off" size={18} color={colors.accentText} />
          <Text style={styles.errorText}>Could not load order updates. Tap to retry.</Text>
        </Touchable>
      )}

      <FlatList
        data={user ? items : []}
        keyExtractor={(i) => i.id}
        contentContainerStyle={[{ paddingBottom: hp(6), flexGrow: 1 }, columnStyle]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={empty}
        renderItem={({ item }) => {
          const unread = isUnread(item);
          return (
            <Touchable
              accessibilityRole="button"
              accessibilityLabel={`${unread ? 'Unread. ' : ''}${item.title}. ${item.body}. ${timeAgo(item.date)}`}
              style={[styles.item, unread && styles.itemUnread]}
              onPress={() => open(item)}
              activeOpacity={item.kind === 'order' ? 0.7 : 1}
            >
              <View style={styles.iconCircle}>
                <MaterialCommunityIcons name={item.icon} size={22} color={colors.primaryText} />
              </View>
              <View style={styles.itemBody}>
                <Text style={[styles.itemTitle, unread && styles.itemTitleUnread]}>{item.title}</Text>
                <Text style={styles.itemText}>{item.body}</Text>
                <Text style={styles.itemTime}>{timeAgo(item.date)}</Text>
              </View>
              {unread && <View style={styles.dot} />}
            </Touchable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: wp(3), paddingVertical: 8, gap: 4 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: TYPE.heading, fontWeight: '800', color: colors.text },
  link: { fontSize: TYPE.label, fontWeight: '700', color: colors.primaryText, paddingVertical: 8, paddingHorizontal: 4 },

  errorBar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: wp(4), marginBottom: 8, padding: 12, borderRadius: 12, backgroundColor: colors.accentSoft },
  errorText: { flex: 1, fontSize: TYPE.label, color: colors.accentText },

  item: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, paddingHorizontal: wp(5), paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  itemUnread: { backgroundColor: colors.primarySoft },
  iconCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  itemBody: { flex: 1 },
  itemTitle: { fontSize: TYPE.body, fontWeight: '600', color: colors.text },
  itemTitleUnread: { fontWeight: '800' },
  itemText: { fontSize: TYPE.label, color: colors.textSecondary, marginTop: 2, lineHeight: 20 },
  itemTime: { fontSize: TYPE.caption, color: colors.textTertiary, marginTop: 6 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent, marginTop: 6 },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: wp(8), gap: 10, paddingTop: hp(10) },
  emptyTitle: { fontSize: TYPE.heading, fontWeight: '800', color: colors.text, textAlign: 'center', marginTop: 8 },
  emptyText: { fontSize: TYPE.body, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  primaryBtn: { alignSelf: 'stretch', minHeight: 50, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  primaryBtnText: { color: colors.textInverse, fontSize: TYPE.body, fontWeight: '700' },
});
