import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TextInput, Alert, Platform, KeyboardAvoidingView, Keyboard, Modal, ActivityIndicator 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router'; 
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';

import { wp } from '../../helpers/common';
import { useCart } from '../../context/CartContext';
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { TYPE } from '../../constants/type';

// Default Map Region (Indang, Cavite)
const INITIAL_REGION = {
  latitude: 14.1953,
  longitude: 120.8770,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

export default function CheckoutScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  
  const { cartTotal, placeOrder, cartItems } = useCart();
  
  // Use a fallback name if cart is empty (prevent crash after clearing)
  const [restaurantName, setRestaurantName] = useState("Restaurant");

  useEffect(() => {
     if (cartItems.length > 0) {
         setRestaurantName(cartItems[0].restaurant);
     }
  }, [cartItems]);

  const DELIVERY_FEE = 59.00;
  const SERVICE_FEE = 5.00;
  
  // This value updates live. It becomes 64.00 when cart is cleared.
  const currentTotal = (parseFloat(cartTotal || 0) + DELIVERY_FEE + SERVICE_FEE).toFixed(2);

  const [address, setAddress] = useState("Poblacion 1, Indang, Cavite");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");

  const [modalVisible, setModalVisible] = useState(false); 
  const [orderSuccessVisible, setOrderSuccessVisible] = useState(false); 
  const [isProcessing, setIsProcessing] = useState(false);

  // --- FIX: STORE THE TOTAL HERE BEFORE CLEARING CART ---
  const [frozenTotal, setFrozenTotal] = useState("0.00");

  const [mapRegion, setMapRegion] = useState(INITIAL_REGION);
  const [isGeocoding, setIsGeocoding] = useState(false);

  const handleOpenMap = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      let location = await Location.getCurrentPositionAsync({});
      setMapRegion({
        ...INITIAL_REGION,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    }
    setModalVisible(true);
  };

  const onRegionChangeComplete = (region) => {
    setMapRegion(region);
  };

  const confirmLocation = async () => {
    setIsGeocoding(true);
    try {
      let addressResponse = await Location.reverseGeocodeAsync({
        latitude: mapRegion.latitude,
        longitude: mapRegion.longitude
      });

      if (addressResponse.length > 0) {
        const addr = addressResponse[0];
        const street = addr.street || addr.name || '';
        const city = addr.city || addr.subregion || '';
        const region = addr.region || '';
        const formattedAddress = `${street}, ${city}, ${region}`.replace(/^, /, '');
        
        setAddress(formattedAddress || `${mapRegion.latitude.toFixed(5)}, ${mapRegion.longitude.toFixed(5)}`);
      }
      setModalVisible(false);
    } catch (error) {
      Alert.alert("Error", "Could not fetch address details. Using coordinates.");
      setAddress(`${mapRegion.latitude.toFixed(5)}, ${mapRegion.longitude.toFixed(5)}`);
      setModalVisible(false);
    } finally {
      setIsGeocoding(false);
    }
  };

  // --- UPDATED ORDER LOGIC ---
  const handlePlaceOrder = async () => {
    if (!address.trim()) {
      Alert.alert("Missing Address", "Please enter a delivery address.");
      return;
    }

    setIsProcessing(true);

    try {
        // 1. SAVE the total BEFORE clearing the cart
        setFrozenTotal(currentTotal);

        // 2. Place Order (This clears the cart context)
        await placeOrder({
            restaurantName,
            total: currentTotal,
            address,
            paymentMethod,
            note
        });

        // 3. Show Success Modal
        setIsProcessing(false);
        setOrderSuccessVisible(true);

    } catch (error) {
        setIsProcessing(false);
        Alert.alert("Order Failed", "Something went wrong. Please try again.");
    }
  };

  const handleSuccessDismiss = () => {
      setOrderSuccessVisible(false);
      if (router.canDismiss()) {
        router.dismiss(2); 
      }
      router.push('/(business)/orders');
  };

  const handleSelectPayment = (method) => {
    if (method === 'GCash' || method === 'Card') {
        Alert.alert("Unavailable", "This payment method is currently unavailable. Please use Cash on Delivery.");
        return;
    }
    setPaymentMethod(method);
  };

  const PaymentOption = ({ method, icon, label }) => {
    const isUnavailable = method !== 'Cash';
    return (
        <Touchable accessibilityRole="button" 
          style={[
            styles.paymentOption, 
            paymentMethod === method && styles.activePaymentOption,
            isUnavailable && styles.unavailableOption
          ]} 
          onPress={() => handleSelectPayment(method)}
          activeOpacity={0.7}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <MaterialCommunityIcons 
                name={icon} 
                size={24} 
                color={paymentMethod === method ? colors.accentText : (isUnavailable ? colors.textTertiary : colors.textSecondary)} 
            />
            <View>
                <Text style={[
                    styles.paymentText, 
                    paymentMethod === method && styles.activePaymentText,
                    isUnavailable && { color: colors.textTertiary }
                ]}>
                    {label}
                </Text>
                {isUnavailable && <Text style={styles.unavailableText}>Currently Unavailable</Text>}
            </View>
          </View>
          <View style={[styles.radioCircle, paymentMethod === method && styles.activeRadioCircle]}>
            {paymentMethod === method && <View style={styles.radioDot} />}
          </View>
        </Touchable>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* --- SUCCESS MODAL --- */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={orderSuccessVisible}
        onRequestClose={handleSuccessDismiss}
      >
        <View style={styles.modalOverlay}>
            <View style={styles.successCard}>
                <View style={styles.successIconContainer}>
                    <Ionicons name="checkmark-circle" size={80} color={colors.success} />
                </View>
                
                <Text style={styles.successTitle}>Order Placed!</Text>
                <Text style={styles.successSubtitle}>
                    Your order from <Text style={{fontWeight: 'bold', color: colors.primaryText}}>{restaurantName}</Text> has been received and is being prepared.
                </Text>

                <View style={styles.orderSummaryBox}>
                    <View style={styles.summaryRowSimple}>
                        <Text style={styles.summaryLabelSimple}>Total Amount:</Text>
                        {/* USE FROZEN TOTAL HERE */}
                        <Text style={styles.summaryValueSimple}>₱{frozenTotal}</Text>
                    </View>
                    <View style={styles.summaryRowSimple}>
                        <Text style={styles.summaryLabelSimple}>Payment:</Text>
                        <Text style={styles.summaryValueSimple}>{paymentMethod}</Text>
                    </View>
                </View>

                <Touchable accessibilityRole="button" style={styles.trackOrderBtn} onPress={handleSuccessDismiss}>
                    <Text style={styles.trackOrderText}>Track My Order</Text>
                </Touchable>
            </View>
        </View>
      </Modal>

      {/* --- MAP MODAL --- */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.mapContainer}>
            <MapView
                style={styles.map}
                provider={PROVIDER_GOOGLE}
                initialRegion={INITIAL_REGION}
                region={mapRegion}
                onRegionChangeComplete={onRegionChangeComplete}
            />
            
            <View style={styles.markerFixed}>
                <Ionicons name="location" size={48} color={colors.accentText} style={{ marginBottom: 24 }} />
            </View>

            <View style={styles.mapHeader}>
                <Touchable accessibilityRole="button" accessibilityLabel="Close map" onPress={() => setModalVisible(false)} style={styles.closeMapBtn}>
                    <Ionicons name="close" size={24} color={colors.text} />
                </Touchable>
                <Text style={styles.mapTitle}>Pin Location</Text>
            </View>

            <View style={styles.mapFooter}>
                <Text style={styles.mapInstruction}>Drag map to pin your exact location</Text>
                <Touchable accessibilityRole="button" style={styles.confirmLocationBtn} onPress={confirmLocation} disabled={isGeocoding}>
                    {isGeocoding ? (
                        <ActivityIndicator color={colors.textInverse} />
                    ) : (
                        <Text style={styles.confirmLocationText}>Confirm Location</Text>
                    )}
                </Touchable>
            </View>
        </View>
      </Modal>

      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : undefined} 
        style={{ flex: 1 }}
      >
        <View style={styles.flexContainer}>
          
          <View style={styles.header}>
            <Touchable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color={colors.primaryText} />
            </Touchable>
            <Text style={styles.headerTitle}>Checkout</Text>
          </View>

          <ColumnScrollView 
            showsVerticalScrollIndicator={false} 
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                 <Text style={styles.sectionTitle}>Delivery Address</Text>
                 <Touchable accessibilityRole="button" onPress={handleOpenMap}>
                    <Text style={styles.mapLinkText}>Set on Map</Text>
                 </Touchable>
              </View>

              <View style={styles.addressBox}>
                <View style={styles.mapPreview}>
                  <Ionicons name="location" size={28} color={colors.accentText} />
                </View>
                <View style={styles.addressInputContainer}>
                  <Text style={styles.addressLabel}>Street / Area</Text>
                  <TextInput accessibilityLabel="Enter delivery address" 
                    style={styles.addressInput}
                    value={address}
                    onChangeText={setAddress}
                    placeholder="Enter delivery address"
                    returnKeyType="done"
                    blurOnSubmit={true}
                    onSubmitEditing={Keyboard.dismiss} 
                    multiline={true} 
                  />
                </View>
              </View>

              <View style={styles.noteContainer}>
                <Ionicons name="create-outline" size={20} color={colors.textSecondary} style={{marginRight: 8}} />
                <TextInput accessibilityLabel="Add a note (e.g. Red gate)" 
                  style={styles.noteInput}
                  value={note}
                  onChangeText={setNote}
                  placeholder="Add a note (e.g. Red gate)"
                  returnKeyType="done"
                  blurOnSubmit={true}
                />
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Payment Method</Text>
              <PaymentOption method="Cash" icon="cash" label="Cash on Delivery" />
              <PaymentOption method="GCash" icon="wallet" label="GCash" />
              <PaymentOption method="Card" icon="credit-card" label="Credit/Debit Card" />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Summary</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Amount</Text>
                {/* USE CURRENT TOTAL HERE (LIVE) */}
                <Text style={styles.summaryTotal}>₱ {currentTotal}</Text>
              </View>
            </View>

          </ColumnScrollView>

          <View style={styles.footer}>
            <View style={styles.footerTextContainer}>
              <Text style={styles.footerTotalLabel}>Total to Pay</Text>
              <Text style={styles.footerTotalValue}>₱ {currentTotal}</Text>
            </View>
            <Touchable accessibilityRole="button" 
                style={[styles.placeOrderBtn, isProcessing && { opacity: 0.7 }]} 
                onPress={handlePlaceOrder}
                disabled={isProcessing}
            >
              {isProcessing ? (
                  <ActivityIndicator size="small" color={colors.textInverse} />
              ) : (
                  <Text style={styles.placeOrderText}>Place Order</Text>
              )}
            </Touchable>
          </View>

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  flexContainer: { flex: 1, flexDirection: 'column' },
  header: { flexDirection: 'row', alignItems: 'center', padding: wp(5), backgroundColor: colors.surface, elevation: 2 },
  backBtn: { marginRight: 15 },
  headerTitle: { fontSize: TYPE.title, fontWeight: 'bold', color: colors.primaryText },
  scrollContent: { padding: wp(5) },
  section: { marginBottom: 25 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: TYPE.body, fontWeight: 'bold', color: colors.primaryText },
  mapLinkText: { color: colors.accentText, fontWeight: 'bold', fontSize: TYPE.label },
  addressBox: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 12, padding: 15, elevation: 2, alignItems: 'center' },
  mapPreview: { width: 45, height: 45, borderRadius: 25, backgroundColor: colors.accentSoft, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  addressInputContainer: { flex: 1 },
  addressLabel: { fontSize: TYPE.caption, color: colors.textSecondary, marginBottom: 2 },
  addressInput: { fontSize: TYPE.body, color: colors.text, fontWeight: '500', padding: 0, maxHeight: 60 },
  noteContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 12, backgroundColor: colors.surface, padding: 12, borderRadius: 12, elevation: 1 },
  noteInput: { flex: 1, fontSize: TYPE.label, color: colors.text, padding: 0 },
  paymentOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface, padding: 15, borderRadius: 12, marginBottom: 10, elevation: 1, borderWidth: 1, borderColor: 'transparent' },
  activePaymentOption: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  unavailableOption: { opacity: 0.7, backgroundColor: colors.surfaceMuted },
  paymentText: { fontSize: TYPE.body, color: colors.text, marginLeft: 12, fontWeight: '500' },
  activePaymentText: { color: colors.accentText, fontWeight: '700' },
  unavailableText: { fontSize: TYPE.caption, color: colors.textTertiary, marginLeft: 12, marginTop: 2 },
  radioCircle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.borderStrong, justifyContent: 'center', alignItems: 'center' },
  activeRadioCircle: { borderColor: colors.accent },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface, padding: 15, borderRadius: 12 },
  summaryLabel: { fontSize: TYPE.body, color: colors.primaryText },
  summaryTotal: { fontSize: TYPE.subtitle, fontWeight: 'bold', color: colors.accentText },
  footer: { backgroundColor: colors.surface, padding: wp(5), borderTopWidth: 1, borderTopColor: colors.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 10 },
  footerTextContainer: { justifyContent: 'center' },
  footerTotalLabel: { fontSize: TYPE.caption, color: colors.textSecondary },
  footerTotalValue: { fontSize: TYPE.title, fontWeight: 'bold', color: colors.primaryText },
  placeOrderBtn: { backgroundColor: colors.accent, paddingVertical: 14, paddingHorizontal: 30, borderRadius: 10, elevation: 3 },
  placeOrderText: { color: colors.textInverse, fontWeight: 'bold', fontSize: TYPE.body },
  mapContainer: { flex: 1, position: 'relative' },
  map: { flex: 1 },
  markerFixed: { position: 'absolute', top: '50%', left: '50%', marginLeft: -24, marginTop: -48, alignItems: 'center', justifyContent: 'center' },
  mapHeader: { position: 'absolute', top: Platform.OS === 'ios' ? 50 : 40, left: 20, right: 20, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.overlay, padding: 10, borderRadius: 8, elevation: 4 },
  closeMapBtn: { padding: 5 },
  mapTitle: { fontSize: TYPE.body, fontWeight: 'bold', marginLeft: 15, color: colors.text },
  mapFooter: { position: 'absolute', bottom: 30, left: 20, right: 20, backgroundColor: colors.surface, padding: 20, borderRadius: 15, elevation: 10, alignItems: 'center' },
  mapInstruction: { fontSize: TYPE.label, color: colors.textSecondary, marginBottom: 15 },
  confirmLocationBtn: { backgroundColor: colors.accent, width: '100%', paddingVertical: 15, borderRadius: 10, alignItems: 'center' },
  confirmLocationText: { color: colors.textInverse, fontWeight: 'bold', fontSize: TYPE.body },

  // --- MODAL STYLES ---
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  successCard: {
    width: '85%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    elevation: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  successIconContainer: {
    marginBottom: 15,
  },
  successTitle: {
    fontSize: TYPE.heading,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: TYPE.label,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20
  },
  orderSummaryBox: {
    width: '100%',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    padding: 15,
    marginBottom: 20
  },
  summaryRowSimple: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  summaryLabelSimple: {
    fontSize: TYPE.label,
    color: colors.textSecondary
  },
  summaryValueSimple: {
    fontSize: TYPE.label,
    fontWeight: '700',
    color: colors.text
  },
  trackOrderBtn: {
    width: '100%',
    backgroundColor: colors.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2
  },
  trackOrderText: {
    color: colors.textInverse,
    fontSize: TYPE.body,
    fontWeight: '700'
  }
});