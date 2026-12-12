import { StyleSheet } from 'react-native';
import { hp, wp } from '../helpers/common';
import { TYPE } from '../constants/type';

const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: wp(4), paddingBottom: 10 },
  headerTitle: { fontSize: TYPE.display, fontWeight: 'bold', marginLeft: wp(2), color: colors.primaryText },
  backBtn: { padding: 4 },
  headerCartBtn: { padding: 8, backgroundColor: colors.primarySoft, borderRadius: 20 },
  fab: { position: 'absolute', bottom: hp(4), right: wp(5), backgroundColor: colors.accent, flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 30,  zIndex: 999,   },
  fabText: { color: colors.textInverse, fontWeight: 'bold', marginLeft: 8, fontSize: TYPE.body },
  searchContainer: { paddingHorizontal: wp(4), marginBottom: hp(1.5) },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceMuted, borderRadius: 25, paddingHorizontal: 15, minHeight: 45, borderWidth: 1, borderColor: colors.border },
  searchInput: { flex: 1, fontSize: TYPE.label, color: colors.text },
  filterRowContainer: { marginBottom: hp(1.5) },
  filterScroll: { paddingHorizontal: wp(4) },
  filterPill: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface, marginRight: 10, borderWidth: 1, borderColor: colors.border },
  activePill: { backgroundColor: colors.accent, borderColor: colors.accent }, // Using Red for active filter to match food theme
  filterText: { color: colors.textSecondary, fontWeight: '600', fontSize: TYPE.label },
  activeFilterText: { color: colors.textInverse },
  listContent: { paddingHorizontal: wp(4), paddingBottom: hp(10) }, 
  itemContainer: { flexDirection: 'row', marginBottom: hp(2.5), alignItems: 'center' },
  imageWrapper: { position: 'relative' },
  bizImage: { width: wp(32), height: wp(28), borderRadius: 16, backgroundColor: colors.surfaceSunken },
  checkBadge: { position: 'absolute', bottom: -5, right: -5, backgroundColor: colors.surface, borderRadius: 12, padding: 2 },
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
});

export default makeStyles;
