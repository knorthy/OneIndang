import React, { useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
    LayoutAnimation,
  Platform,
  UIManager
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'; 

// --- HELPERS IMPORT ---
import { hp, wp } from '../../helpers/common';
import { BUSINESS_CATEGORIES, POPULAR_BUSINESSES, BUSINESS_SETUP_STAGES } from '../../constants/businessData';
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { useLayout } from '../../hooks/use-layout';
import { TYPE } from '../../constants/type'; 

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}



// --- DATA ---


const BusinessListScreen = () => {
  const { width: winWidth, maxContentWidth } = useLayout();
  const contentWidth = Math.min(winWidth, maxContentWidth ?? winWidth);
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter(); 
  const [favorites, setFavorites] = useState([]); 
  const [showAll, setShowAll] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);

  const displayedBusinesses = showAll ? POPULAR_BUSINESSES : POPULAR_BUSINESSES.slice(0, 3);

  const toggleFavorite = useCallback((item) => {
    setFavorites(prev => {
      const exists = prev.find(f => f.id === item.id);
      if (exists) return prev.filter(f => f.id !== item.id);
      return [...prev, item];
    });
  }, []);

  const toggleShowAll = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowAll(!showAll);
  };

  if (selectedProperty) {
    return (
      <DetailsView 
        item={selectedProperty} 
        onBack={() => setSelectedProperty(null)} 
        isLiked={favorites.some(f => f.id === selectedProperty.id)}
        toggleFavorite={toggleFavorite}
      />
    );
  }

  return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <Stack.Screen options={{ headerShown: false }} />

        <ColumnScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(15) }}>
          
          <View style={styles.headerBox}>
            <Text style={styles.title}>BUSINESS</Text>
          </View>

          {/* 1. TOP CATEGORIES */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionLabel}>TOP CATEGORIES</Text>
            </View>
            <View style={styles.gridContainer}>
              {BUSINESS_CATEGORIES.map((cat) => (
                <Touchable accessibilityRole="button" style={styles.catItem} key={cat.id} onPress={() => router.push(cat.route)}>
                  <View style={styles.catCircle}>
                    <Image source={{ uri: cat.img }} style={styles.catImage} contentFit="contain" />
                  </View>
                  <Text style={styles.catName}>{cat.name}</Text>
                </Touchable>
              ))}
            </View>
          </View>

          {/* 2. POPULAR BUSINESSES */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionLabel}>POPULAR BUSINESSES</Text>
              <Touchable accessibilityRole="button" onPress={toggleShowAll} style={styles.toggleBtn}>
                <Text style={styles.moreText}>{showAll ? 'Show Less' : 'Show All'}</Text>
                <Ionicons name={showAll ? "chevron-up" : "chevron-forward"} size={16} color={colors.primaryText} />
              </Touchable>
            </View>

            <ScrollView 
              horizontal={!showAll}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={!showAll ? { paddingHorizontal: Math.max(wp(5), (contentWidth - Math.min(contentWidth * 0.82, 360)) / 2) } : { paddingHorizontal: wp(5) }}
            >
              <View style={showAll ? styles.verticalList : { flexDirection: 'row' }}>
                {displayedBusinesses.map((item) => (
                  <BusinessCard 
                    key={item.id} 
                    item={item} 
                    isLiked={favorites.some(f => f.id === item.id)}
                    toggleFavorite={toggleFavorite} 
                    onPress={() => setSelectedProperty(item)}
                    isVertical={showAll} 
                  />
                ))}
              </View>
            </ScrollView>
          </View>

          {/* 3. SAVED PLACES */}
          {favorites.length > 0 && (
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionLabel, { color: colors.primaryText }]}>SAVED PLACES</Text>
              </View>
              <View style={styles.favListContainer}>
                {favorites.map((fav) => (
                  <Touchable accessibilityRole="button" 
                    key={fav.id} 
                    style={styles.favListItem}
                    onPress={() => setSelectedProperty(fav)}
                  >
                    <Image source={{ uri: fav.image }} style={styles.favListImage} />
                    <View style={styles.favListInfo}>
                        <Text style={styles.favListTitle}>{fav.name}</Text>
                        <Text style={styles.favListSub}>{fav.category}</Text>
                    </View>
                    <Touchable accessibilityRole="button" accessibilityLabel="Remove from saved places" style={styles.removeBtn} onPress={() => toggleFavorite(fav)}>
                        <Ionicons name="trash-outline" size={18} color={colors.textInverse} />
                    </Touchable>
                  </Touchable>
                ))}
              </View>
            </View>
          )}

          {/* 4. BUSINESS SETUP GUIDE */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionLabel}>BUSINESS SETUP GUIDE</Text>
            </View>
            <View style={styles.timelineWrapper}>
              <View style={styles.centeredLine} />
              {BUSINESS_SETUP_STAGES.map((item, index) => {
                const isLeft = index % 2 === 0;
                return (
                  <View key={item.id} style={styles.stepRow}>
                    <View style={styles.sideColumn}>
                      {isLeft && (
                        <View style={styles.textBlock}>
                          <Text style={[styles.stageTitle, { textAlign: 'right' }]}>{item.title}</Text>
                          <Text style={[styles.descriptionText, { textAlign: 'right' }]}>{item.description}</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.middlePoint}>
                      <View style={styles.numberCircle}>
                        <Text style={styles.numberText}>{index + 1}</Text>
                      </View>
                    </View>
                    <View style={styles.sideColumn}>
                      {!isLeft && (
                        <View style={styles.textBlock}>
                          <Text style={[styles.stageTitle, { textAlign: 'left' }]}>{item.title}</Text>
                          <Text style={[styles.descriptionText, { textAlign: 'left' }]}>{item.description}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </ColumnScrollView>
      </SafeAreaView>
  );
};

// --- SUB-COMPONENTS ---

const BusinessCard = memo(({ item, isLiked, toggleFavorite, onPress, isVertical }) => {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  return (
  <Touchable accessibilityRole="button" 
    style={[styles.popularCard, isVertical && styles.verticalCard]} 
    onPress={onPress}
  >
    <View style={styles.imageContainer}>
      <Image source={{ uri: item.image }} style={[styles.popularImage, isVertical && styles.verticalImage]} />
      <View style={[styles.statusBadge, { backgroundColor: item.isOpen ? colors.successFill : colors.accent }]}>
          <Text style={styles.statusText}>{item.isOpen ? 'OPEN' : 'CLOSED'}</Text>
      </View>
      <Touchable accessibilityRole="button" accessibilityLabel="Save to favourites" accessibilityState={{ selected: !!isLiked }} style={styles.heartBtn} onPress={() => toggleFavorite(item)}>
        <Ionicons name={isLiked ? "heart" : "heart-outline"} size={22} color={isLiked ? colors.accentText : colors.text} />
      </Touchable>
    </View>
    <View style={styles.popularInfo}>
      <Text style={styles.popularName}>{item.name}</Text>
      <Text style={styles.popularSubtext}>{item.category} • {item.address}</Text>
    </View>
  </Touchable>
);
});

const DetailsView = ({ item, onBack, isLiked, toggleFavorite }) => {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  return (
  <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
    <ColumnScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(12) }}>
      <View style={styles.detailsHeader}>
        <Image source={{ uri: item.image }} style={styles.detailsMainImg} />
        <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.backCircle} onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Touchable>
        <Touchable accessibilityRole="button" accessibilityLabel="Save to favourites" accessibilityState={{ selected: !!isLiked }} style={styles.detailsHeart} onPress={() => toggleFavorite(item)}>
          <Ionicons name={isLiked ? "heart" : "heart-outline"} size={24} color={isLiked ? colors.accentText : colors.text} />
        </Touchable>
      </View>

      <View style={styles.detailsContent}>
        <View style={styles.titleRow}>
          <Text style={styles.catBadge}>{item.category}</Text>
          <View style={styles.row}>
            <Ionicons name="star" size={16} color={colors.star} />
            <Text style={styles.ratingText}>4.5 (385 reviews)</Text>
          </View>
        </View>
        <Text style={styles.detailsTitle}>{item.name}</Text>
        <Text style={styles.detailsAddress}>{item.address}, Indang, Cavite</Text>

        <View style={styles.featuresRow}>
          <Feature icon="bed-outline" label={`${item.beds} Beds`} />
          <Feature icon="bathtub-outline" label={`${item.baths} Bath`} />
          <Feature icon="arrow-expand-all" label={`${item.sqft} sqft`} />
        </View>

        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.descText}>
          Discover this beautiful {item.category} in the heart of Indang. Perfect for those looking for quality, comfort, and a great location. <Text style={{color: colors.primaryText, fontWeight: 'bold'}}>Read more</Text>
        </Text>
      </View>
    </ColumnScrollView>

    <View style={styles.footer}>
      <View>
        <Text style={styles.priceLabel}>Total Price</Text>
        <Text style={styles.priceValue}>{item.price} <Text style={styles.pricePeriod}>/month</Text></Text>
      </View>
      <Touchable accessibilityRole="button" style={styles.bookBtn}>
        <Text style={styles.bookBtnText}>Book Now</Text>
      </Touchable>
    </View>
  </SafeAreaView>
);
};

const Feature = ({ icon, label }) => {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  return (
  <View style={styles.featureItem}>
    <MaterialCommunityIcons name={icon} size={22} color={colors.primaryText} />
    <Text style={styles.featureText}>{label}</Text>
  </View>
);
};

// --- STYLES ---
const makeStyles = (colors, layout) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  headerBox: { padding: wp(6), alignItems: 'center' },
  title: { fontSize: TYPE.display, fontWeight: '900', color: colors.primaryText },
  sectionContainer: { marginTop: hp(3) },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: wp(5), marginBottom: hp(2) },
  sectionLabel: { fontSize: TYPE.label, fontWeight: '800', color: colors.textTertiary, letterSpacing: 1 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: wp(5) },
  catItem: { alignItems: 'center', width: wp(22), marginBottom: hp(2) }, 
  catCircle: { width: wp(16), height: wp(16), borderRadius: wp(8), backgroundColor: colors.primarySoft, justifyContent: 'center', alignItems: 'center' },
  catImage: { width: wp(9), height: wp(9) },
  catName: { marginTop: hp(0.8), fontSize: TYPE.caption, fontWeight: '600', color: colors.text, textAlign: 'center' },
  
  popularCard: { width: Math.min(layout.width * 0.82, 360), marginRight: wp(4), borderRadius: wp(6), backgroundColor: colors.surface, elevation: 4, overflow: 'hidden' },
  verticalCard: { width: '100%', marginBottom: hp(2), marginRight: 0 },
  popularImage: { width: '100%', height: hp(22) },
  verticalImage: { height: hp(18) },
  statusBadge: { position: 'absolute', top: 12, left: 12, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  statusText: { color: colors.textInverse, fontSize: TYPE.caption, fontWeight: '900' },
  popularInfo: { padding: wp(4) },
  popularName: { fontSize: TYPE.body, fontWeight: 'bold' },
  popularSubtext: { fontSize: TYPE.caption, color: colors.textSecondary },
  imageContainer: { position: 'relative' },
  heartBtn: { position: 'absolute', top: 12, right: 12, backgroundColor: colors.overlay, padding: 8, borderRadius: 20 },

  // SAVED LIST
  favListContainer: { paddingHorizontal: wp(5) },
  favListItem: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 18, padding: 12, marginBottom: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  favListImage: { width: wp(12), height: wp(12), borderRadius: 10 },
  favListInfo: { flex: 1, marginLeft: 15 },
  favListTitle: { fontSize: TYPE.label, fontWeight: 'bold' },
  favListSub: { fontSize: TYPE.caption, color: colors.textSecondary },
  removeBtn: { backgroundColor: colors.primary, padding: 8, borderRadius: 10 },

  // TIMELINE
  timelineWrapper: { position: 'relative', width: '100%', paddingVertical: hp(2) },
  centeredLine: { position: 'absolute', left: '50%', top: 0, bottom: 0, width: 2, backgroundColor: colors.primary, opacity: 0.15, marginLeft: -1, zIndex: 1 },
  stepRow: { flexDirection: 'row', width: '100%', alignItems: 'center', marginBottom: hp(8) },
  sideColumn: { flex: 1, paddingHorizontal: wp(4) },
  middlePoint: { width: wp(12), alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  numberCircle: { width: wp(9), height: wp(9), borderRadius: wp(4.5), backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: colors.surface, elevation: 3 },
  numberText: { color: colors.textInverse, fontWeight: 'bold', fontSize: TYPE.label },
  textBlock: { width: '100%' },
  stageTitle: { fontSize: TYPE.caption, fontWeight: '800', color: colors.primaryText, marginBottom: 4 },
  descriptionText: { fontSize: TYPE.caption, color: colors.textSecondary, lineHeight: 17 },

  // DETAILS VIEW STYLES
  detailsHeader: { height: hp(40), width: '100%' },
  detailsMainImg: { width: '100%', height: '100%', borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  backCircle: { position: 'absolute', top: 20, left: 20, backgroundColor: colors.surface, padding: 10, borderRadius: 25, elevation: 2 },
  detailsHeart: { position: 'absolute', top: 20, right: 20, backgroundColor: colors.surface, padding: 10, borderRadius: 25, elevation: 2 },
  detailsContent: { padding: wp(6) },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catBadge: { color: colors.primaryText, fontWeight: 'bold', fontSize: TYPE.body },
  ratingText: { marginLeft: 5, color: colors.textSecondary, fontSize: TYPE.label },
  detailsTitle: { fontSize: TYPE.heading, fontWeight: 'bold', marginTop: 10 },
  detailsAddress: { color: colors.textSecondary, marginTop: 4, fontSize: TYPE.label },
  featuresRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  featureItem: { flexDirection: 'row', alignItems: 'center' },
  featureText: { marginLeft: 6, color: colors.textSecondary, fontWeight: '500' },
  sectionTitle: { fontSize: TYPE.subtitle, fontWeight: 'bold', marginTop: 25 },
  descText: { color: colors.textSecondary, lineHeight: 22, marginTop: 10 },
  footer: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
    padding: wp(6), borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.surface 
  },
  priceLabel: { color: colors.textSecondary, fontSize: TYPE.label },
  priceValue: { fontSize: TYPE.title, fontWeight: 'bold', color: colors.primaryText },
  pricePeriod: { fontSize: TYPE.label, fontWeight: 'normal', color: colors.textSecondary },
  bookBtn: { backgroundColor: colors.info, paddingVertical: 15, paddingHorizontal: 35, borderRadius: 15 },
  bookBtnText: { color: colors.textInverse, fontWeight: 'bold', fontSize: TYPE.body },
  
  row: { flexDirection: 'row', alignItems: 'center' },
  moreText: { fontSize: TYPE.label, fontWeight: 'bold', color: colors.primaryText, marginRight: 4 },
  toggleBtn: { flexDirection: 'row', alignItems: 'center' },
});

export default BusinessListScreen;