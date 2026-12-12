import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { wp, hp } from '../helpers/common';
import Ionicons from "react-native-vector-icons/Ionicons";
import { useColors, useStyles } from '../hooks/use-colors';
import Touchable from './Touchable';
import { TYPE } from '../constants/type';

const HospitalsContent = ({ onCall, onClose }) => {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const data = [
    {
      title: "MV Santiago Medical & Diagnostic Center",
      address: "Poblacion 3, Indang, Cavite (Near Town Plaza)",
      numbers: ["(046) 460-5630", "0998-341-4278"]
    },
    {
      title: "Indang Municipal Health Center (RHU)",
      address: "Ambrocio Mojica St., Poblacion 4, Indang, Cavite",
      numbers: ["(046) 460-4708", "(046) 415-0624"]
    },
    {
      title: "Indang Municipal Health Office",
      address: "New Municipal Building, Indang, Cavite",
      numbers: ["(046) 415-0624"]
    }
  ];

  const copyToClipboard = async (num) => {
    await Clipboard.setStringAsync(num);
    Alert.alert("Copied", "Number copied to clipboard");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Indang Medical</Text>
        <Touchable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose}>
          <Ionicons name="close" size={wp(7)} color={colors.text} />
        </Touchable>
      </View>
      <BottomSheetScrollView showsVerticalScrollIndicator={false}>
        {data.map((item, idx) => (
          <View key={idx} style={styles.section}>
            <Text style={styles.stationName}>{item.title}</Text>
            <Text style={styles.address}>{item.address}</Text>
            {item.numbers.map((num, i) => (
              <View key={i} style={styles.numberRow}>
                <Text style={styles.numberText}>{num}</Text>
                <View style={styles.actions}>
                  <Touchable accessibilityRole="button" accessibilityLabel={`Call ${item.title} ${num}`} onPress={() => onCall(num)}>
                    <Ionicons name="call" size={wp(5.5)} color={colors.teal} style={{marginRight: 15}} />
                  </Touchable>
                  <Touchable accessibilityRole="button" accessibilityLabel={`Copy ${num}`} onPress={() => copyToClipboard(num)}>
                    <Ionicons name="copy-outline" size={wp(5.5)} color={colors.text} />
                  </Touchable>
                </View>
              </View>
            ))}
          </View>
        ))}
        <View style={{ height: 40 }} />
      </BottomSheetScrollView>
    </View>
  );
};

const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, paddingHorizontal: wp(6) },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp(2) },
  title: { fontSize: TYPE.heading, fontWeight: 'bold' },
  section: { marginBottom: hp(3) },
  stationName: { fontSize: TYPE.subtitle, fontWeight: 'bold', color: colors.text },
  address: { fontSize: TYPE.label, color: colors.textSecondary, marginVertical: hp(0.5) },
  numberRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surfaceMuted, padding: wp(4), borderRadius: wp(5), marginTop: hp(1) },
  numberText: { fontSize: TYPE.body, color: colors.text },
  actions: { flexDirection: 'row' }
});

export default HospitalsContent;