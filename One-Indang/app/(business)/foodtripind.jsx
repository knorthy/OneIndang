import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, FlatList } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { auth } from '../../services/supabase';

import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import AuthRequiredModal from '../../components/AuthRequiredModal';
import makeStyles from '../../styles/foodStyles';
import { FOOD_DATA, FOOD_FILTERS as FILTERS } from '../../constants/foodData';

export default function FoodScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    auth.getCurrentUser().then(({ user }) => setCurrentUser(user)).catch(() => setCurrentUser(null));
  }, []);

  const filteredData = useMemo(() => {
    const category = FILTERS[activeIndex];
    return FOOD_DATA.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            item.sub.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = category === 'All' || item.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeIndex]);

  const handleGoToCart = () => router.push('/(business)/cart');
  const handleViewOrders = () => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    router.push('/(business)/orders');
  };

  return (
    <>
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Touchable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backBtn} hitSlop={{top:10, bottom:10, left:10, right:10}}>
                <Ionicons name="arrow-back" size={28} color={colors.primaryText} />
            </Touchable>
            <Text style={styles.headerTitle}>Food</Text>
        </View>
        <Touchable accessibilityRole="button" accessibilityLabel="Open cart" style={styles.headerCartBtn} onPress={handleGoToCart} hitSlop={{top:10, bottom:10, left:10, right:10}}>
            <Ionicons name="cart-outline" size={26} color={colors.primaryText} />
        </Touchable>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <TextInput accessibilityLabel="Search for restaurants or dishes" 
            placeholder="Search for restaurants or dishes..." 
            style={styles.searchInput}
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <Ionicons name="search" size={20} color={colors.primaryText} />
        </View>
      </View>

      <View style={styles.filterRowContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {FILTERS.map((filter, index) => (
            <Touchable accessibilityRole="button" accessibilityState={{ selected: activeIndex === index }} 
              key={filter} 
              onPress={() => setActiveIndex(index)}
              style={[styles.filterPill, activeIndex === index && styles.activePill]}
            >
              <Text maxFontSizeMultiplier={1.3} style={[styles.filterText, activeIndex === index && styles.activeFilterText]}>{filter}</Text>
            </Touchable>
          ))}
        </ScrollView>
      </View>

      <FlatList keyboardShouldPersistTaps="handled"
        data={filteredData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Touchable accessibilityRole="button" style={styles.itemContainer} activeOpacity={0.8} onPress={() => router.push({ pathname: '/(business)/food-detail', params: { id: item.id } })}>
            <View style={styles.imageWrapper}>
              <Image source={item.image} alt={item.name} style={styles.bizImage} />
              {item.verified && (
                <View style={styles.checkBadge}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.accentText} />
                </View>
              )}
            </View>

            <View style={styles.infoWrapper}>
              <View style={styles.nameRow}>
                <Text style={styles.bizName} numberOfLines={1}>{item.name}</Text>
                {item.tag && (
                  <View style={styles.labelBadge}><Text maxFontSizeMultiplier={1.3} style={styles.labelText}>{item.tag}</Text></View>
                )}
              </View>
              <Text style={styles.bizSub} numberOfLines={1}>{item.sub}</Text>
              <View style={styles.locationRow}>
                <Ionicons name="location-sharp" size={14} color={colors.textTertiary} />
                <Text style={styles.locationText} numberOfLines={1}>{item.location}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.ratingTextSmall}>{item.rating} ★  •  {item.distance}</Text>
                <Ionicons name="heart-outline" size={20} color={colors.accentText} />
              </View>
            </View>
          </Touchable>
        )}
      />

      <Touchable accessibilityRole="button" style={styles.fab} onPress={handleViewOrders} activeOpacity={0.8}>
        <MaterialCommunityIcons name="receipt-text-outline" size={24} color={colors.textInverse} />
        <Text maxFontSizeMultiplier={1.3} style={styles.fabText}>My Orders</Text>
      </Touchable>

    </SafeAreaView>
    <AuthRequiredModal visible={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
}
