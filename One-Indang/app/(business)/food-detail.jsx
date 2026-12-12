import React, { useState, useEffect, useMemo, useRef } from 'react';
import { View, Text, TextInput, ScrollView, Animated, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { auth } from '../../services/supabase';

import { useColors, useStyles } from '../../hooks/use-colors';
import { useLayout } from '../../hooks/use-layout';
import { useReduceMotion } from '../../hooks/use-reduce-motion';
import { useCart } from '../../context/CartContext';
import Touchable from '../../components/Touchable';
import AuthRequiredModal from '../../components/AuthRequiredModal';
import StatusBarScrim from '../../components/StatusBarScrim';
import { hp, wp } from '../../helpers/common';
import { TYPE } from '../../constants/type';
import { FOOD_DATA } from '../../constants/foodData';
import { FOOD_MENUS, FOOD_REVIEWS } from '../../constants/foodMenus';

const TABS = ['Menu', 'Gallery', 'Reviews'];
const peso = (n) => `₱${n.toFixed(2)}`;

const Icon = ({ name, size = 22, tone = 'text' }) => {
  const colors = useColors();
  return <MaterialCommunityIcons name={name} size={size} color={colors[tone]} />;
};

export default function FoodDetailScreen() {
  const { id } = useLocalSearchParams();
  const restaurant = FOOD_DATA.find((f) => String(f.id) === String(id));
  const colors = useColors();
  if (!restaurant) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.surface }}>
        <Text style={{ padding: 20, color: colors.text }}>This place could not be found.</Text>
      </View>
    );
  }
  return <Restaurant restaurant={restaurant} />;
}

function Restaurant({ restaurant }) {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const reduceMotion = useReduceMotion();
  const { insets, columnStyle } = useLayout();
  const { cartItems, addToCart, removeFromCart, cartTotal, cartCount } = useCart();

  const [tab, setTab] = useState('Menu');
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [scrollY] = useState(() => new Animated.Value(0));
  const [overImage, setOverImage] = useState(true); // header still sits on the photo
  const scrollRef = useRef(null);
  const offsets = useRef({ content: 0, list: 0, sticky: 0, sections: {} });

  useEffect(() => {
    auth.getCurrentUser().then(({ user }) => setCurrentUser(user)).catch(() => setCurrentUser(null));
  }, []);

  const menu = useMemo(() => FOOD_MENUS[restaurant.id] ?? [], [restaurant.id]);
  const categories = useMemo(() => [...new Set(menu.map((m) => m.category))], [menu]);
  const popular = useMemo(() => [...menu].sort((a, b) => b.orders - a.orders).slice(0, 5), [menu]);
  const q = query.trim().toLowerCase();
  const results = useMemo(
    () => (q ? menu.filter((m) => [m.name, m.desc, m.category].some((t) => t.toLowerCase().includes(q))) : []),
    [menu, q]
  );
  const gallery = useMemo(() => [restaurant.image, ...new Map(menu.map((m) => [m.id, m.img])).values()], [restaurant, menu]);
  const reviews = FOOD_REVIEWS[restaurant.id] ?? [];

  const qtyOf = (itemId) => cartItems.find((i) => i.id === itemId)?.qty ?? 0;
  const add = (item) => addToCart(item, restaurant.name);

  const handleViewBasket = () => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    router.push('/(business)/cart');
  };

  const jumpTo = (cat) => {
    setActiveCat(cat);
    const o = offsets.current;
    const y = o.content + o.list + (o.sections[cat] ?? 0) - o.sticky;
    scrollRef.current?.scrollTo({ y: Math.max(0, y), animated: !reduceMotion });
  };

  const headerBgOpacity = scrollY.interpolate({ inputRange: [0, 150], outputRange: [0, 1], extrapolate: 'clamp' });
  const searching = q.length > 0;

  const renderRow = (item) => (
    <ItemRow key={item.id} item={item} qty={qtyOf(item.id)} onAdd={() => add(item)} onRemove={() => removeFromCart(item.id)} />
  );

  return (
    <View style={styles.container}>
      <StatusBarScrim over={overImage} />

      {/* FIXED HEADER */}
      <View style={[styles.fixedHeader, { paddingTop: insets.top + 10 }]}>
        <Animated.View style={[styles.headerBackground, { opacity: headerBgOpacity }]} />
        <View style={styles.headerNav}>
          <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.circleBtn} onPress={() => router.back()}>
            <Icon name="arrow-left" size={24} />
          </Touchable>
          <View style={styles.headerRight}>
            <Touchable accessibilityRole="button" accessibilityLabel={`Save ${restaurant.name}`} accessibilityState={{ selected: isFavorite }} style={styles.circleBtn} onPress={() => setIsFavorite(!isFavorite)}>
              <Icon name={isFavorite ? 'heart' : 'heart-outline'} size={24} tone={isFavorite ? 'accentText' : 'text'} />
            </Touchable>
            <Touchable accessibilityRole="button" accessibilityLabel="Open cart" style={styles.circleBtn} onPress={handleViewBasket}>
              <Icon name="cart-outline" size={24} />
            </Touchable>
          </View>
        </View>
      </View>

      <Animated.ScrollView
        ref={scrollRef}
        stickyHeaderIndices={[2]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[{ paddingBottom: hp(16) }, columnStyle]}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
          listener: (e) => setOverImage(e.nativeEvent.contentOffset.y < 100),
        })}
        scrollEventThrottle={16}
      >
        {/* 0. HERO */}
        <Image source={restaurant.image} alt={restaurant.name} style={styles.hero} />

        {/* 1. RESTAURANT INFO */}
        <View style={styles.info}>
          <Text accessibilityRole="header" style={styles.name}>{restaurant.name}</Text>
          <View style={styles.metaRow}>
            <Icon name="star" size={16} tone="star" />
            <Text style={styles.metaText}>{restaurant.rating}</Text>
            <Text style={styles.metaDot}>•</Text>
            <Text style={styles.metaText}>{restaurant.category}</Text>
            <Text style={styles.metaDot}>•</Text>
            <Text style={styles.metaText}>{restaurant.distance}</Text>
          </View>
          <View style={styles.factRow}>
            <View style={styles.fact}>
              <Icon name="moped-outline" size={20} tone="accentText" />
              <Text style={styles.factText}>₱59 delivery · 25–50 min</Text>
            </View>
            <View style={styles.fact}>
              <Icon name="clock-outline" size={20} tone="accentText" />
              <Text style={styles.factText}>Open {restaurant.time}</Text>
            </View>
            <View style={styles.fact}>
              <Icon name="map-marker-outline" size={20} tone="accentText" />
              <Text style={styles.factText}>{restaurant.location}</Text>
            </View>
          </View>
        </View>

        {/* 2. STICKY: TABS + CATEGORY CHIPS */}
        <View style={styles.sticky} onLayout={(e) => { offsets.current.sticky = e.nativeEvent.layout.height; }}>
          <View style={styles.tabs}>
            {TABS.map((t) => (
              <Touchable key={t} accessibilityRole="tab" accessibilityState={{ selected: tab === t }} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabActive]}>
                <Text maxFontSizeMultiplier={1.3} style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
              </Touchable>
            ))}
          </View>
          {tab === 'Menu' && !searching && categories.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {categories.map((cat) => (
                <Touchable key={cat} accessibilityRole="button" accessibilityState={{ selected: activeCat === cat }} onPress={() => jumpTo(cat)} style={[styles.chip, activeCat === cat && styles.chipActive]}>
                  <Text maxFontSizeMultiplier={1.3} style={[styles.chipText, activeCat === cat && styles.chipTextActive]}>{cat}</Text>
                </Touchable>
              ))}
            </ScrollView>
          )}
        </View>

        {/* 3. CONTENT */}
        <View onLayout={(e) => { offsets.current.content = e.nativeEvent.layout.y; }}>
          {tab === 'Menu' && (
            <>
              <View style={styles.searchBar}>
                <Icon name="magnify" size={22} tone="primaryText" />
                <TextInput
                  accessibilityLabel={`Search the ${restaurant.name} menu`}
                  placeholder={`Search in ${restaurant.name}`}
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

              {searching ? (
                <View style={styles.list}>
                  <Text style={styles.resultCount}>{results.length === 0 ? `No dishes match "${query.trim()}".` : `${results.length} ${results.length === 1 ? 'result' : 'results'}`}</Text>
                  {results.map(renderRow)}
                </View>
              ) : (
                <>
                  {popular.length >= 3 && (
                    <View style={styles.popularBlock}>
                      <Text accessibilityRole="header" style={styles.sectionTitle}>Popular</Text>
                      <Text style={styles.sectionSub}>Most ordered at {restaurant.name}</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.popularRow}>
                        {popular.map((item) => (
                          <PopularCard key={item.id} item={item} qty={qtyOf(item.id)} onAdd={() => add(item)} onRemove={() => removeFromCart(item.id)} />
                        ))}
                      </ScrollView>
                    </View>
                  )}

                  <View style={styles.list} onLayout={(e) => { offsets.current.list = e.nativeEvent.layout.y; }}>
                    {categories.map((cat) => (
                      <View key={cat} onLayout={(e) => { offsets.current.sections[cat] = e.nativeEvent.layout.y; }}>
                        <Text accessibilityRole="header" style={styles.categoryTitle}>{cat}</Text>
                        {menu.filter((m) => m.category === cat).map(renderRow)}
                      </View>
                    ))}
                  </View>
                </>
              )}
            </>
          )}

          {tab === 'Gallery' && (
            <View style={styles.gallery}>
              {gallery.map((src, i) => (
                <Image key={i} source={src} alt={`${restaurant.name} photo ${i + 1}`} style={styles.galleryImg} />
              ))}
            </View>
          )}

          {tab === 'Reviews' && (
            <View style={styles.reviews}>
              <View style={styles.reviewSummary}>
                <Icon name="star" size={20} tone="star" />
                <Text style={styles.reviewSummaryText}>{restaurant.rating} · {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</Text>
              </View>
              {reviews.length === 0 && <Text style={styles.resultCount}>No reviews yet.</Text>}
              {reviews.map((r) => (
                <View key={r.id} style={styles.review}>
                  <View style={styles.reviewHead}>
                    <View style={styles.avatar}><Text style={styles.avatarText}>{r.user[0]}</Text></View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reviewUser}>{r.user}</Text>
                      <Text style={styles.reviewDate}>{r.date}</Text>
                    </View>
                    <View accessible accessibilityLabel={`${r.rating} out of 5 stars`} style={styles.stars}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <MaterialCommunityIcons key={s} name="star" size={14} color={s <= r.rating ? colors.star : colors.border} />
                      ))}
                    </View>
                  </View>
                  <Text style={styles.reviewComment}>{r.comment}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </Animated.ScrollView>

      {cartCount > 0 && (
        <View style={[styles.basketWrap, { paddingBottom: insets.bottom + 12 }]}>
          <Touchable accessibilityRole="button" accessibilityLabel={`View basket, ${cartCount} items, ${peso(cartTotal)}`} style={styles.basket} onPress={handleViewBasket} activeOpacity={0.9}>
            <View style={styles.basketCount}><Text maxFontSizeMultiplier={1.3} style={styles.basketCountText}>{cartCount}</Text></View>
            <Text style={styles.basketLabel}>View basket</Text>
            <Text style={styles.basketTotal}>{peso(cartTotal)}</Text>
          </Touchable>
        </View>
      )}

      <AuthRequiredModal visible={showAuthModal} onClose={() => setShowAuthModal(false)} message="Please sign in or create an account to place an order." />
    </View>
  );
}

// Add button that turns into a - 1 + stepper once the dish is in the basket.
function AddControl({ item, qty, onAdd, onRemove, style }) {
  const styles = useStyles(makeStyles);
  if (qty === 0) {
    return (
      <Touchable accessibilityRole="button" accessibilityLabel={`Add ${item.name}`} onPress={onAdd} style={[styles.addBtn, style]}>
        <Icon name="plus" size={22} tone="textInverse" />
      </Touchable>
    );
  }
  return (
    <View style={[styles.stepper, style]}>
      <Touchable accessibilityRole="button" accessibilityLabel={`Remove one ${item.name}`} onPress={onRemove} style={styles.stepBtn}>
        <Icon name="minus" size={18} tone="textInverse" />
      </Touchable>
      <Text accessibilityLabel={`${qty} in basket`} style={styles.stepQty}>{qty}</Text>
      <Touchable accessibilityRole="button" accessibilityLabel={`Add one more ${item.name}`} onPress={onAdd} style={styles.stepBtn}>
        <Icon name="plus" size={18} tone="textInverse" />
      </Touchable>
    </View>
  );
}

function ItemRow({ item, qty, onAdd, onRemove }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemDesc} numberOfLines={2}>{item.desc}</Text>
        <Text style={styles.itemPrice}>{peso(item.price)}</Text>
      </View>
      <View>
        <Image source={item.img} alt={item.name} style={styles.itemImg} contentFit="cover" />
        <AddControl item={item} qty={qty} onAdd={onAdd} onRemove={onRemove} style={styles.rowControl} />
      </View>
    </View>
  );
}

function PopularCard({ item, qty, onAdd, onRemove }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.popCard}>
      <View>
        <Image source={item.img} alt={item.name} style={styles.popImg} contentFit="cover" />
        <AddControl item={item} qty={qty} onAdd={onAdd} onRemove={onRemove} style={styles.rowControl} />
      </View>
      <Text style={styles.popName} numberOfLines={2}>{item.name}</Text>
      <Text style={styles.itemPrice}>{peso(item.price)}</Text>
      <Text style={styles.popOrders}>{item.orders}+ ordered</Text>
    </View>
  );
}

// Flat on purpose: hairlines and tints separate things, never shadows.
const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },

  fixedHeader: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1000, paddingHorizontal: wp(4), paddingBottom: 10 },
  headerBackground: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerRight: { flexDirection: 'row', gap: 12 },
  circleBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.overlay, justifyContent: 'center', alignItems: 'center' },

  hero: { width: '100%', height: hp(26), backgroundColor: colors.surfaceSunken },
  info: { paddingHorizontal: wp(5), paddingTop: hp(2), paddingBottom: hp(1.5) },
  name: { fontSize: TYPE.heading, fontWeight: '800', color: colors.text },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, flexWrap: 'wrap' },
  metaText: { fontSize: TYPE.label, color: colors.textSecondary, marginLeft: 4 },
  metaDot: { color: colors.textTertiary, marginLeft: 6 },
  factRow: { marginTop: hp(1.5), gap: 8 },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  factText: { fontSize: TYPE.label, color: colors.text },

  sticky: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  tabs: { flexDirection: 'row', paddingHorizontal: wp(5) },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: colors.accent },
  tabText: { fontSize: TYPE.body, fontWeight: '600', color: colors.textSecondary },
  tabTextActive: { color: colors.accentText },
  chips: { paddingHorizontal: wp(5), paddingVertical: 10, gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { fontSize: TYPE.label, fontWeight: '600', color: colors.textSecondary },
  chipTextActive: { color: colors.textInverse },

  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: wp(5), marginTop: hp(2), backgroundColor: colors.surfaceMuted, borderRadius: 14, paddingHorizontal: 14, minHeight: 48, borderWidth: 1, borderColor: colors.border },
  searchInput: { flex: 1, fontSize: TYPE.body, color: colors.text, paddingVertical: 10 },
  clearBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  resultCount: { fontSize: TYPE.label, color: colors.textSecondary, marginTop: hp(2), marginBottom: hp(0.5) },

  popularBlock: { marginTop: hp(3) },
  sectionTitle: { fontSize: TYPE.title, fontWeight: '700', color: colors.text, paddingHorizontal: wp(5) },
  sectionSub: { fontSize: TYPE.label, color: colors.textSecondary, paddingHorizontal: wp(5), marginTop: 2, marginBottom: hp(1.5) },
  popularRow: { paddingHorizontal: wp(5), gap: 14 },
  popCard: { width: 148 },
  popImg: { width: 148, height: 116, borderRadius: 14, backgroundColor: colors.surfaceSunken },
  popName: { fontSize: TYPE.label, fontWeight: '700', color: colors.text, marginTop: 8 },
  popOrders: { fontSize: TYPE.caption, color: colors.textSecondary, marginTop: 2 },

  list: { paddingHorizontal: wp(5) },
  categoryTitle: { fontSize: TYPE.title, fontWeight: '700', color: colors.text, marginTop: hp(3), marginBottom: hp(0.5) },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowText: { flex: 1 },
  itemName: { fontSize: TYPE.body, fontWeight: '700', color: colors.text },
  itemDesc: { fontSize: TYPE.label, color: colors.textSecondary, marginTop: 4, lineHeight: 20 },
  itemPrice: { fontSize: TYPE.label, fontWeight: '700', color: colors.text, marginTop: 6 },
  itemImg: { width: 104, height: 104, borderRadius: 14, backgroundColor: colors.surfaceSunken },
  rowControl: { position: 'absolute', right: 6, bottom: 6 },

  addBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', height: 36, borderRadius: 18, backgroundColor: colors.accent },
  stepBtn: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' },
  stepQty: { minWidth: 20, textAlign: 'center', color: colors.textInverse, fontWeight: '700', fontSize: TYPE.label },

  gallery: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: wp(5), paddingTop: hp(2), rowGap: 12 },
  galleryImg: { width: '48.5%', aspectRatio: 1, borderRadius: 14, backgroundColor: colors.surfaceSunken },

  reviews: { paddingHorizontal: wp(5), paddingTop: hp(2) },
  reviewSummary: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: hp(1) },
  reviewSummaryText: { fontSize: TYPE.subtitle, fontWeight: '700', color: colors.text },
  review: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  reviewHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.primaryText, fontWeight: '700', fontSize: TYPE.body },
  reviewUser: { fontSize: TYPE.body, fontWeight: '700', color: colors.text },
  reviewDate: { fontSize: TYPE.caption, color: colors.textSecondary },
  stars: { flexDirection: 'row' },
  reviewComment: { fontSize: TYPE.body, color: colors.textSecondary, lineHeight: 22, marginTop: 8 },

  basketWrap: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: wp(4), paddingTop: 10, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  basket: { flexDirection: 'row', alignItems: 'center', minHeight: 54, borderRadius: 14, backgroundColor: colors.accent, paddingHorizontal: 16, gap: 12 },
  basketCount: { minWidth: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: colors.textInverse, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  basketCountText: { color: colors.textInverse, fontWeight: '700', fontSize: TYPE.caption },
  basketLabel: { flex: 1, color: colors.textInverse, fontWeight: '700', fontSize: TYPE.body },
  basketTotal: { color: colors.textInverse, fontWeight: '700', fontSize: TYPE.body },
});
