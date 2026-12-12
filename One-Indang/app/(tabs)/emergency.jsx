import React, { useState, useRef, useMemo, useCallback } from "react";
import {
  View,
  Text,
  Linking,
  Platform,
  TextInput,
  Alert,
} from "react-native";
import { Stack } from "expo-router";
import { wp } from "../../helpers/common";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import * as Clipboard from 'expo-clipboard';
import stylesMaker from '../../styles/emergencyStyles';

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

export default function EmergencyScreen() {
  const colors = useColors();
  const styles = useStyles(stylesMaker);
  const [searchQuery, setSearchQuery] = useState("");
  const [contentType, setContentType] = useState("hospitals");
  const bottomSheetRef = useRef(null);

  const snapPoints = useMemo(() => ["80%"], []);

  // Handle opening sheet - more reliable than expand()
  const handleOpenSheet = useCallback((type) => {
    setContentType(type);
    // Small delay ensures state is set before sheet opens
    setTimeout(() => {
      bottomSheetRef.current?.snapToIndex(0);
    }, 50);
  }, []);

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
    <GestureHandlerRootView style={{ flex: 1 }}>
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
              onPress={() => handleOpenSheet("hospitals")}
            >
              <MaterialCommunityIcons name="hospital-building" size={wp(8)} color={colors.teal} />
              <Text style={styles.actionBoxText}>Hospitals</Text>
            </Touchable>

            <Touchable accessibilityRole="button" 
              style={styles.actionBox} 
              onPress={() => handleOpenSheet("fire")}
            >
              <MaterialIcons name="local-fire-department" size={wp(8)} color={colors.teal} />
              <Text style={styles.actionBoxText}>Fire Protection</Text>
            </Touchable>
          </View>
        </ColumnScrollView>

        <BottomSheet
          ref={bottomSheetRef}
          index={-1}
          snapPoints={snapPoints}
          enablePanDownToClose
          backdropComponent={renderBackdrop}
          handleIndicatorStyle={{ backgroundColor: colors.fillStrong, width: wp(12) }}
          backgroundStyle={{ borderRadius: wp(10) }}
        >
          <View style={{ flex: 1 }}>
            {contentType === "hospitals" ? (
              <HospitalsContent onCall={dialNumber} onClose={() => bottomSheetRef.current?.close()} />
            ) : (
              <FireProtectionContent onCall={dialNumber} onClose={() => bottomSheetRef.current?.close()} />
            )}
          </View>
        </BottomSheet>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

