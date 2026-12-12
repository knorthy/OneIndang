import React, { useState } from 'react';
import { 
  Text, 
  View, 
  StatusBar,
  TextInput,
  Linking
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import stylesMaker from '../../styles/citizenStyles';
import { CITIZEN_GUIDE_DATA } from '../../constants/citizenData';
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CitizenGuideScreen() {
  const colors = useColors();
  const styles = useStyles(stylesMaker);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Helper to open links
  const openLink = (url) => {
    if(url) Linking.openURL(url).catch(err => console.error("Couldn't load page", err));
  };

  // --- SEARCH FILTER LOGIC ---
  const filteredData = CITIZEN_GUIDE_DATA.map(section => {
    // Filter items inside each category
    const matchingItems = section.items.filter(item => 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.address.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Only return the section if it has matching items
    if (matchingItems.length > 0) {
      return { ...section, items: matchingItems };
    }
    return null;
  }).filter(section => section !== null); // Remove null sections

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.surface} />
      
      {/* Header */}
      <View style={styles.header}>
        <Touchable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </Touchable>
        <Text style={styles.headerTitle}>Citizen Guide</Text>
        <View style={{ width: 40 }} /> 
      </View>

      <ColumnScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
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
             <Text style={{ color: colors.textTertiary, marginTop: 10 }}>No agencies found matching "{searchQuery}"</Text>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ColumnScrollView>
    </SafeAreaView>
  );
}