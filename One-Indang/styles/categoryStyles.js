import { StyleSheet } from 'react-native';
import { hp, wp } from '../helpers/common';
import { TYPE } from '../constants/type';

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
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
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

export default makeStyles;
