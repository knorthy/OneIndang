import { StyleSheet } from 'react-native';
import { hp, wp } from '../helpers/common';
import { TYPE } from '../constants/type';

const makeStyles = (colors, layout) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(2),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: hp(2),
    backgroundColor: colors.surface,
  },
  headerTitle: {
    fontSize: TYPE.display,
    fontWeight: 'bold',
    color: colors.primaryText,
  },
  notificationBtn: {
    padding: wp(2),
    borderRadius: 50,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmented: {
    flexDirection: 'row',
    marginHorizontal: wp(5),
    marginBottom: hp(2),
    padding: 4,
    borderRadius: 14,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segment: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentText: {
    fontSize: TYPE.label,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: colors.textInverse,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: wp(4),
    height: hp(6.5),
    marginBottom: hp(3),

  },
  searchIcon: {
    marginRight: wp(2),
  },
  searchInput: {
    flex: 1,
    fontSize: TYPE.body,
    color: colors.text,
  },
  section: {
    marginBottom: hp(4),
  },
  sectionTitle: {
    fontSize: TYPE.title,
    fontWeight: '800',
    color: colors.primaryText,
    marginBottom: hp(0.5),
  },
  sectionSubtitle: {
    fontSize: TYPE.body,
    color: colors.textSecondary,
    marginBottom: hp(2),
    lineHeight: 22,
  },
  eServicesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between', // Ensures items spread out
    flexWrap: 'wrap', // Allows wrapping if we search and match weird numbers
  },
  eServiceItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: hp(2), // Added margin in case of wrapping
  },
  iconBox: {
    width: hp(8),
    height: hp(8),
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp(1),

  },
  gridLabel: {
    fontSize: TYPE.label,
    textAlign: 'center',
    color: colors.text,
    fontWeight: '500',
  },
  featuredGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: wp(3),
  },
  featuredCard: {
    width: layout.sizeClass === 'compact' ? '48%' : '31.5%',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    padding: wp(4),
    marginBottom: hp(1.5),
    minHeight: hp(16),
    justifyContent: 'space-between',
  },
  featuredCardHidden: {
    width: layout.sizeClass === 'compact' ? '48%' : '31.5%',
    height: 0,
  },
  featuredIconContainer: {
    alignSelf: 'flex-start',
    marginBottom: hp(1),
  },
  featuredTitle: {
    fontSize: TYPE.body,
    fontWeight: '600',
    color: colors.text,
    lineHeight: 22,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    padding: wp(4),
    marginBottom: hp(1.5),
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardIconBox: {
    width: hp(6),
    height: hp(6),
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: wp(4),
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: TYPE.body,
    fontWeight: '600',
    color: colors.text,
    marginBottom: hp(0.5),
  },
  cardSubtitle: {
    fontSize: TYPE.label,
    color: colors.textSecondary,
  },
  listContainer: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: hp(2.2),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  listItemText: {
    fontSize: TYPE.body,
    color: colors.text,
    flex: 1, 
    paddingRight: wp(2),
  },
});

export { makeStyles as styles };
