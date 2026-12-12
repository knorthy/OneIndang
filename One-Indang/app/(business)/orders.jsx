import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { hp, wp } from '../../helpers/common';
import { useCart } from '../../context/CartContext';
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { TYPE } from '../../constants/type';

export default function OrdersScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const { orders } = useCart(); 

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Touchable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.primaryText} />
        </Touchable>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>

      <ColumnScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {orders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="receipt" size={64} color={colors.textTertiary} />
            <Text style={styles.emptyText}>No active orders yet.</Text>
            <Touchable accessibilityRole="button" onPress={() => router.navigate('/(business)/foodtripind')} style={styles.browseBtn}>
                <Text style={styles.browseText}>Browse Food</Text>
            </Touchable>
          </View>
        ) : (
          orders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.cardHeader}>
                <View>
                    <Text style={styles.restaurantName}>{order.restaurantName}</Text>
                    <Text style={styles.orderDate}>{order.date}</Text>
                </View>
                <View style={styles.statusBadge}>
                    <Text maxFontSizeMultiplier={1.3} style={styles.statusText}>{order.status}</Text>
                </View>
              </View>
              {order.status === 'Cancelled' && order.statusNote ? (
                <Text style={styles.orderDate}>Reason: {order.statusNote}</Text>
              ) : null}

              <View style={styles.divider} />

              <View style={styles.itemsContainer}>
                {order.items.map((item, index) => (
                    <Text key={index} style={styles.itemText} numberOfLines={1}>
                        {item.qty}x {item.name}
                    </Text>
                ))}
              </View>
              {order.status === 'Cancelled' && order.statusNote ? (
                <Text style={styles.orderDate}>Reason: {order.statusNote}</Text>
              ) : null}

              <View style={styles.divider} />

              <View style={styles.cardFooter}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>₱ {order.total}</Text>
              </View>
            </View>
          ))
        )}
      </ColumnScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceMuted },
  header: { flexDirection: 'row', alignItems: 'center', padding: wp(5), backgroundColor: colors.surface },
  backBtn: { marginRight: 15 },
  headerTitle: { fontSize: TYPE.title, fontWeight: 'bold', color: colors.primaryText },
  scrollContent: { padding: wp(5) },
  emptyContainer: { alignItems: 'center', marginTop: hp(15) },
  emptyText: { color: colors.textSecondary, fontSize: TYPE.body, marginTop: 10 },
  browseBtn: { marginTop: 15, backgroundColor: colors.accent, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20 },
  browseText: { color: colors.textInverse, fontWeight: 'bold' },
  orderCard: { backgroundColor: colors.surface, borderRadius: 12, padding: 15, marginBottom: 15 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  restaurantName: { fontSize: TYPE.body, fontWeight: 'bold', color: colors.primaryText },
  orderDate: { fontSize: TYPE.caption, color: colors.textSecondary, marginTop: 2 },
  statusBadge: { backgroundColor: colors.primarySoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { color: colors.primaryText, fontSize: TYPE.caption, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: colors.surfaceSunken, marginVertical: 10 },
  itemsContainer: { marginBottom: 5 },
  itemText: { fontSize: TYPE.label, color: colors.textSecondary, marginBottom: 2 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: TYPE.label, color: colors.textSecondary },
  totalValue: { fontSize: TYPE.body, fontWeight: 'bold', color: colors.accentText },
});