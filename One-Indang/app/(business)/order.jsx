import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated, Share } from 'react-native';
import { Image } from 'expo-image';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { hp, wp } from '../../helpers/common'; 
import { useCart } from '../../context/CartContext'; 
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import { useLayout } from '../../hooks/use-layout';
import { TYPE } from '../../constants/type';
import StatusBarScrim from '../../components/StatusBarScrim';


// --- LOCAL IMAGES MAP ---
const RESTAURANT_MENUS = {
  "Jollibee Indang": [
    { id: 'j1', category: 'Best Sellers', name: 'Chickenjoy - 1pc w/ Rice', price: 99.00, img: require('../../assets/images/foods/chickenjoy.webp') },
    { id: 'j2', category: 'Best Sellers', name: 'Jolly Spaghetti', price: 60.00, img: require('../../assets/images/foods/spaghetti.webp') },
    { id: 'j3', category: 'Burgers', name: 'Yumburger', price: 45.00, img: require('../../assets/images/foods/yumburger.webp') },
    { id: 'j4', category: 'Burgers', name: 'Cheesy Yumburger', price: 65.00, img: require('../../assets/images/foods/yumburger.webp') },
    { id: 'j5', category: 'Sandwiches', name: 'Jolly Hotdog', price: 85.00, img: require('../../assets/images/foods/hotdog.webp') },
    { id: 'j6', category: 'Dessert', name: 'Peach Mango Pie', price: 48.00, img: require('../../assets/images/foods/pie.webp') },
    { id: 'j7', category: 'Buckets', name: 'Chickenjoy Bucket (6pcs)', price: 499.00, img: require('../../assets/images/foods/bucket.webp') },
  ],
  "Siglo Farm Café": [
    { id: 's1', category: 'Coffee', name: 'Barako Brew', price: 120.00, img: require('../../assets/images/foods/coffee.webp') },
    { id: 's2', category: 'Coffee', name: 'Iced Caramel Macchiato', price: 150.00, img: require('../../assets/images/foods/macchiato.webp') },
    { id: 's3', category: 'Mains', name: 'Siglo Salad', price: 220.00, img: require('../../assets/images/foods/salad.webp') },
    { id: 's4', category: 'Mains', name: 'Chicken Adobo w/ Red Rice', price: 280.00, img: require('../../assets/images/foods/adobo.webp') },
    { id: 's5', category: 'Tea', name: 'Fresh Herbal Tea (Tarragon)', price: 90.00, img: require('../../assets/images/foods/tea.webp') },
  ],
  "Celyns Inasal": [
    { id: 'c1', category: 'Inasal', name: 'Paa (Leg) w/ Unli Rice', price: 135.00, img: require('../../assets/images/foods/inasal.webp') },
    { id: 'c2', category: 'Inasal', name: 'Pecho (Breast) w/ Unli Rice', price: 145.00, img: require('../../assets/images/foods/inasal.webp') },
  ],
  "Indang Town Milk Tea": [
    { id: 'm1', category: 'Milk Tea', name: 'Pearl Milk Tea (Large)', price: 95.00, img: require('../../assets/images/foods/milktea.webp') },
  ],
  "Kusina ni Lolo": [
    { id: 'k1', category: 'Soup', name: 'Special Bulalo (Good for 3)', price: 650.00, img: require('../../assets/images/foods/bulalo.webp') },
  ]
};

const DEFAULT_MENU = RESTAURANT_MENUS["Jollibee Indang"];

export default function OrderScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const params = useLocalSearchParams();
  const { name = "Jollibee Indang" } = params;

  const { cartItems, addToCart, removeFromCart, cartTotal, cartCount } = useCart();

  const [activeTab, setActiveTab] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [scrollY] = useState(() => new Animated.Value(0));
  const [overImage, setOverImage] = useState(true); // header still sits on the photo
  const horizontalScrollRef = useRef(null); 
  const { width: winWidth, maxContentWidth, insets } = useLayout();
  const contentWidth = Math.min(winWidth - insets.left - insets.right, maxContentWidth ?? winWidth);
  // keep the active menu page aligned after rotation / window resize
  useEffect(() => { horizontalScrollRef.current?.scrollTo({ x: activeTab * contentWidth, animated: false }); }, [contentWidth]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentMenu = useMemo(() => {
    if (RESTAURANT_MENUS[name]) return RESTAURANT_MENUS[name];
    const key = Object.keys(RESTAURANT_MENUS).find(k => name.includes(k) || k.includes(name));
    return key ? RESTAURANT_MENUS[key] : DEFAULT_MENU;
  }, [name]);

  const categories = useMemo(() => {
    const uniqueCats = [...new Set(currentMenu.map(item => item.category))];
    return uniqueCats;
  }, [currentMenu]);

  const getHeroImage = () => {
    if (name.includes('Jollibee')) return require('../../assets/images/foods/jollibee.webp');
    if (name.includes('Siglo')) return require('../../assets/images/foods/siglo.webp');
    if (name.includes('Celyns')) return require('../../assets/images/foods/celyns.webp');
    if (name.includes('Milk')) return require('../../assets/images/foods/milktea.webp');
    return require('../../assets/images/foods/kusina.webp');
  };

  const getCartItemQty = (id) => {
    const item = cartItems.find(i => i.id === id);
    return item ? item.qty : 0;
  };

  const handleAddToCart = (item) => addToCart(item, name);
  const handleViewCart = () => router.push('/(business)/cart');
  const handleBack = () => router.back(); 

  const onTabPress = (index) => {
    setActiveTab(index);
    horizontalScrollRef.current?.scrollTo({ x: index * contentWidth, animated: true });
  };

  const headerBgOpacity = scrollY.interpolate({
    inputRange: [0, 150],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        <StatusBarScrim over={overImage} />
        
        <View style={[styles.fixedHeaderWrapper, { paddingTop: insets.top + 10 }]}>
            <Animated.View style={[styles.headerBackground, { opacity: headerBgOpacity }]} />
            <View style={styles.headerNav}>
                <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.circleBtn} onPress={handleBack} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <Ionicons name="arrow-back" size={24} color={colors.primaryText} />
                </Touchable>
                <View style={styles.rightHeaderBtns}>
                  <Touchable accessibilityRole="button" accessibilityLabel="Save to favourites" accessibilityState={{ selected: !!isFavorite }} style={styles.circleBtn} onPress={() => setIsFavorite(!isFavorite)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={24} color={isFavorite ? colors.accentText : colors.primaryText} />
                  </Touchable>
                  <Touchable accessibilityRole="button" accessibilityLabel="Share" style={styles.circleBtn} onPress={() => Share.share({ message: `Order from ${name} in Indang!` })} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Ionicons name="share-outline" size={24} color={colors.primaryText} />
                  </Touchable>
                </View>
            </View>
        </View>

        <Animated.ScrollView 
          stickyHeaderIndices={[2]} 
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true, listener: (e) => setOverImage(e.nativeEvent.contentOffset.y < 100) })}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: hp(15) }}
        >
          <View style={styles.heroContainer}>
             <Image source={getHeroImage()} alt={name} style={styles.heroImage} />
             <View style={styles.logoBadge}>
               <Image source={getHeroImage()} style={styles.logoImg} contentFit="contain" />
             </View>
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.restaurantName}>{name}</Text>
            <View style={styles.mainRatingRow}>
              <Ionicons name="star" size={16} color={colors.star} />
              <Text style={styles.ratingValue}> 4.8 (Verified)</Text>
            </View>
            
            <View style={styles.deliveryBox}>
              <View style={styles.deliveryContent}>
                <View style={styles.iconWrapper}><MaterialCommunityIcons name="moped" size={24} color={colors.accentText} /></View>
                <View style={styles.deliveryTextContainer}>
                  <Text style={styles.deliveryTitle}>Delivery</Text>
                  <Text style={styles.deliverySub}>₱ 59.00 • 25-50 min</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.stickyArea}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
              {categories.map((tab, index) => (
                <Touchable accessibilityRole="button" key={tab} onPress={() => onTabPress(index)} style={[styles.tabBtn, activeTab === index && styles.activeTab]}>
                  <Text maxFontSizeMultiplier={1.3} style={[styles.tabText, activeTab === index && styles.activeTabText]}>{tab}</Text>
                </Touchable>
              ))}
            </ScrollView>
          </View>

          <ScrollView ref={horizontalScrollRef} horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEnabled={false}>
            {categories.map((category, catIndex) => {
               const filteredItems = currentMenu.filter(item => item.category === category);
               return (
                <View key={catIndex} style={[styles.menuPage, { width: contentWidth }]}>
                  <Text style={styles.sectionHeader}>{category}</Text>
                  <View style={styles.menuGrid}>
                    {filteredItems.map((item) => (
                      <MenuItem 
                        key={item.id} 
                        {...item} 
                        qty={getCartItemQty(item.id)}
                        onAdd={() => handleAddToCart(item)}
                        onRemove={() => removeFromCart(item.id)}
                      />
                    ))}
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </Animated.ScrollView>

        {cartCount > 0 && (
          <View style={styles.cartBarContainer}>
            <Touchable accessibilityRole="button" style={styles.cartBar} onPress={handleViewCart} activeOpacity={0.9}>
              <View style={styles.cartLeft}>
                <View style={styles.cartBadge}><Text maxFontSizeMultiplier={1.3} style={styles.cartBadgeText}>{cartCount}</Text></View>
                <View style={{marginLeft: 12}}>
                    <Text style={styles.viewOrderText}>View your cart</Text>
                    <Text style={styles.restaurantSubText}>{cartItems[0]?.restaurant === name ? name : "Active Order"}</Text>
                </View>
              </View>
              <Text style={styles.cartPriceText}>₱ {cartTotal.toFixed(2)}</Text>
            </Touchable>
          </View>
        )}
      </View>
    </GestureHandlerRootView>
  );
}

const MenuItem = ({ name, price, img, qty, onAdd, onRemove }) => {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  return (
  <View style={styles.foodCard}>
    <View style={styles.imageContainer}>
      <Image source={img} alt={name} style={styles.foodImg} contentFit="contain" />
    </View>
    <View style={styles.foodContent}>
        <Text style={styles.foodName} numberOfLines={2}>{name}</Text>
        <Text style={styles.foodPrice}>₱ {price.toFixed(2)}</Text>
        
        {qty === 0 ? (
            <Touchable accessibilityRole="button" accessibilityLabel="Add one more" style={styles.addBtnCircle} onPress={onAdd}>
                <Ionicons name="add" size={24} color={colors.accentText} />
            </Touchable>
        ) : (
            <View style={styles.counterControl}>
                <Touchable accessibilityRole="button" accessibilityLabel="Remove one" onPress={onRemove} style={styles.counterBtn}>
                    <Ionicons name="remove" size={18} color={colors.textInverse} />
                </Touchable>
                <Text style={styles.counterVal}>{qty}</Text>
                <Touchable accessibilityRole="button" accessibilityLabel="Add one more" onPress={onAdd} style={styles.counterBtn}>
                    <Ionicons name="add" size={18} color={colors.textInverse} />
                </Touchable>
            </View>
        )}
    </View>
  </View>
);
};

const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  fixedHeaderWrapper: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1000, paddingHorizontal: wp(4), paddingBottom: 10 },
  headerBackground: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.surface, shadowColor: colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 4 },
  headerNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rightHeaderBtns: { flexDirection: 'row', gap: 12 },
  circleBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: colors.shadow, shadowOpacity: 0.1, shadowRadius: 4 },
  heroContainer: { height: hp(22), backgroundColor: colors.surfaceSunken },
  heroImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  logoBadge: { position: 'absolute', bottom: -30, alignSelf: 'center', width: 70, height: 70, backgroundColor: colors.surface, borderRadius: 35, elevation: 5, justifyContent: 'center', alignItems: 'center' },
  logoImg: { width: '80%', height: '80%' },
  infoSection: { paddingHorizontal: wp(5), marginTop: 40, alignItems: 'center' },
  restaurantName: { fontSize: TYPE.heading, fontWeight: 'bold', color: colors.primaryText },
  mainRatingRow: { flexDirection: 'row', marginTop: 4, marginBottom: 15, alignItems: 'center' },
  ratingValue: { color: colors.textSecondary, fontSize: TYPE.label },
  deliveryBox: { width: '100%', borderRadius: 12, padding: 12, backgroundColor: colors.surface, elevation: 2 },
  deliveryContent: { flexDirection: 'row', alignItems: 'center' },
  iconWrapper: { marginRight: 10 },
  deliveryTextContainer: { flex: 1 },
  deliveryTitle: { fontWeight: 'bold', fontSize: TYPE.label, color: colors.primaryText },
  deliverySub: { color: colors.textSecondary, fontSize: TYPE.caption },
  changeText: { color: colors.accentText, fontWeight: 'bold', fontSize: TYPE.label },
  stickyArea: { backgroundColor: colors.surface, zIndex: 100, paddingTop: 10 },
  tabScroll: { paddingHorizontal: wp(5), paddingBottom: 10 },
  tabBtn: { marginRight: 20, paddingBottom: 8, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  activeTab: { borderBottomColor: colors.accent },
  tabText: { fontWeight: '600', color: colors.textSecondary, fontSize: TYPE.label },
  activeTabText: { color: colors.accentText },
  menuPage: { paddingHorizontal: wp(5), paddingTop: 20 },
  sectionHeader: { fontSize: TYPE.title, fontWeight: 'bold', marginBottom: 15, color: colors.primaryText },
  menuGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  foodCard: { width: wp(43), backgroundColor: colors.surface, borderRadius: 12, marginBottom: 20, elevation: 3, overflow: 'hidden' },
  imageContainer: { height: wp(30), width: '100%', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  foodImg: { width: '90%', height: '90%' },
  foodContent: { padding: 10 },
  foodName: { fontWeight: '700', fontSize: TYPE.label, color: colors.text, height: 35 },
  foodPrice: { fontWeight: '600', color: colors.textSecondary, marginTop: 4, fontSize: TYPE.label },
  addBtnCircle: { alignSelf: 'flex-end', marginTop: 5, backgroundColor: colors.surface, borderRadius: 22, width: 44, height: 44, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.border, elevation: 2 },
  counterControl: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', marginTop: 5, backgroundColor: colors.accent, borderRadius: 20, paddingHorizontal: 4, paddingVertical: 2 },
  counterBtn: { padding: 4 },
  counterVal: { color: colors.textInverse, fontWeight: 'bold', marginHorizontal: 6, fontSize: TYPE.label },
  cartBarContainer: { position: 'absolute', bottom: 20, left: 0, right: 0, paddingHorizontal: wp(4) },
  cartBar: { backgroundColor: colors.primary, height: 65, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, elevation: 8 },
  cartLeft: { flexDirection: 'row', alignItems: 'center' },
  cartBadge: { backgroundColor: colors.surface, width: 26, height: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.primaryText },
  cartBadgeText: { color: colors.primaryText, fontWeight: 'bold', fontSize: TYPE.caption },
  viewOrderText: { color: colors.textInverse, fontWeight: 'bold', fontSize: TYPE.body },
  restaurantSubText: { color: colors.overlay, fontSize: TYPE.caption },
  cartPriceText: { color: colors.textInverse, fontWeight: 'bold', fontSize: TYPE.body },
});