import React from 'react';
import { 
  StatusBar,
  Linking,
  View,
  Text
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { hp, wp } from '../../helpers/common';
import makeStyles from '../../styles/detailStyles';
import { SERVICES_DB } from '../../constants/detailData';
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ServiceDetailScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const { id } = useLocalSearchParams();
  const data = SERVICES_DB[id];

  if (!data) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <Text style={{padding: wp(5)}}>Service not found.</Text>
        <Touchable accessibilityRole="button" onPress={() => router.back()}><Text style={{color: colors.primaryText}}>Go Back</Text></Touchable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.surface} />

      {/* Header */}
      <View style={styles.header}>
        <Touchable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={hp(3)} color={colors.text} />
        </Touchable>
        <Text style={styles.headerTitle} numberOfLines={1}>{data.title}</Text>
        <View style={{ width: wp(10) }} />
      </View>

      <ColumnScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Office Info Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.logoPlaceholder}>
               <MaterialCommunityIcons name="bank-outline" size={hp(3.5)} color={colors.primaryText} />
            </View>
            <Text style={styles.officeName}>{data.office}</Text>
          </View>

          <View style={styles.contactRow}>
            <Ionicons name="location-outline" size={hp(2.5)} color={colors.textSecondary} style={{marginRight: wp(2)}} />
            <Text style={styles.contactText}>{data.address}</Text>
          </View>

          <View style={styles.contactRow}>
            <Ionicons name="mail-outline" size={hp(2.5)} color={colors.textSecondary} style={{marginRight: wp(2)}} />
            <Text style={[styles.contactText, {color: colors.primaryText}]}>{data.email}</Text>
          </View>
        </View>

        {/* About Section */}
        <Text style={styles.sectionTitle}>About the Service</Text>
        <Text style={styles.description}>{data.about}</Text>

        {/* Who May Avail */}
        {data.who && (
          <>
            <Text style={styles.sectionTitle}>Who may Avail</Text>
            <View style={styles.bulletList}>
              {data.who.map((item, index) => (
                <View key={index} style={styles.bulletItem}>
                  <Text style={styles.bulletPoint}>•</Text>
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Requirements */}
        {data.requirements && (
          <>
            <Text style={[styles.sectionTitle, {marginTop: hp(2.5)}]}>Requirements</Text>
            <View style={styles.bulletList}>
              {data.requirements.map((item, index) => (
                <View key={index} style={styles.bulletItem}>
                  <Text style={styles.bulletPoint}>•</Text>
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Services */}
        {data.services && (
          <>
            <Text style={[styles.sectionTitle, {marginTop: hp(2.5)}]}>Available Services</Text>
            <View style={styles.bulletList}>
              {data.services.map((item, index) => (
                <View key={index} style={styles.bulletItem}>
                  <Text style={styles.bulletPoint}>•</Text>
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Fees */}
        {data.fees && (
          <>
            <Text style={[styles.sectionTitle, {marginTop: hp(2.5)}]}>Applicable Fees</Text>
            <View style={styles.bulletList}>
              {data.fees.map((item, index) => (
                <View key={index} style={styles.bulletItem}>
                  <Text style={styles.bulletPoint}>•</Text>
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Process */}
        {data.process && (
          <>
            <Text style={[styles.sectionTitle, {marginTop: hp(2.5)}]}>Application Process</Text>
            <View style={styles.bulletList}>
              {data.process.map((item, index) => (
                <View key={index} style={styles.bulletItem}>
                  <Text style={styles.bulletPoint}>{index + 1}.</Text>
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <View style={{height: hp(12)}} />
      </ColumnScrollView>

      {/* Apply Button */}
      <View style={styles.footer}>
        <Touchable accessibilityRole="button" style={styles.applyButton} onPress={() => Linking.openURL(`mailto:${data.email}?subject=${encodeURIComponent(`Application: ${data.title}`)}`)}>
          <Text style={styles.applyButtonText}>Email the Office to Apply</Text>
        </Touchable>
      </View>

    </SafeAreaView>
  );
}