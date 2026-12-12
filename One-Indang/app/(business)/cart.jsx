import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  ToastAndroid
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { hp, wp } from '../../helpers/common';
import { useCart } from '../../context/CartContext';
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { TYPE } from '../../constants/type';

// --- UPSELL DATA ---
const UPSELL_ITEMS = [
    { id: 'u1', name: 'Siomai (4pcs)', price: 45.00, img: require('../../assets/images/foods/siomai.webp'), qty: 1 }, 
    { id: 'u2', name: 'Coke Regular', price: 35.00, img: require('../../assets/images/foods/coke.webp'), qty: 1 },
    { id: 'u3', name: 'Buchi (2pcs)', price: 40.00, img: require('../../assets/images/foods/buchi.webp'), qty: 1 },
];

export default function CartScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  
  const { cartItems, addToCart, removeFromCart, cartTotal } = useCart();
  const restaurantName = cartItems.length > 0 ? cartItems[0].restaurant : "Cart Empty";

  const DELIVERY_FEE = 59.00;
  const SERVICE_FEE = 5.00;
  const total = parseFloat(cartTotal) + DELIVERY_FEE + SERVICE_FEE;

  const handleAddUpsell = (item) => {
    addToCart(item, "Upsell Item");
    if (Platform.OS === 'android') {
        ToastAndroid.show(`${item.name} added!`, ToastAndroid.SHORT);
    }
  };

  const handleReviewPayment = () => {
    if (cartItems.length === 0) {
        Alert.alert("Empty Cart", "Please add items before checking out.");
        return;
    }
    router.push('/(business)/checkout');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Touchable accessibilityRole="button" accessibilityLabel="Close cart" onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color={colors.primaryText} />
        </Touchable>
        <View>
            <Text style={styles.headerTitle}>Cart</Text>
            <Text style={styles.headerSub}>{restaurantName}</Text>
        </View>
      </View>

      <ColumnScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Orders</Text>
            {cartItems.length === 0 ? (
                <Text style={styles.emptyText}>Your cart is empty.</Text>
            ) : (
                cartItems.map((item) => (
                    <View key={item.id} style={styles.cartItem}>
                        <View style={styles.itemImageContainer}>
                            <Image source={item.img} style={styles.itemImage} contentFit="contain" />
                        </View>
                        <View style={styles.itemInfo}>
                            <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                            <Text style={styles.itemPrice}>₱ {item.price.toFixed(2)}</Text>
                        </View>
                        
                        <View style={styles.qtyContainer}>
                            <Touchable accessibilityRole="button" accessibilityLabel="Decrease quantity" onPress={() => removeFromCart(item.id)} style={styles.qtyBtn}>
                                <Ionicons name="remove" size={16} color={colors.textSecondary} />
                            </Touchable>
                            <Text style={styles.qtyText}>{item.qty}</Text>
                            <Touchable accessibilityRole="button" accessibilityLabel="Increase quantity" onPress={() => addToCart(item, item.restaurant)} style={styles.qtyBtn}>
                                <Ionicons name="add" size={16} color={colors.textSecondary} />
                            </Touchable>
                        </View>
                    </View>
                ))
            )}
        </View>

        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Popular with your order</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.upsellScroll}>
                {UPSELL_ITEMS.map((item) => (
                    <View key={item.id} style={styles.upsellCard}>
                        <Image source={item.img} style={styles.upsellImg} contentFit="contain" />
                        <Text style={styles.upsellName} numberOfLines={1}>{item.name}</Text>
                        <Text style={styles.upsellPrice}>+ ₱{item.price.toFixed(2)}</Text>
                        <Touchable accessibilityRole="button" accessibilityLabel="Increase quantity" style={styles.upsellAdd} onPress={() => handleAddUpsell(item)}>
                            <Ionicons name="add" color={colors.textInverse} size={18} />
                        </Touchable>
                    </View>
                ))}
            </ScrollView>
        </View>

        <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>₱ {cartTotal.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
                <View style={{flexDirection:'row', alignItems:'center'}}>
                    <Text style={styles.summaryLabel}>Standard delivery</Text>
                    <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} style={{marginLeft:4}} />
                </View>
                <Text style={styles.summaryValue}>₱ {DELIVERY_FEE.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
                <View style={{flexDirection:'row', alignItems:'center'}}>
                    <Text style={styles.summaryLabel}>Service fee</Text>
                    <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} style={{marginLeft:4}} />
                </View>
                <Text style={styles.summaryValue}>₱ {SERVICE_FEE.toFixed(2)}</Text>
            </View>
        </View>

        <Touchable accessibilityRole="button" style={styles.voucherBtn}>
            <MaterialCommunityIcons name="ticket-percent-outline" size={24} color={colors.textSecondary} />
            <Text style={styles.voucherText}>Apply a voucher</Text>
        </Touchable>

        <View style={styles.cutleryRow}>
            <View style={{flexDirection:'row', alignItems:'center'}}>
                <MaterialCommunityIcons name="silverware-fork-knife" size={20} color={colors.textSecondary} />
                <Text style={styles.cutleryText}>Cutlery</Text>
            </View>
            <Ionicons name="toggle" size={40} color={colors.accentText} />
        </View>

      </ColumnScrollView>

      <View style={styles.footer}>
        <View style={styles.footerTotalRow}>
            <Text style={styles.footerTotalLabel}>Total <Text style={{fontWeight:'normal', fontSize: TYPE.caption}}>(incl. fees)</Text></Text>
            <Text style={styles.footerTotalValue}>₱ {total.toFixed(2)}</Text>
        </View>
        <Touchable accessibilityRole="button" style={styles.checkoutBtn} onPress={handleReviewPayment}>
            <Text style={styles.checkoutText}>Review payment and address</Text>
        </Touchable>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  header: { padding: wp(5), paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: 'row', alignItems: 'center' },
  closeBtn: { marginRight: 15 },
  headerTitle: { fontSize: TYPE.subtitle, fontWeight: 'bold', color: colors.primaryText },
  headerSub: { fontSize: TYPE.caption, color: colors.textSecondary },
  scrollContent: { paddingBottom: hp(20) },
  section: { padding: wp(5), borderBottomWidth: 8, borderBottomColor: colors.border },
  sectionTitle: { fontSize: TYPE.body, fontWeight: 'bold', marginBottom: 15, color: colors.primaryText },
  cartItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  itemImageContainer: { width: 60, height: 60, borderRadius: 8, backgroundColor: colors.surfaceMuted, justifyContent:'center', alignItems:'center', marginRight: 12 },
  itemImage: { width: '90%', height: '90%' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: TYPE.label, fontWeight: 'bold', color: colors.primaryText },
  itemPrice: { fontSize: TYPE.label, color: colors.textSecondary, marginTop: 4 },
  qtyContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 8 },
  qtyBtn: { padding: 5, width: 30, alignItems: 'center' },
  qtyText: { fontSize: TYPE.label, fontWeight: 'bold', paddingHorizontal: 5, color: colors.primaryText },
  upsellScroll: { flexDirection: 'row' },
  upsellCard: { width: 130, marginRight: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 10, alignItems: 'center' },
  upsellImg: { width: 70, height: 70, marginBottom: 5 },
  upsellName: { fontSize: TYPE.caption, fontWeight: 'bold', textAlign: 'center', marginBottom: 2, color: colors.primaryText },
  upsellPrice: { fontSize: TYPE.caption, color: colors.textSecondary, marginBottom: 5 },
  upsellAdd: { position: 'absolute', right: 5, bottom: 5, backgroundColor: colors.accent, borderRadius: 15, padding: 4, elevation: 2 },
  summaryContainer: { padding: wp(5) },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  summaryLabel: { fontSize: TYPE.label, color: colors.primaryText },
  summaryValue: { fontSize: TYPE.label, color: colors.primaryText },
  voucherBtn: { flexDirection: 'row', alignItems: 'center', marginHorizontal: wp(5), padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 8, justifyContent: 'center', marginBottom: 20 },
  voucherText: { marginLeft: 8, fontWeight: 'bold', color: colors.primaryText },
  cutleryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: wp(5), marginBottom: 10 },
  cutleryText: { marginLeft: 10, fontSize: TYPE.label, fontWeight: 'bold', color: colors.primaryText },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, padding: wp(5), elevation: 20 },
  footerTotalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  footerTotalLabel: { fontSize: TYPE.body, fontWeight: 'bold', color: colors.primaryText },
  footerTotalValue: { fontSize: TYPE.subtitle, fontWeight: 'bold', color: colors.primaryText },
  checkoutBtn: { backgroundColor: colors.primary, paddingVertical: 15, borderRadius: 8, alignItems: 'center' },
  checkoutText: { color: colors.textInverse, fontWeight: 'bold', fontSize: TYPE.body },
  emptyText: { color: colors.textSecondary, textAlign: 'center', marginTop: 10 }
});