import React, { useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  LayoutAnimation,
  Platform,
  UIManager
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// --- HELPERS IMPORT ---
import { hp, wp } from '../../helpers/common';
import { BUSINESS_CATEGORIES, BUSINESS_SETUP_STAGES } from '../../constants/businessData';
import { STUDENT_PROPERTIES } from '../../constants/studentData';
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { useLayout } from '../../hooks/use-layout';
import { TYPE } from '../../constants/type';
import { useInlineDetailBack } from '../../hooks/use-inline-detail-back';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Rentals come from the same listings as the student housing screen, best rated first.
const RENTALS = STUDENT_PROPERTIES
  .filter((p) => p.type !== 'Scholarship')
  .sort((a, b) => b.rating - a.rating)
  .map((p) => ({ id: p.id, name: p.title, category: p.type, address: p.location, image: p.image, price: p.price, rating: p.rating, details: p.details, beds: p.beds, baths: p.baths, sqft: p.sqft }));

// One icon family (Material Community) in one colour pair: every glyph is drawn from the theme,
// so nothing on this page carries its own palette.
const Icon = ({ name, size = 22, tone = 'primaryText' }) => {
  const colors = useColors();
  return <MaterialCommunityIcons name={name} size={size} color={colors[tone]} />;
};

const BusinessListScreen = () => {
  const { width: winWidth, maxContentWidth } = useLayout();
  const contentWidth = Math.min(winWidth, maxContentWidth ?? winWidth);
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const [favorites, setFavorites] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedProperty, setSelectedProperty] = useState(null);
  const closeDetail = useCallback(() => setSelectedProperty(null), []);
  useInlineDetailBack(!!selectedProperty, closeDetail);

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;
  const categories = searching ? BUSINESS_CATEGORIES.filter((c) => c.name.toLowerCase().includes(q)) : BUSINESS_CATEGORIES;
  const matches = searching
    ? RENTALS.filter((b) => [b.name, b.category, b.address].some((t) => t.toLowerCase().includes(q)))
    : RENTALS;
  // A search lists every match; otherwise the carousel previews three.
  const expanded = showAll || searching;
  const displayedBusinesses = expanded ? matches : matches.slice(0, 3);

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
        onBack={closeDetail}
        isLiked={favorites.some(f => f.id === selectedProperty.id)}
        toggleFavorite={toggleFavorite}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen options={{ headerShown: false }} />

      <ColumnScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(12) }}>

        <View style={styles.headerBox}>
          <Text accessibilityRole="header" style={styles.title}>Business</Text>
          <View style={styles.searchBar}>
            <MaterialCommunityIcons name="magnify" size={22} color={colors.primaryText} />
            <TextInput
              accessibilityLabel="Search rentals and categories"
              placeholder="Search rentals and categories"
              placeholderTextColor={colors.textTertiary}
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              autoCorrect={false}
            />
            {searching && (
              <Touchable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')} style={styles.clearBtn}>
                <Icon name="close-circle" size={20} tone="textSecondary" />
              </Touchable>
            )}
          </View>
        </View>

        {searching && categories.length === 0 && matches.length === 0 && (
          <Text style={styles.emptyText}>{`No rentals or categories match "${query.trim()}".`}</Text>
        )}

        {/* 1. CATEGORIES */}
        {categories.length > 0 && (
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Browse by category</Text>
          <View style={styles.gridContainer}>
            {categories.map((cat) => (
              <Touchable accessibilityRole="button" style={styles.catItem} key={cat.id} onPress={() => router.push(cat.route)}>
                <View style={styles.catCircle}>
                  <Icon name={cat.icon} size={28} />
                </View>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} maxFontSizeMultiplier={1.3} style={styles.catName}>{cat.name}</Text>
              </Touchable>
            ))}
          </View>
        </View>
        )}

        {/* 2. POPULAR BUSINESSES */}
        {matches.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text accessibilityRole="header" style={[styles.sectionTitle, styles.sectionTitleInRow]}>Popular rentals</Text>
            {!searching && (
              <Touchable accessibilityRole="button" accessibilityLabel={showAll ? 'Show fewer rentals' : 'Show all rentals'} onPress={toggleShowAll} style={styles.toggleBtn}>
                <Text style={styles.moreText}>{showAll ? 'Show less' : 'Show all'}</Text>
                <Icon name={showAll ? 'chevron-up' : 'chevron-right'} size={18} />
              </Touchable>
            )}
          </View>

          <ScrollView
            horizontal={!expanded}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={!expanded ? { paddingHorizontal: Math.max(wp(5), (contentWidth - Math.min(contentWidth * 0.82, 360)) / 2) } : { paddingHorizontal: wp(5) }}
          >
            <View style={expanded ? styles.verticalList : { flexDirection: 'row' }}>
              {displayedBusinesses.map((item) => (
                <BusinessCard
                  key={item.id}
                  item={item}
                  isLiked={favorites.some(f => f.id === item.id)}
                  toggleFavorite={toggleFavorite}
                  onPress={() => setSelectedProperty(item)}
                  isVertical={expanded}
                />
              ))}
            </View>
          </ScrollView>
        </View>
        )}

        {/* 3. SAVED PLACES */}
        {favorites.length > 0 && (
          <View style={styles.section}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Saved places</Text>
            <View style={styles.favListContainer}>
              {favorites.map((fav) => (
                <Touchable accessibilityRole="button"
                  key={fav.id}
                  style={styles.favListItem}
                  onPress={() => setSelectedProperty(fav)}
                >
                  <Image source={{ uri: fav.image }} alt={fav.name} style={styles.favListImage} />
                  <View style={styles.favListInfo}>
                    <Text style={styles.favListTitle}>{fav.name}</Text>
                    <Text style={styles.favListSub}>{fav.category}</Text>
                  </View>
                  <Touchable accessibilityRole="button" accessibilityLabel={`Remove ${fav.name} from saved places`} style={styles.removeBtn} onPress={() => toggleFavorite(fav)}>
                    <Icon name="trash-can-outline" size={20} tone="textSecondary" />
                  </Touchable>
                </Touchable>
              ))}
            </View>
          </View>
        )}

        {/* 4. BUSINESS SETUP GUIDE */}
        {!searching && (
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Set up your business</Text>
          <Text style={styles.sectionIntro}>{BUSINESS_SETUP_STAGES.length} steps, in this order.</Text>
          <View style={styles.steps}>
            {BUSINESS_SETUP_STAGES.map((item, index) => {
              const last = index === BUSINESS_SETUP_STAGES.length - 1;
              return (
                <View
                  key={item.id}
                  style={styles.stepRow}
                  accessible
                  accessibilityLabel={`Step ${index + 1} of ${BUSINESS_SETUP_STAGES.length}: ${item.title}. ${item.description}`}
                >
                  <View style={styles.rail}>
                    <View style={styles.numberCircle}>
                      <Text maxFontSizeMultiplier={1.3} style={styles.numberText}>{index + 1}</Text>
                    </View>
                    {!last && <View style={styles.railLine} />}
                  </View>
                  <View style={[styles.stepBody, !last && styles.stepBodyGap]}>
                    <Text style={styles.stageTitle}>{item.title}</Text>
                    <Text style={styles.descriptionText}>{item.description}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
        )}
      </ColumnScrollView>
    </SafeAreaView>
  );
};

// --- SUB-COMPONENTS ---

const BusinessCard = memo(function BusinessCard({ item, isLiked, toggleFavorite, onPress, isVertical }) {
  const styles = useStyles(makeStyles);
  return (
    <Touchable accessibilityRole="button"
      style={[styles.popularCard, isVertical && styles.verticalCard]}
      onPress={onPress}
    >
      <View>
        <Image source={{ uri: item.image }} alt={item.name} style={[styles.popularImage, isVertical && styles.verticalImage]} />
        <View style={styles.ratingBadge}>
          <Icon name="star" size={14} tone="star" />
          <Text maxFontSizeMultiplier={1.3} style={styles.ratingBadgeText}>{item.rating.toFixed(1)}</Text>
        </View>
        <Touchable accessibilityRole="button" accessibilityLabel={`Save ${item.name}`} accessibilityState={{ selected: !!isLiked }} style={styles.heartBtn} onPress={() => toggleFavorite(item)}>
          <Icon name={isLiked ? 'heart' : 'heart-outline'} size={22} tone={isLiked ? 'accentText' : 'text'} />
        </Touchable>
      </View>
      <View style={styles.popularInfo}>
        <Text style={styles.popularName}>{item.name}</Text>
        <Text style={styles.popularSubtext}>{item.category} • {item.address}</Text>
        <Text style={styles.popularPrice}>₱{item.price} <Text style={styles.popularPriceUnit}>/month</Text></Text>
      </View>
    </Touchable>
  );
});

const DetailsView = ({ item, onBack, isLiked, toggleFavorite }) => {
  const styles = useStyles(makeStyles);
  const features = [
    { icon: 'bed-outline', value: item.beds, unit: item.beds === 1 ? 'Bed' : 'Beds' },
    { icon: 'shower', value: item.baths, unit: item.baths === 1 ? 'Bath' : 'Baths' },
    { icon: 'arrow-expand-all', value: item.sqft, unit: 'sqft' },
  ].filter((f) => f.value != null && f.value !== '');
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ColumnScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(4) }}>
        <View style={styles.detailsHeader}>
          <Image source={{ uri: item.image }} alt={item.name} style={styles.detailsMainImg} />
          <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.backCircle} onPress={onBack}>
            <Icon name="arrow-left" size={24} tone="text" />
          </Touchable>
          <Touchable accessibilityRole="button" accessibilityLabel={`Save ${item.name}`} accessibilityState={{ selected: !!isLiked }} style={styles.detailsHeart} onPress={() => toggleFavorite(item)}>
            <Icon name={isLiked ? 'heart' : 'heart-outline'} size={24} tone={isLiked ? 'accentText' : 'text'} />
          </Touchable>
        </View>

        <View style={styles.detailsContent}>
          <View style={styles.titleRow}>
            <Text style={styles.catBadge}>{item.category}</Text>
            <View style={styles.row}>
              <Icon name="star" size={16} tone="star" />
              <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
            </View>
          </View>
          <Text accessibilityRole="header" style={styles.detailsTitle}>{item.name}</Text>
          <Text style={styles.detailsAddress}>{item.address}, Indang, Cavite</Text>

          {features.length > 0 && (
            <View style={styles.featuresRow}>
              {features.map((f) => (
                <View key={f.unit} style={styles.featureItem}>
                  <Icon name={f.icon} size={22} />
                  <Text style={styles.featureText}>{`${f.value} ${f.unit}`}</Text>
                </View>
              ))}
            </View>
          )}

          <Text accessibilityRole="header" style={styles.detailsSection}>Description</Text>
          <Text style={styles.descText}>
            {item.details ? `${item.details}. ` : ''}Available for rent in {item.address}.
          </Text>
        </View>
      </ColumnScrollView>

      <View style={styles.footer}>
        <Text style={styles.priceLabel}>Rent</Text>
        <Text style={styles.priceValue}>₱{item.price} <Text style={styles.pricePeriod}>/month</Text></Text>
      </View>
    </SafeAreaView>
  );
};

// --- STYLES ---
// Flat on purpose: cards are separated by a hairline border, never by shadow or elevation.
const makeStyles = (colors, layout) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  headerBox: { paddingHorizontal: wp(5), paddingTop: hp(2), paddingBottom: hp(1) },
  title: { fontSize: TYPE.display, fontWeight: '800', color: colors.text },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: hp(1.5), backgroundColor: colors.surfaceMuted, borderRadius: 14, paddingHorizontal: 14, minHeight: 48, borderWidth: 1, borderColor: colors.border },
  searchInput: { flex: 1, fontSize: TYPE.body, color: colors.text, paddingVertical: 10 },
  clearBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: TYPE.body, color: colors.textSecondary, paddingHorizontal: wp(5), marginTop: hp(4) },

  section: { marginTop: hp(3.5) },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: wp(5), marginBottom: hp(1.5) },
  sectionTitle: { fontSize: TYPE.title, fontWeight: '700', color: colors.text, paddingHorizontal: wp(5), marginBottom: hp(1.5) },
  sectionTitleInRow: { marginBottom: 0 },
  sectionIntro: { fontSize: TYPE.label, color: colors.textSecondary, paddingHorizontal: wp(5), marginTop: -hp(1), marginBottom: hp(2) },

  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: wp(2) },
  catItem: { width: '25%', alignItems: 'center', marginBottom: hp(2) },
  catCircle: { width: wp(16), height: wp(16), borderRadius: wp(8), backgroundColor: colors.primarySoft, justifyContent: 'center', alignItems: 'center' },
  catName: { marginTop: hp(0.8), fontSize: TYPE.label, fontWeight: '600', color: colors.text, textAlign: 'center', maxWidth: '100%' },

  popularCard: { width: Math.min(layout.width * 0.82, 360), marginRight: wp(4), borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  verticalCard: { width: '100%', marginBottom: hp(2), marginRight: 0 },
  popularImage: { width: '100%', height: hp(22) },
  verticalImage: { height: hp(18) },
  ratingBadge: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, backgroundColor: colors.overlay },
  ratingBadgeText: { color: colors.text, fontSize: TYPE.label, fontWeight: '700' },
  popularInfo: { padding: wp(4) },
  popularName: { fontSize: TYPE.body, fontWeight: '700', color: colors.text },
  popularSubtext: { fontSize: TYPE.label, color: colors.textSecondary, marginTop: 2 },
  popularPrice: { fontSize: TYPE.body, fontWeight: '700', color: colors.primaryText, marginTop: 6 },
  popularPriceUnit: { fontSize: TYPE.label, fontWeight: '400', color: colors.textSecondary },
  heartBtn: { position: 'absolute', top: 10, right: 10, backgroundColor: colors.overlay, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },

  // SAVED LIST
  favListContainer: { paddingHorizontal: wp(5) },
  favListItem: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 16, padding: 12, marginBottom: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  favListImage: { width: wp(13), height: wp(13), borderRadius: 10 },
  favListInfo: { flex: 1, marginLeft: 14 },
  favListTitle: { fontSize: TYPE.body, fontWeight: '700', color: colors.text },
  favListSub: { fontSize: TYPE.label, color: colors.textSecondary },
  removeBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },

  // SETUP STEPS: a left rail of numbered nodes joined by a line; text reads left to right in one column
  steps: { paddingHorizontal: wp(5) },
  stepRow: { flexDirection: 'row' },
  rail: { width: 36, alignItems: 'center' },
  numberCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  numberText: { color: colors.textInverse, fontWeight: '700', fontSize: TYPE.label },
  railLine: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 4 },
  stepBody: { flex: 1, marginLeft: 14, paddingTop: 6 },
  stepBodyGap: { paddingBottom: hp(3) },
  stageTitle: { fontSize: TYPE.body, fontWeight: '700', color: colors.text },
  descriptionText: { fontSize: TYPE.label, color: colors.textSecondary, lineHeight: 20, marginTop: 2 },

  // DETAILS VIEW
  detailsHeader: { height: hp(40), width: '100%' },
  detailsMainImg: { width: '100%', height: '100%', borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  backCircle: { position: 'absolute', top: 16, left: 16, backgroundColor: colors.overlay, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  detailsHeart: { position: 'absolute', top: 16, right: 16, backgroundColor: colors.overlay, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  detailsContent: { padding: wp(6) },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catBadge: { color: colors.primaryText, fontWeight: '700', fontSize: TYPE.body },
  ratingText: { marginLeft: 5, color: colors.textSecondary, fontSize: TYPE.label },
  detailsTitle: { fontSize: TYPE.heading, fontWeight: '700', color: colors.text, marginTop: 10 },
  detailsAddress: { color: colors.textSecondary, marginTop: 4, fontSize: TYPE.label },
  featuresRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 20 },
  featureItem: { flexDirection: 'row', alignItems: 'center' },
  featureText: { marginLeft: 6, color: colors.textSecondary, fontSize: TYPE.label, fontWeight: '500' },
  detailsSection: { fontSize: TYPE.subtitle, fontWeight: '700', color: colors.text, marginTop: 24 },
  descText: { color: colors.textSecondary, fontSize: TYPE.body, lineHeight: 24, marginTop: 8 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: wp(6), borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  priceLabel: { color: colors.textSecondary, fontSize: TYPE.label },
  priceValue: { fontSize: TYPE.title, fontWeight: '700', color: colors.primaryText },
  pricePeriod: { fontSize: TYPE.label, fontWeight: '400', color: colors.textSecondary },

  row: { flexDirection: 'row', alignItems: 'center' },
  moreText: { fontSize: TYPE.label, fontWeight: '700', color: colors.primaryText, marginRight: 2 },
  toggleBtn: { flexDirection: 'row', alignItems: 'center' },
});

export default BusinessListScreen;
