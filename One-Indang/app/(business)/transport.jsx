import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Linking,
  Share,
  Alert,
  BackHandler // 1. Import BackHandler
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';


import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { hp, wp } from '../../helpers/common';
import { TYPE } from '../../constants/type';

// --- DATA ---
const BASE_DATA = [
  { id: '1', name: 'Indang Central Terminal', sub: 'Bus & Jeepney Routes • To Trece/Manila', rating: '4.5', distance: '0.2 km', image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400', tag: 'Main Hub', verified: true, category: 'Terminals', location: 'Poblacion 4', price: 'Varies', capacity: 'Large', time: '4AM - 10PM', agent: 'LGU Terminal', phone: '0464150000' },
  { id: '2', name: 'Tricycle TODA - Town Plaza', sub: 'Local Neighborhood Service', rating: '4.8', distance: '0.1 km', image: 'https://images.unsplash.com/photo-1599321520108-36940a696414?w=400', tag: '24/7', verified: true, category: 'Tricycle', location: 'Indang Plaza', price: '20', capacity: '4 Pax', time: '24/7', agent: 'TODA Dispatch', phone: '09123456789' },
  { id: '3', name: 'Indang Rent-a-Car', sub: 'Self-drive & Chauffeur Services', rating: '4.7', distance: '1.5 km', image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400', tag: 'Reliable', verified: true, category: 'Rentals', location: 'Brgy. San Jose', price: '1,500', capacity: '5 Seats', time: 'Daily', agent: 'Leo Rentals', phone: '09987654321' },
  { id: '4', name: 'Shuttle Express', sub: 'Point-to-Point Van Service', rating: '4.4', distance: '0.5 km', image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400', tag: 'Direct', verified: false, category: 'Terminals', location: 'Poblacion 1', price: '80', capacity: '14 Pax', time: 'Scheduled', agent: 'Express Dispatch', phone: '09112223333' },
];

// Expanded Data for Scrolling
const TRANSPORT_HUBS = [
  ...BASE_DATA,
  { ...BASE_DATA[1], id: '5', name: 'Bancod Tricycle Station', location: 'Brgy. Bancod' },
  { ...BASE_DATA[3], id: '6', name: 'Van Terminal to Dasma', location: 'Poblacion 3' },
  { ...BASE_DATA[0], id: '7', name: 'Jeepney Stop (Alulod)', location: 'Brgy. Alulod' },
  { ...BASE_DATA[2], id: '8', name: 'Motorcycle Rentals', location: 'Town Plaza' },
];

const FILTERS = ['All', 'Terminals', 'Tricycle', 'Rentals', 'Logistics'];

const GALLERY_IMGS = [
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400',
  'https://images.unsplash.com/photo-1599321520108-36940a696414?w=400',
  'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400',
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400',
];

const REVIEWS_DATA = [
  { id: 1, user: 'Commuter 1', rating: 5, comment: 'Very organized terminal. Buses leave on time.', date: '1 day ago' },
  { id: 2, user: 'Tourist', rating: 4, comment: 'Tricycle drivers are friendly but fares can vary.', date: '3 days ago' },
];

export default function TransportScreen() {
  const colors = useColors();
  const styles = useStyles(makeStyles);
  const router = useRouter();
  const [selectedItem, setSelectedItem] = useState(null); 
  const [searchQuery, setSearchQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0); 
  const [activeTab, setActiveTab] = useState('About');

  // --- FIX: HANDLE DEVICE BACK BUTTON ---
  useEffect(() => {
    const onBackPress = () => {
      if (selectedItem) {
        // If details are open, close them to go back to the list
        setSelectedItem(null);
        return true; // Prevent default behavior (exiting screen)
      }
      // If list is open, let default behavior happen (go back to previous screen)
      return false; 
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

    return () => subscription.remove();
  }, [selectedItem]);

  // --- ACTIONS ---
  const handleBook = () => {
    Alert.alert("Coming Soon", "This feature is not available coming soon...");
  };

  const handleShare = async (item) => {
    if (!item) return;
    try {
      await Share.share({ message: `Travel via ${item.name} in Indang!`, url: item.image });
    } catch (error) { console.log(error.message); }
  };

  const handleCall = (phone) => {
    if(phone) Linking.openURL(`tel:${phone}`);
  };

  // --- TAB RENDERERS ---

  // 1. ABOUT TAB
  const renderAboutTab = () => (
    <View style={{ marginTop: hp(2) }}>
      <View style={styles.amenitiesRow}>
        <View style={styles.amenity}>
          <Ionicons name="map-outline" size={22} color={colors.accentText} />
          <Text style={styles.amenityText}>Routes</Text>
        </View>
        <View style={styles.amenity}>
          <MaterialCommunityIcons name="clock-outline" size={22} color={colors.accentText} />
          <Text style={styles.amenityText}>{selectedItem?.time}</Text>
        </View>
        <View style={styles.amenity}>
          <MaterialCommunityIcons name="account-group-outline" size={22} color={colors.accentText} />
          <Text style={styles.amenityText}>{selectedItem?.capacity}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Hub Info</Text>
      <Text style={styles.description}>
        {selectedItem?.sub}. Reliable transport node in Indang, providing essential connectivity for locals and tourists alike.
        <Text style={styles.readMore}> Read more</Text>
      </Text>

      <Text style={styles.sectionTitle}>Dispatch Contact</Text>
      <View style={styles.agentRow}>
        <Image source={{ uri: 'https://i.pravatar.cc/150?u=trans' }} style={styles.agentAvatar} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.agentName}>{selectedItem?.agent || 'Dispatcher'}</Text>
          <Text style={styles.agentTitle}>Supervisor</Text>
        </View>
        <View style={styles.agentActions}>
          <Touchable accessibilityRole="button" accessibilityLabel={`Call ${selectedItem?.name}`} style={styles.agentActionBtn} onPress={() => handleCall(selectedItem?.phone)}>
            <Ionicons name="call-outline" size={20} color={colors.accentText} />
          </Touchable>
        </View>
      </View>
    </View>
  );

  // 2. GALLERY TAB
  const renderGalleryTab = () => (
    <View style={styles.galleryGrid}>
      {GALLERY_IMGS.map((img, index) => (
        <Image key={index} source={{ uri: img }} style={styles.galleryImg} />
      ))}
    </View>
  );

  // 3. REVIEW TAB
  const renderReviewTab = () => (
    <View style={{ marginTop: hp(2) }}>
      {REVIEWS_DATA.map((review) => (
        <View key={review.id} style={styles.reviewItem}>
          <View style={styles.reviewHeader}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
               <View style={styles.reviewAvatar}><Text style={{color: colors.primaryText, fontWeight: 'bold'}}>{review.user[0]}</Text></View>
               <Text style={styles.reviewUser}>{review.user}</Text>
            </View>
            <Text style={styles.reviewDate}>{review.date}</Text>
          </View>
          <View style={{ flexDirection: 'row', marginBottom: 5, paddingLeft: 52 }}>
            {[1,2,3,4,5].map(s => (
              <Ionicons key={s} name="star" size={14} color={s <= review.rating ? colors.star : colors.textTertiary} />
            ))}
          </View>
          <Text style={styles.reviewComment}>{review.comment}</Text>
        </View>
      ))}
    </View>
  );

  // --- MAIN RENDERERS ---

  const renderDetails = () => {
    if (!selectedItem) return null;

    return (
      <View style={styles.detailContainer}>
        <ColumnScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(15) }}>
          <View style={styles.imageContainer}>
            <Image source={{ uri: selectedItem?.image }} style={styles.mainImage} />
            <SafeAreaView style={styles.headerOverlay} edges={['top', 'left', 'right']}>
              <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.circleBtn} onPress={() => setSelectedItem(null)}>
                <Ionicons name="arrow-back" size={20} color={colors.primaryText} />
              </Touchable>
              <View style={{ flexDirection: 'row' }}>
                <Touchable accessibilityRole="button" accessibilityLabel="Share" style={[styles.circleBtn, { marginRight: 10 }]} onPress={() => handleShare(selectedItem)}>
                  <Ionicons name="share-social-outline" size={20} color={colors.primaryText} />
                </Touchable>
                <Touchable accessibilityRole="button" accessibilityLabel="Save to favourites" style={styles.circleBtn}>
                  <Ionicons name="heart-outline" size={20} color={colors.accentText} />
                </Touchable>
              </View>
            </SafeAreaView>
          </View>

          <View style={styles.contentPadding}>
            <View style={styles.rowBetween}>
              <View style={styles.typeBadge}><Text style={styles.typeText}>{selectedItem?.category}</Text></View>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={16} color={colors.star} />
                <Text style={styles.ratingText}> {selectedItem?.rating} (Rating)</Text>
              </View>
            </View>

            <Text style={styles.title}>{selectedItem?.name}</Text>
            <Text style={styles.address}>{selectedItem?.location}</Text>

            {/* TABS */}
            <View style={styles.tabContainer}>
              {['About', 'Gallery', 'Review'].map((tab) => (
                <Touchable accessibilityRole="tab" accessibilityState={{ selected: activeTab === tab }} 
                  key={tab} 
                  onPress={() => setActiveTab(tab)} 
                  style={[styles.tabItem, activeTab === tab && styles.activeTabItem]}
                >
                  <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                </Touchable>
              ))}
            </View>

            {/* TAB CONTENT SWITCHER */}
            {activeTab === 'About' && renderAboutTab()}
            {activeTab === 'Gallery' && renderGalleryTab()}
            {activeTab === 'Review' && renderReviewTab()}
          </View>
        </ColumnScrollView>

        {/* FOOTER */}
        <View style={styles.footer}>
          <View>
            <Text style={styles.footerLabel}>Base Fare</Text>
            <Text style={styles.priceText}>₱{selectedItem?.price} <Text style={styles.perMonth}>/start</Text></Text>
          </View>
          <Touchable accessibilityRole="button" 
            style={[styles.bookBtn, {backgroundColor: colors.accent}]}
            onPress={handleBook}
          >
            <Text style={styles.bookBtnText}>Book Trip</Text>
          </Touchable>
        </View>
      </View>
    );
  };

  // Filter Logic
  const filteredData = useMemo(() => {
    const category = FILTERS[activeIndex];
    return TRANSPORT_HUBS.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.sub.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = category === 'All' || item.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeIndex]);

  const renderList = () => (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* SCROLLVIEW WITH STICKY HEADER AT INDEX 1 */}
      <ColumnScrollView keyboardShouldPersistTaps="handled" 
        stickyHeaderIndices={[1]} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: hp(5) }}
      >
        
        {/* Index 0: Header (Scrolls Away) */}
        <View style={styles.headerBox}>
          <Touchable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.primaryText} />
          </Touchable>
          <Text style={styles.headerTitle}>Transport</Text>
        </View>

        {/* Index 1: Sticky Menu (Search + Filters) */}
        <View style={styles.stickyContainer}>
          <View style={styles.searchContainer}>
            <View style={styles.searchBar}>
              <TextInput accessibilityLabel="Search routes or terminals" 
                placeholder="Search routes or terminals..." 
                style={styles.searchInput}
                placeholderTextColor={colors.textTertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <Ionicons name="bus-outline" size={20} color={colors.primaryText} />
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
                  <Text style={[styles.filterText, activeIndex === index && styles.activeFilterText]}>{filter}</Text>
                </Touchable>
              ))}
            </ScrollView>
          </View>
        </View>

        {/* Index 2: List Content */}
        <View style={styles.listContent}>
          {filteredData.map((item) => (
            <Touchable accessibilityRole="button" key={item.id} style={styles.itemContainer} activeOpacity={0.8} onPress={() => setSelectedItem(item)}>
              <View style={styles.imageWrapper}>
                <Image source={{ uri: item.image }} style={styles.bizImage} />
                {item.verified && (
                  <View style={styles.checkBadge}>
                    <Ionicons name="navigate" size={14} color={colors.accentText} />
                  </View>
                )}
              </View>

              <View style={styles.infoWrapper}>
                <View style={styles.titleRow}>
                  <Text style={styles.bizName} numberOfLines={1}>{item.name}</Text>
                  {item.tag && (
                    <View style={styles.labelBadge}><Text style={styles.labelText}>{item.tag}</Text></View>
                  )}
                </View>
                <Text style={styles.bizSub} numberOfLines={1}>{item.sub}</Text>
                <View style={styles.locationRow}>
                  <Ionicons name="location-sharp" size={14} color={colors.earth} />
                  <Text style={styles.locationText} numberOfLines={1}>{item.location}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.ratingTextSmall}>{item.rating} ★  •  {item.distance}</Text>
                  <Ionicons name="heart-outline" size={22} color={colors.accentText} />
                </View>
              </View>
            </Touchable>
          ))}
        </View>

      </ColumnScrollView>
    </SafeAreaView>
  );

  return selectedItem ? renderDetails() : renderList();
}

const makeStyles = (colors) => StyleSheet.create({
  // CONTAINER
  container: { flex: 1, backgroundColor: colors.surface },
  
  // HEADER
  headerBox: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: wp(4), 
    paddingTop: hp(1), 
    paddingBottom: hp(1),
    backgroundColor: colors.surface
  },
  headerTitle: { fontSize: TYPE.heading, fontWeight: 'bold', marginLeft: wp(2), color: colors.primaryText },
  backBtn: { padding: 4 },

  // STICKY CONTAINER
  stickyContainer: {
    backgroundColor: colors.surface,
    paddingBottom: hp(1),
    paddingTop: hp(1),
    elevation: 4, 
    shadowColor: colors.shadow, 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    zIndex: 10,
  },
  searchContainer: { paddingHorizontal: wp(4), marginBottom: hp(1.5) },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceMuted, borderRadius: 25, paddingHorizontal: 15, minHeight: 45, borderWidth: 1, borderColor: colors.border },
  searchInput: { flex: 1, fontSize: TYPE.label, color: colors.text },
  
  filterRowContainer: { marginBottom: 5 },
  filterScroll: { paddingHorizontal: wp(4) },
  filterPill: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface, marginRight: 10, borderWidth: 1, borderColor: colors.border },
  activePill: { backgroundColor: colors.accent, borderColor: colors.accent },
  filterText: { color: colors.textSecondary, fontWeight: '600', fontSize: TYPE.label },
  activeFilterText: { color: colors.textInverse },

  // LIST CONTENT
  listContent: { paddingHorizontal: wp(4), marginTop: hp(1) },
  itemContainer: { flexDirection: 'row', marginBottom: hp(2.5), alignItems: 'center' },
  imageWrapper: { position: 'relative' },
  bizImage: { width: wp(32), height: wp(28), borderRadius: 16, backgroundColor: colors.surfaceSunken },
  checkBadge: { position: 'absolute', bottom: -5, right: -5, backgroundColor: colors.surface, borderRadius: 12, padding: 4, elevation: 2 },
  infoWrapper: { flex: 1, marginLeft: wp(4), justifyContent: 'center' },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bizName: { fontSize: TYPE.body, fontWeight: 'bold', color: colors.text, flex: 1, marginRight: 8 },
  labelBadge: { backgroundColor: colors.accentSoft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  labelText: { color: colors.accentText, fontSize: TYPE.caption, fontWeight: 'bold', textTransform: 'uppercase' },
  bizSub: { fontSize: TYPE.caption, color: colors.textSecondary, marginTop: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  locationText: { fontSize: TYPE.caption, color: colors.textSecondary, marginLeft: 2 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  ratingTextSmall: { fontSize: TYPE.label, color: colors.textSecondary, fontWeight: '600' },

  // DETAIL VIEW STYLES
  detailContainer: { flex: 1, backgroundColor: colors.surface },
  imageContainer: { width: wp(100), height: hp(40) },
  mainImage: { width: '100%', height: '100%' },
  headerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: wp(5) },
  circleBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.overlay, justifyContent: 'center', alignItems: 'center' },
  contentPadding: { paddingHorizontal: wp(5), paddingTop: hp(2) },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  typeBadge: { backgroundColor: colors.accentSoft, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  typeText: { color: colors.accentText, fontWeight: '600' },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { color: colors.textSecondary, fontSize: TYPE.label },
  title: { fontSize: TYPE.heading, fontWeight: 'bold', marginTop: 10, color: colors.primaryText },
  address: { color: colors.textSecondary },
  
  // TABS
  tabContainer: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, marginTop: hp(2) },
  tabItem: { paddingVertical: 12, marginRight: wp(8) },
  activeTabItem: { borderBottomWidth: 3, borderBottomColor: colors.accent },
  tabText: { color: colors.textSecondary, fontSize: TYPE.body, fontWeight: '600' },
  activeTabText: { color: colors.accentText },

  // AMENITIES
  amenitiesRow: { flexDirection: 'row', marginTop: hp(2), justifyContent: 'space-between' },
  amenity: { flexDirection: 'row', alignItems: 'center' },
  amenityText: { marginLeft: 6, fontWeight: '500', color: colors.primaryText },
  sectionTitle: { fontSize: TYPE.subtitle, fontWeight: 'bold', marginTop: hp(3), color: colors.primaryText },
  description: { color: colors.textSecondary, lineHeight: 22 },
  readMore: { color: colors.accentText, fontWeight: '600' },
  agentRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  agentAvatar: { width: 50, height: 50, borderRadius: 25 },
  agentName: { fontWeight: 'bold', fontSize: TYPE.body, color: colors.primaryText },
  agentTitle: { color: colors.textSecondary },
  agentActions: { flexDirection: 'row' },
  agentActionBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: colors.accentSoft, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
  
  // GALLERY
  galleryGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: hp(2) },
  galleryImg: { width: wp(43), height: wp(43), borderRadius: 15, marginBottom: 15, backgroundColor: colors.surfaceSunken },

  // REVIEWS
  reviewItem: { marginBottom: 20, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: colors.border },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  reviewAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  reviewUser: { fontWeight: 'bold', fontSize: TYPE.body, color: colors.text },
  reviewDate: { color: colors.textTertiary, fontSize: TYPE.caption },
  reviewComment: { color: colors.textSecondary, lineHeight: 20, paddingLeft: 52 },

  // FOOTER
  footer: { 
    position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.surface, 
    paddingHorizontal: wp(5), paddingBottom: hp(4), paddingTop: 15, 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
    borderTopLeftRadius: 30, borderTopRightRadius: 30, elevation: 20,
    shadowColor: colors.shadow, shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 10,
  },
  footerLabel: { color: colors.textSecondary },
  priceText: { fontSize: TYPE.title, fontWeight: 'bold', color: colors.accentText },
  perMonth: { fontSize: TYPE.label, fontWeight: 'normal', color: colors.textSecondary },
  bookBtn: { paddingHorizontal: wp(10), paddingVertical: hp(2), borderRadius: 15 },
  bookBtnText: { color: colors.textInverse, fontWeight: 'bold' }
});