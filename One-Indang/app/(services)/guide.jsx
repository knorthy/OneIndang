import React, { useState } from 'react';
import { 
  StatusBar,
  Text,
  View,
  TextInput,
  Keyboard,
  Alert
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { hp, wp } from '../../helpers/common';
import makeStyles from '../../styles/guideStyles';
import { GUIDE_DATA } from '../../constants/guideData';
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TYPE } from '../../constants/type';

export default function GuideScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const { categoryId } = useLocalSearchParams();
  const data = GUIDE_DATA[categoryId];
  
  const [searchText, setSearchText] = useState('');
  const [expandedOffice, setExpandedOffice] = useState(null);

  const toggleOffice = (index) => {
    if (searchText.length > 0) return; 
    if (expandedOffice === index) {
      setExpandedOffice(null);
    } else {
      setExpandedOffice(index);
    }
  };

  const openPdf = (itemName) => {
    Alert.alert(itemName, "A downloadable copy is not available in the app yet. Ask the office for the current requirements.");
  };

  const getFilteredOffices = () => {
    if (!data) return [];
    if (searchText.trim() === '') return data.offices;

    const lowerText = searchText.toLowerCase();
    return data.offices.reduce((acc, office) => {
      const officeNameMatches = office.name.toLowerCase().includes(lowerText);
      const matchingItems = office.items.filter(item => 
        item.toLowerCase().includes(lowerText)
      );

      if (officeNameMatches) {
        acc.push(office);
      } else if (matchingItems.length > 0) {
        acc.push({ ...office, items: matchingItems });
      }
      return acc;
    }, []);
  };

  const filteredOffices = getFilteredOffices();

  if (!data) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
           <Touchable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()}><Ionicons name="arrow-back" size={24} /></Touchable>
           <Text style={{marginLeft: 10, fontSize: TYPE.body}}>Category &ldquo;{categoryId}&rdquo; not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.surface} />

      {/* Header */}
      <View style={styles.header}>
        <Touchable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={hp(3.5)} color={colors.primaryText} />
        </Touchable>
        <Text style={styles.headerTitle} numberOfLines={1}>{data.title}</Text>
        <View style={{ width: wp(8) }} /> 
      </View>

      <ColumnScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={hp(2.5)} color={colors.textTertiary} style={styles.searchIcon} />
          <TextInput accessibilityLabel="Search Services" 
            style={styles.searchInput} 
            placeholder="Search Services..." 
            placeholderTextColor={colors.textTertiary}
            value={searchText}
            onChangeText={setSearchText}
            autoCorrect={false}
          />
          {searchText.length > 0 && (
            <Touchable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => { setSearchText(''); Keyboard.dismiss(); }}>
               <Ionicons name="close-circle" size={hp(2.5)} color={colors.textTertiary} />
            </Touchable>
          )}
        </View>

        {/* Results List */}
        {filteredOffices.length > 0 ? (
          filteredOffices.map((office, index) => {
            const isExpanded = searchText.length > 0 ? true : expandedOffice === index;
            const uniqueKey = office.name; 

            return (
              <View key={uniqueKey} style={styles.officeContainer}>
                <Touchable accessibilityRole="button" 
                  style={[styles.officeHeader, isExpanded && styles.officeHeaderExpanded]} 
                  onPress={() => toggleOffice(index)}
                  activeOpacity={0.7}
                  disabled={searchText.length > 0} 
                >
                  <Text style={styles.officeTitle}>{office.name}</Text>
                  {searchText.length === 0 && (
                    <Ionicons 
                      name={isExpanded ? "remove" : "add"} 
                      size={hp(3)} 
                      color={colors.text} 
                    />
                  )}
                </Touchable>

                {isExpanded && (
                  <View style={styles.itemsContainer}>
                    {office.items.map((item, i) => (
                      <Touchable accessibilityRole="button" 
                        key={i} 
                        style={styles.itemRow}
                        onPress={() => openPdf(item)}
                      >
                        <View style={styles.pdfIcon}>
                          <MaterialCommunityIcons name="file-document-outline" size={hp(3)} color={colors.accentText} />
                        </View>
                        <Text style={styles.itemText}>{item}</Text>
                        <Ionicons name="arrow-forward-outline" size={hp(2)} color={colors.textTertiary} style={{marginLeft: 'auto'}} />
                      </Touchable>
                    ))}
                  </View>
                )}
              </View>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={hp(6)} color={colors.textTertiary} />
            <Text style={styles.emptyText}>No results found for &ldquo;{searchText}&rdquo;</Text>
          </View>
        )}

        <View style={{height: hp(5)}} />
      </ColumnScrollView>
    </SafeAreaView>
  );
}