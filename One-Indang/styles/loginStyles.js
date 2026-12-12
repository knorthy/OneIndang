import { StyleSheet } from 'react-native';
import { hp, wp } from '../helpers/common';
import { TYPE } from '../constants/type';

const makeStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  mainWrapper: {
    flex: 1,
    position: 'relative',
  },

  header: {
    marginTop: hp(3), 
    marginBottom: hp(1),
    paddingHorizontal: wp(10),
  },
  backButton: {
    marginBottom: hp(2),
    alignSelf: 'flex-start',
  },
  titleContainer: {
    paddingHorizontal: wp(10),
    marginBottom: hp(3),
    marginTop: hp(2),
  },
  title: {
    fontSize: TYPE.hero, 
    fontWeight: '800',
    color: colors.primaryText,
    marginBottom: hp(1),
  },
  subtitle: {
    fontSize: TYPE.label,
    color: colors.text,
  },

  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: wp(10), 
    paddingBottom: hp(15), 
  },
  
  formContainer: {
    gap: hp(3),
  },

  label: {
    fontSize: TYPE.body,
    fontWeight: '600',
    color: colors.text,
    marginBottom: hp(0.8),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: hp(5.8),
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: wp(4),
    backgroundColor: colors.surfaceMuted,
  },
  input: {
    flex: 1,
    fontSize: TYPE.body,
    color: colors.text,
    height: '100%',
  },
  eyeIcon: {
    padding: wp(1),
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: hp(1),
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: hp(2.5),
    height: hp(2.5),
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 6,
    marginRight: wp(2.5),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  checkboxChecked: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  rememberText: {
    fontSize: TYPE.label,
    color: colors.text,
  },
  forgotText: {
    fontSize: TYPE.label,
    color: colors.accentText,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  footerContainer: {
    position: 'absolute',
    bottom: hp(9),
    left: 0,
    right: 0,
    paddingHorizontal: wp(10),
    backgroundColor: 'transparent',
  },
  continueButton: {
    backgroundColor: colors.accent,
    height: hp(6),
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  continueButtonText: {
    color: colors.textInverse,
    fontSize: TYPE.body,
    fontWeight: '700',
  },
});

export default makeStyles;
