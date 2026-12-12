import React, { useState } from 'react';
import { Text, View, TextInput, Linking } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import stylesMaker from '../styles/citizenStyles';
import { CITIZEN_GUIDE_DATA } from '../constants/citizenData';
import { useColors, useStyles } from '../hooks/use-colors';
import { useContent } from '../hooks/use-content';
import Touchable from './Touchable';
import { reportError } from '../services/monitoring';

/** Offices, hours and phone numbers. Lives under the Citizen Guide tab of the Services screen. */
export default function CitizenGuide() {
  const colors = useColors();
  const styles = useStyles(stylesMaker);
  const [searchQuery, setSearchQuery] = useState('');

  const openLink = (url) => {
    if (url) Linking.openURL(url).catch((err) => reportError(err, 'open link'));
  };

  const offices = useContent('offices', CITIZEN_GUIDE_DATA);
  const filteredData = offices.map(section => {
    const matchingItems = section.items.filter(item =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.address.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return matchingItems.length > 0 ? { ...section, items: matchingItems } : null;
  }).filter(section => section !== null);

  return (
    <>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
         <Ionicons name="search" size={20} color={colors.textTertiary} style={styles.searchIcon} />
         <TextInput accessibilityLabel="Search agencies (e.g. Police, SSS)" 
           placeholder="Search agencies (e.g. Police, SSS)..." 
           placeholderTextColor={colors.textTertiary}
           style={styles.searchInput}
           value={searchQuery}
           onChangeText={setSearchQuery} // Updates state as you type
         />
         {searchQuery.length > 0 && (
           <Touchable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setSearchQuery('')}>
             <Ionicons name="close-circle" size={20} color={colors.textTertiary} />
           </Touchable>
         )}
      </View>

      {/* Content Loop */}
      {filteredData.length > 0 ? (
        filteredData.map((section, index) => (
          <View key={index} style={styles.sectionContainer}>
            <Text style={styles.categoryTitle}>{section.category}</Text>
            
            {section.items.map((item, i) => (
              <View key={i} style={styles.card}>
                {/* Card Header: Icon + Title */}
                <View style={styles.cardHeader}>
                  <View style={styles.logoBox}>
                    <MaterialCommunityIcons name="office-building" size={32} color={colors.text} />
                  </View>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                </View>

                {/* Card Details */}
                <View style={styles.cardBody}>
                  
                  {/* Address */}
                  {item.address && (
                    <View style={styles.detailRow}>
                      <Ionicons name="location-outline" size={18} color={colors.text} style={styles.detailIcon} />
                      <Text style={styles.detailText}>{item.address}</Text>
                    </View>
                  )}

                  {/* Hours */}
                  {item.hours && (
                    <View style={styles.detailRow}>
                      <Ionicons name="time-outline" size={18} color={colors.text} style={styles.detailIcon} />
                      <Text style={styles.detailText}>{item.hours}</Text>
                    </View>
                  )}

                  {/* Website */}
                  {item.website ? (
                    <Touchable accessibilityRole="button" onPress={() => openLink(item.website)} style={styles.detailRow}>
                      <MaterialCommunityIcons name="web" size={18} color={colors.info} style={styles.detailIcon} />
                      <Text style={[styles.detailText, styles.linkText]}>Visit Website</Text>
                    </Touchable>
                  ) : null}

                  {/* Phone */}
                  {item.phone && item.phone !== "N/A" && (
                    <Touchable accessibilityRole="button" onPress={() => openLink(`tel:${item.phone}`)} style={styles.detailRow}>
                      <Ionicons name="call-outline" size={18} color={colors.info} style={styles.detailIcon} />
                      <Text style={[styles.detailText, styles.linkText]}>{item.phone}</Text>
                    </Touchable>
                  )}

                </View>
              </View>
            ))}
          </View>
        ))
      ) : (
        /* Empty State */
        <View style={{ alignItems: 'center', marginTop: 50 }}>
           <Ionicons name="search-outline" size={50} color={colors.textTertiary} />
           <Text style={{ color: colors.textTertiary, marginTop: 10 }}>No agencies found matching &ldquo;{searchQuery}&rdquo;</Text>
        </View>
      )}

    </>
  );
}
