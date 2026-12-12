import { StyleSheet } from 'react-native';
import { hp, wp } from '../helpers/common';
import { TYPE } from '../constants/type';

const makeStyles = (colors, layout) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  mapHeader: {
    height: hp(33),
  },
  mapBackground: {
    flex: 1,
  },
  searchBarContainer: {
    flexDirection: "row",
    paddingHorizontal: wp(5),
    paddingTop: hp(3),
    alignItems: "center",
  },
  searchInput: {
    flex: 0.98,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 30,
    paddingHorizontal: wp(4),
    paddingVertical: hp(0.5),
    marginLeft: wp(2.5),

  },
  searchIcon: {
    marginRight: wp(2),
  },
  searchPlaceholder: {
    color: colors.textTertiary,
    fontSize: TYPE.body,
  },
  avatarButton: {
    backgroundColor: colors.surface,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: wp(2),
  },
  bellButton: {
    backgroundColor: colors.surface,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: wp(2.5),
  },
  bellBadge: {
    position: "absolute",
    top: 4,
    right: 2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  bellBadgeText: {
    color: colors.textInverse,
    fontSize: TYPE.caption - 2,
    fontWeight: "700",
  },
  mainTitle: {
    fontSize: TYPE.hero,
    fontWeight: "900",
    color: colors.primaryText,
    marginLeft: wp(5),
    marginTop: hp(2.5),
    letterSpacing: 0.5,
  },
  createAccountButton: {
    backgroundColor: colors.surface,
    alignSelf: "flex-start",
    marginLeft: wp(5),
    marginTop: hp(2),
    marginBottom: hp(1.5),
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",

  },
  createAccountText: {
    color: colors.accentText,
    fontWeight: "700",
    fontSize: TYPE.body,
  },
  arrowIcon: {
    marginLeft: 8,
  },
  scrollContent: {
    paddingBottom: hp(5),
  },
  sectionTitle: {
    fontSize: TYPE.heading,
    fontWeight: "800",
    color: colors.primaryText,
    marginTop: hp(3),
    marginBottom: hp(2),
  },
  servicesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  serviceCard: {
    width: layout.sizeClass === 'compact' ? "31%" : "15%", // 3 columns on phones, one row of 6 once there is room
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,

  },
  serviceIconChip: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  serviceTitle: {
    marginTop: 10,
    fontSize: TYPE.label,
    lineHeight: 17,
    fontWeight: "700",
    color: colors.primaryText,
    textAlign: "center",
  },
  bottomBanner: {
    marginHorizontal: wp(5),
    marginTop: hp(5),
    backgroundColor: colors.primary,
    borderRadius: 24,
    paddingVertical: hp(6),
    paddingHorizontal: wp(6),
    alignItems: "center",
  },
  bannerTitle: {
    fontSize: TYPE.display,
    fontWeight: "bold",
    color: colors.textInverse,
    textAlign: "center",
  },
  bannerSubtitle: {
    fontSize: TYPE.body,
    color: colors.onPrimaryMuted,
    textAlign: "center",
    marginTop: 12,
    lineHeight: 24,
  },
  signInButton: {
    marginTop: hp(3),
    backgroundColor: colors.surface,
    paddingHorizontal: wp(25),
    paddingVertical: 16,
    borderRadius: 30,
  },
  signInText: {
    color: colors.accentText,
    fontWeight: "bold",
    fontSize: TYPE.subtitle,
  },
  headerBackground: {
    width: '100%',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
  },
  headerContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(2),
  },
});

export default makeStyles;
