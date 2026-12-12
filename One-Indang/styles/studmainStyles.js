import { StyleSheet, Platform } from 'react-native';
import { hp, wp } from '../helpers/common';
import { TYPE } from '../constants/type';


const makeStyles = (colors, layout) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.canvas },
  scrollContent: { paddingBottom: hp(5) },

  // Header & Home Styles
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: wp(5), marginTop: hp(2) },
  locationLabel: { fontSize: TYPE.label, color: colors.textTertiary, marginBottom: hp(0.5) },
  locationRowMain: { flexDirection: 'row', alignItems: 'center' },
  locationMainText: { fontSize: TYPE.subtitle, fontWeight: '700', marginLeft: wp(1) },
  notificationBtn: { position: 'relative', padding: wp(2), backgroundColor: colors.surface, borderRadius: 50, elevation: 2, shadowColor: colors.shadow, shadowOpacity: 0.1, shadowRadius: 5 },
  notificationDot: { position: 'absolute', top: hp(1.5), right: wp(2.8), width: wp(2), height: wp(2), borderRadius: wp(1), borderWidth: 1, borderColor: colors.surface },

  searchContainer: { flexDirection: 'row', paddingHorizontal: wp(5), marginTop: hp(3), gap: wp(3) },
  searchInputWrapper: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 15, paddingHorizontal: wp(4), minHeight: hp(6.5), elevation: 1, shadowColor: colors.shadow, shadowOpacity: 0.05, shadowRadius: 5 },
  searchInput: { flex: 1, marginLeft: wp(2), fontSize: TYPE.body, color: colors.text },

  categoriesContainer: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: wp(5), marginTop: hp(3) },
  categoryItem: { alignItems: 'center' },
  categoryIconContainer: { width: wp(16), height: wp(16), backgroundColor: colors.surfaceMuted, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: hp(1) },
  categoryText: { fontSize: TYPE.label, color: colors.textSecondary, fontWeight: '500' },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: wp(5), marginTop: hp(3), marginBottom: hp(2) },
  sectionTitle: { fontSize: TYPE.subtitle, fontWeight: '700' },
  seeAllText: { fontSize: TYPE.body, fontWeight: '600' },

  // List Cards Styles 
  horizontalList: { paddingLeft: wp(5), paddingRight: wp(2) },
  cardContainer: { width: wp(65), backgroundColor: colors.surface, borderRadius: 20, marginRight: wp(4), padding: wp(3), shadowColor: colors.shadow, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5, marginBottom: hp(2) },
  cardImageContainer: { position: 'relative', width: '100%', height: hp(18), borderRadius: 15, overflow: 'hidden', marginBottom: hp(1.5) },
  cardImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  cardTypeTag: { position: 'absolute', bottom: hp(1.5), left: wp(3), paddingHorizontal: wp(3), paddingVertical: hp(0.5), borderRadius: 8 },
  cardTypeText: { color: colors.textInverse, fontSize: TYPE.caption, fontWeight: '600' },
  cardContent: { gap: hp(0.5) },
  cardTitle: { fontSize: TYPE.body, fontWeight: '700' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: hp(0.5) },
  locationText: { fontSize: TYPE.label, color: colors.textSecondary },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceText: { fontSize: TYPE.body, fontWeight: '700' },
  priceSubText: { fontSize: TYPE.label, fontWeight: '400', color: colors.textSecondary },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: TYPE.label, color: colors.text, fontWeight: '600' },

  nearbyList: { paddingHorizontal: wp(5) },
  nearbyContainer: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 15, padding: wp(3), marginBottom: hp(2), shadowColor: colors.shadow, shadowOpacity: 0.05, shadowRadius: 5, elevation: 3 },
  nearbyImage: { width: wp(22), height: wp(22), borderRadius: 12 },
  nearbyContent: { flex: 1, marginLeft: wp(3), justifyContent: 'space-between', paddingVertical: hp(0.5) },
  tagRatingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  smallTypeTag: { backgroundColor: colors.primarySoft, paddingHorizontal: wp(2), paddingVertical: hp(0.3), borderRadius: 5 },
  smallTypeText: { fontSize: TYPE.caption, fontWeight: '600' },
  nearbyTitle: { fontSize: TYPE.body, fontWeight: '700' },
  priceTextSmall: { fontSize: TYPE.body, fontWeight: '700', marginTop: hp(0.5) },

  // PROPERTY DETAILS STYLES
  detailsImage: { width: '100%', height: hp(40), justifyContent: 'space-between', paddingBottom: hp(2) },
  detailsHeaderIcons: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: wp(5), marginTop: hp(2) },
  iconCircle: { width: hp(5), height: hp(5), backgroundColor: colors.surface, borderRadius: 50, justifyContent: 'center', alignItems: 'center', elevation: 2 },
  
  detailsBody: { flex: 1, backgroundColor: colors.surface, marginTop: -hp(2), borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: wp(5), paddingTop: hp(3) },
  flexRowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp(2) },
  blueTag: { paddingHorizontal: wp(3), paddingVertical: hp(0.8), borderRadius: 8 },
  detailsTitle: { fontSize: TYPE.heading, fontWeight: '800', marginBottom: hp(1) },
  detailsLocation: { fontSize: TYPE.body, marginBottom: hp(3) },
  
  tabContainer: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, marginBottom: hp(3) },
  tabItem: { marginRight: wp(8), paddingBottom: hp(1) },
  tabText: { fontSize: TYPE.body },

  // Content Styles
  facilitiesContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: hp(4) },
  facilityItem: { flexDirection: 'row', alignItems: 'center', gap: wp(2), backgroundColor: colors.surfaceMuted, paddingHorizontal: wp(4), paddingVertical: hp(1.5), borderRadius: 12 },
  facilityText: { color: colors.textSecondary, fontSize: TYPE.label, fontWeight: '600' },

  descriptionTitle: { fontSize: TYPE.subtitle, fontWeight: '700', color: colors.text, marginBottom: hp(1.5) },
  descriptionText: { fontSize: TYPE.label, color: colors.textSecondary, lineHeight: 20, marginBottom: hp(4) },

  agentContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp(5) },
  agentImage: { width: hp(6), height: hp(6), borderRadius: 50 },
  agentBtn: { width: hp(6), height: hp(6), backgroundColor: colors.primary, borderRadius: 50, justifyContent: 'center', alignItems: 'center' },

  // Gallery Styles
  galleryContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: wp(6), marginBottom: hp(4), justifyContent: 'center' },
  galleryImage: { width: wp(40), height: wp(40), borderRadius: 10, backgroundColor: colors.surfaceMuted, resizeMode: 'cover' },

  // IMAGE VIEWER MODAL STYLES
  modalContainer: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'center', alignItems: 'center' },
  closeButton: { position: 'absolute', top: Platform.OS === 'ios' ? hp(6) : hp(3), right: wp(5), zIndex: 10, backgroundColor: colors.scrim, padding: 8, borderRadius: 50 },
  fullScreenImageContainer: { width: layout.width, height: layout.height, justifyContent: 'center', alignItems: 'center' },
  fullScreenImage: { width: '100%', height: '80%' },

  // Review Styles
  reviewsContainer: { marginBottom: hp(4) },
  reviewItem: { marginBottom: hp(3), borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: hp(2) },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp(1) },
  reviewAvatar: { width: hp(5), height: hp(5), borderRadius: 25, backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center' },
  reviewName: { fontWeight: '700', fontSize: TYPE.body, color: colors.text },
  reviewDate: { color: colors.textTertiary, fontSize: TYPE.caption },
  reviewText: { color: colors.textSecondary, fontSize: TYPE.label, lineHeight: 20 },

  footerBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: wp(5), paddingVertical: hp(2), paddingBottom: Platform.OS === 'ios' ? hp(4) : hp(2) },
  bookBtn: { paddingHorizontal: wp(8), paddingVertical: hp(1.8), borderRadius: 30 },
  bookBtnText: { color: colors.textInverse, fontWeight: '700', fontSize: TYPE.body }

});

export { makeStyles as styles };
