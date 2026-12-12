import { StyleSheet, Platform, StatusBar } from 'react-native';
import { hp, wp } from '../helpers/common';

const makeStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingVertical: hp(2),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: hp(2.2),
    fontWeight: 'bold',
    color: colors.primaryText,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: wp(2),
  },
  scrollContent: {
    padding: wp(5),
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
    elevation: 2,
    shadowColor: colors.shadow,
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  searchIcon: {
    marginRight: wp(2),
  },
  searchInput: {
    flex: 1,
    fontSize: hp(2),
    color: colors.primaryText,
  },
  officeContainer: {
    marginBottom: hp(1.5),
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    overflow: 'hidden',
  },
  officeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: wp(5),
    backgroundColor: colors.surfaceMuted,
  },
  officeHeaderExpanded: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  officeTitle: {
    fontSize: hp(1.9),
    fontWeight: '600',
    color: colors.primaryText,
    width: '90%',
  },
  itemsContainer: {
    backgroundColor: colors.surface,
    paddingHorizontal: wp(5),
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(2),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pdfIcon: {
    marginRight: wp(3),
  },
  itemText: {
    fontSize: hp(1.8),
    color: colors.primaryText,
    flex: 1,
    lineHeight: hp(2.5),
    marginRight: wp(2),
  },
  emptyState: {
    alignItems: 'center',
    marginTop: hp(5),
  },
  emptyText: {
    color: colors.textTertiary,
    marginTop: 10,
    fontSize: hp(1.8),
  }
});

export default makeStyles;
