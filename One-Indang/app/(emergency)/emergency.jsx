import React, { useState, useRef, useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Linking,
  Platform,
  TextInput,
  Alert,
} from "react-native";
import { Stack } from "expo-router";
import { hp, wp } from "../../helpers/common";
import * as Clipboard from 'expo-clipboard';

// GORHOM BOTTOM SHEET IMPORTS
import BottomSheet, { BottomSheetBackdrop } from "@gorhom/bottom-sheet";

// COMPONENT IMPORTS
import HospitalsContent from "../../components/hospitals";
import SlideToCall911 from "../../components/SlideToCall911";
import FireProtectionContent from "../../components/fireprotection";

// Icons
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TYPE } from '../../constants/type';

export default function EmergencyScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const [searchQuery, setSearchQuery] = useState("");
  const [contentType, setContentType] = useState("hospitals");
  const bottomSheetRef = useRef(null);

  const snapPoints = useMemo(() => ["70%"], []);

  const handleSheetOpen = (type) => {
    setContentType(type);
    bottomSheetRef.current?.expand();
  };

  const handleSheetClose = () => {
    bottomSheetRef.current?.close();
  };

  const dialNumber = (number) => {
    const cleanNumber = number.replace(/[^0-9+]/g, "");
    let phoneNumber =
      Platform.OS === "android" ? `tel:${cleanNumber}` : `telprompt:${cleanNumber}`;
    Linking.openURL(phoneNumber).catch((err) =>
      console.error("Failed to open dialer", err)
    );
  };

  const copyToClipboard = async (number, label) => {
    await Clipboard.setStringAsync(number);
    Alert.alert("Copied!", `${label} number has been copied.`);
  };

  const hotlines = [
    { label: "Indang Police", number: "0917-542-0193", rawNumber: "09175420193" },
    { label: "Indang COMCEN", number: "0917-843-1555", rawNumber: "09178431555" },
    { label: "Indang MDRRMO", number: "(046) 415-0624", rawNumber: "0464150624" },
  ];

  const filteredHotlines = hotlines.filter(
    (item) =>
      item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.number.includes(searchQuery)
  );

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    []
  );

  return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <Stack.Screen options={{ headerShown: false }} />

        <View style={styles.appHeader}>
          <Text style={styles.headerTitle}>Emergency</Text>
          <Touchable accessibilityRole="button" accessibilityLabel="Notifications" style={styles.iconCircle} onPress={() => Alert.alert("Notifications", "No new emergency alerts at this time.")}>
            <Ionicons name="notifications-outline" size={wp(6)} color={colors.primaryText} />
          </Touchable>
        </View>

        <View style={styles.searchSection}>
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={wp(5)} color={colors.textTertiary} />
            <TextInput accessibilityLabel="Search local services"
              style={styles.searchInput}
              placeholder="Search local services..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <ColumnScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPadding}>
          
          <View style={styles.mainCard}>
            <View style={styles.cardHeaderRow}>
              <MaterialCommunityIcons name="alarm-light" size={wp(6)} color={colors.accentText} />
              <Text style={styles.cardHeaderText}>For Emergencies, Call 911</Text>
            </View>
            <SlideToCall911 onCall={() => dialNumber("911")} />
          </View>

          <View style={styles.mainCard}>
            <Text style={styles.sectionTitle}>Local Hotlines</Text>
            <Text style={styles.comcenDescription}>
                The Central Communications Center (COMCEN) is available for emergency assistance.
            </Text>
            
            <View style={styles.hotlineListContainer}>
              {filteredHotlines.map((item, index) => (
                <View key={index} style={styles.hotlineRow}>
                  <View style={styles.hotlineInfo}>
                    <Text style={styles.hotlineText} numberOfLines={1}>
                      <Text style={styles.boldLabel}>{item.label}: </Text>
                      {item.number}
                    </Text>
                  </View>
                  <View style={styles.rowActions}>
                    <Touchable accessibilityRole="button" accessibilityLabel={`Call ${item.label}`} style={styles.actionIcon} onPress={() => dialNumber(item.rawNumber)}>
                      <Ionicons name="call" size={wp(4.5)} color={colors.accentText} />
                    </Touchable>
                    <Touchable accessibilityRole="button" accessibilityLabel={`Copy ${item.label} number`} style={styles.actionIcon} onPress={() => copyToClipboard(item.number, item.label)}>
                      <Ionicons name="copy-outline" size={wp(4.5)} color={colors.primaryText} />
                    </Touchable>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.quickActionsRow}>
            <Touchable accessibilityRole="button" 
              style={styles.actionBox} 
              onPress={() => handleSheetOpen("hospitals")}
            >
              <MaterialCommunityIcons name="hospital-building" size={wp(8)} color={colors.teal} />
              <Text style={styles.actionBoxText}>Hospitals</Text>
            </Touchable>

            <Touchable accessibilityRole="button" 
              style={styles.actionBox} 
              onPress={() => handleSheetOpen("fire")}
            >
              <MaterialIcons name="local-fire-department" size={wp(8)} color={colors.teal} />
              <Text style={styles.actionBoxText}>Fire Protection</Text>
            </Touchable>
          </View>
        </ColumnScrollView>

        <BottomSheet
          ref={bottomSheetRef}
          snapPoints={snapPoints}
          enablePanDownToClose
          onClose={handleSheetClose}
          backdropComponent={renderBackdrop}
          handleIndicatorStyle={{ backgroundColor: colors.fillStrong, width: wp(12) }}
          backgroundStyle={{ borderRadius: wp(10) }}
        >
          <View style={{ flex: 1 }}>
            {contentType === "hospitals" ? (
              <HospitalsContent onCall={dialNumber} onClose={handleSheetClose} />
            ) : (
              <FireProtectionContent onCall={dialNumber} onClose={handleSheetClose} />
            )}
          </View>
        </BottomSheet>
      </SafeAreaView>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  
  container: { flex: 1, backgroundColor: colors.canvas },
  appHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: wp(5), paddingTop: hp(4), paddingBottom: hp(1) },
  headerTitle: { fontSize: TYPE.hero, fontWeight: "900", color: colors.primaryText },
  iconCircle: { backgroundColor: colors.surface, padding: wp(2.5), borderRadius: wp(10), elevation: 3 },
  searchSection: { paddingHorizontal: wp(5), marginVertical: hp(2) },
  searchBar: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, paddingHorizontal: wp(4), minHeight: hp(6), borderRadius: wp(10), elevation: 2 },
  searchInput: { flex: 1, marginLeft: wp(2), fontSize: TYPE.body },
  scrollPadding: { paddingBottom: hp(5) },
  mainCard: { backgroundColor: colors.surface, marginHorizontal: wp(5), marginBottom: hp(2), borderRadius: wp(5), padding: wp(5), elevation: 2 },
  cardHeaderRow: { flexDirection: "row", alignItems: "center", marginBottom: hp(2) },
  cardHeaderText: { fontSize: TYPE.body, fontWeight: "700", marginLeft: wp(2), color: colors.text },
  sliderTrack: { height: hp(7), backgroundColor: colors.accentSoft, borderRadius: wp(10), borderWidth: 1, borderColor: colors.accentSoft, justifyContent: "center", alignItems: "center", overflow: "hidden", position: 'relative' },
  sliderContent: { width: '100%', alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  sliderText: { color: colors.accentText, fontWeight: "700", fontSize: TYPE.body },
  arrowPos: { position: "absolute", right: wp(5) },
  sliderKnob: { position: "absolute", left: 5, width: hp(6), height: hp(6), backgroundColor: colors.accent, borderRadius: wp(10), justifyContent: "center", alignItems: "center", elevation: 5, zIndex: 10 },
  sectionTitle: { fontSize: TYPE.title, fontWeight: "900", color: colors.primaryText, marginBottom: hp(0.8) },
  comcenDescription: { fontSize: TYPE.label, color: colors.textSecondary, lineHeight: 20, marginBottom: hp(1) },
  hotlineListContainer: { marginTop: hp(0.5) },
  hotlineRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: colors.surfaceMuted, padding: wp(3), borderRadius: wp(4), borderWidth: 1, borderColor: colors.border, marginTop: hp(1) },
  hotlineInfo: { flex: 1, marginRight: wp(2) },
  hotlineText: { fontSize: TYPE.label, color: colors.primaryText },
  boldLabel: { fontWeight: "900" },
  rowActions: { flexDirection: "row", alignItems: "center" },
  actionIcon: { backgroundColor: colors.canvas, padding: wp(2.5), borderRadius: wp(4), marginLeft: wp(2), borderWidth: 1, borderColor: colors.border },
  quickActionsRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: wp(5) },
  actionBox: { backgroundColor: colors.surface, width: wp(43), paddingVertical: hp(3), alignItems: "center", borderRadius: wp(5), elevation: 2 },
  actionBoxText: { marginTop: hp(1), fontWeight: "700", color: colors.primaryText },
});