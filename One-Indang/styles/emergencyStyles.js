import { StyleSheet } from 'react-native';
import { hp, wp } from '../helpers/common';

const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.canvas },
  appHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: wp(5), paddingTop: hp(4), paddingBottom: hp(1) },
  headerTitle: { fontSize: wp(8), fontWeight: "900", color: colors.primaryText },
  iconCircle: { backgroundColor: colors.surface, padding: wp(2.5), borderRadius: wp(10), elevation: 3 },
  searchSection: { paddingHorizontal: wp(5), marginVertical: hp(2) },
  searchBar: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, paddingHorizontal: wp(4), height: hp(6), borderRadius: wp(10), elevation: 2 },
  searchInput: { flex: 1, marginLeft: wp(2), fontSize: wp(4) },
  scrollPadding: { paddingBottom: hp(5) },
  mainCard: { backgroundColor: colors.surface, marginHorizontal: wp(5), marginBottom: hp(2), borderRadius: wp(5), padding: wp(5), elevation: 2 },
  cardHeaderRow: { flexDirection: "row", alignItems: "center", marginBottom: hp(2) },
  cardHeaderText: { fontSize: wp(4.2), fontWeight: "700", marginLeft: wp(2), color: colors.text },
  sliderTrack: { height: hp(7), backgroundColor: colors.accentSoft, borderRadius: wp(10), borderWidth: 1, borderColor: colors.accentSoft, justifyContent: "center", alignItems: "center", overflow: "hidden", position: 'relative' },
  sliderContent: { width: '100%', alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  sliderText: { color: colors.accentText, fontWeight: "700", fontSize: wp(4) },
  arrowPos: { position: "absolute", right: wp(5) },
  sliderKnob: { position: "absolute", left: 5, width: hp(6), height: hp(6), backgroundColor: colors.accent, borderRadius: wp(10), justifyContent: "center", alignItems: "center", elevation: 5, zIndex: 10 },
  sectionTitle: { fontSize: wp(5.5), fontWeight: "900", color: colors.primaryText, marginBottom: hp(0.8) },
  comcenDescription: { fontSize: wp(3.4), color: colors.textSecondary, lineHeight: wp(4.8), marginBottom: hp(1) },
  hotlineListContainer: { marginTop: hp(0.5) },
  hotlineRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: colors.surfaceMuted, padding: wp(3), borderRadius: wp(4), borderWidth: 1, borderColor: colors.border, marginTop: hp(1) },
  hotlineInfo: { flex: 1, marginRight: wp(2) },
  hotlineText: { fontSize: wp(3.5), color: colors.primaryText },
  boldLabel: { fontWeight: "900" },
  rowActions: { flexDirection: "row", alignItems: "center" },
  actionIcon: { backgroundColor: colors.canvas, padding: wp(2.5), borderRadius: wp(4), marginLeft: wp(2), borderWidth: 1, borderColor: colors.border },
  quickActionsRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: wp(5) },
  actionBox: { backgroundColor: colors.surface, width: wp(43), paddingVertical: hp(3), alignItems: "center", borderRadius: wp(5), elevation: 2 },
  actionBoxText: { marginTop: hp(1), fontWeight: "700", color: colors.primaryText },
});

export default makeStyles;
