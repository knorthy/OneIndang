import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TextInput } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useColors, useStyles } from '../hooks/use-colors';
import Touchable from './Touchable';
import ColumnScrollView from './ColumnScrollView';
import { hp } from '../helpers/common';
import makeStyles from '../styles/categoryStyles';

// One searchable, filterable list for every business category. `config`
// (constants/categoryConfigs.js) supplies the data and labels; a tap opens category-detail.
export default function CategoryScreen({ config }) {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const filterField = config.filterField ?? 'category';

  const openDetail = (item) =>
    router.push({ pathname: '/(business)/category-detail', params: { category: config.key, id: item.id } });

  const filteredData = useMemo(() => {
    const category = config.filters[activeIndex];
    const q = searchQuery.toLowerCase();
    return config.data.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q);
      return matchesSearch && (category === 'All' || item[filterField] === category);
    });
  }, [config, filterField, searchQuery, activeIndex]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen options={{ headerShown: false }} />

      <ColumnScrollView stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(5) }}>
        <View style={styles.headerBox}>
          <Touchable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.primaryText} />
          </Touchable>
          <Text style={styles.headerTitle}>{config.title}</Text>
        </View>

        <View style={styles.stickyContainer}>
          <View style={styles.searchContainer}>
            <View style={styles.searchBar}>
              <TextInput accessibilityLabel={config.searchLabel}
                placeholder={`${config.searchLabel}...`}
                style={styles.searchInput}
                placeholderTextColor={colors.textTertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <Ionicons name={config.searchIcon} size={20} color={colors.primaryText} />
            </View>
          </View>

          <View style={styles.filterRowContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
              {config.filters.map((filter, index) => (
                <Touchable accessibilityRole="button" accessibilityState={{ selected: activeIndex === index }}
                  key={filter}
                  onPress={() => setActiveIndex(index)}
                  style={[
                    styles.filterPill,
                    config.accentBorder && { borderColor: colors[config.accentBorder] },
                    activeIndex === index && styles.activePill,
                  ]}
                >
                  <Text maxFontSizeMultiplier={1.3} style={[styles.filterText, activeIndex === index && styles.activeFilterText]}>{filter}</Text>
                </Touchable>
              ))}
            </ScrollView>
          </View>
        </View>

        <View style={styles.listContent}>
          {filteredData.map((item) => (
            <Touchable accessibilityRole="button" key={item.id} style={styles.itemContainer} activeOpacity={0.8} onPress={() => openDetail(item)}>
              <View style={styles.imageWrapper}>
                <Image source={{ uri: item.image }} alt={item.name ?? ""} style={styles.bizImage} />
                {item.verified && (
                  <View style={styles.checkBadge}>
                    <Ionicons name={config.verifiedIcon} size={14} color={colors.accentText} />
                  </View>
                )}
              </View>

              <View style={styles.infoWrapper}>
                <View style={styles.titleRow}>
                  <Text style={styles.bizName} numberOfLines={1}>{item.name}</Text>
                  {item.tag && (
                    <View style={styles.labelBadge}><Text maxFontSizeMultiplier={1.3} style={styles.labelText}>{item.tag}</Text></View>
                  )}
                </View>
                <Text style={styles.bizSub} numberOfLines={1}>{item.sub}</Text>
                <View style={styles.locationRow}>
                  <Ionicons name="location-sharp" size={14} color={colors[config.locationIconTone ?? 'textTertiary']} />
                  <Text style={styles.locationText} numberOfLines={1}>{item.location}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.ratingTextSmall}>{item.rating} ★  •  {item.distance}</Text>
                </View>
              </View>
            </Touchable>
          ))}
        </View>
      </ColumnScrollView>
    </SafeAreaView>
  );
}
