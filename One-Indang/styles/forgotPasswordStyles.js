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
    lineHeight: 20,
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

  inputGroup: {
    marginBottom: hp(0.5),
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

  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    padding: hp(1.5),
    borderRadius: 10,
    gap: wp(2),
  },
  infoText: {
    fontSize: TYPE.caption,
    color: colors.textSecondary,
    flex: 1,
  },

  // Success State Styles
  successContainer: {
    alignItems: 'center',
    paddingVertical: hp(4),
  },
  successIconContainer: {
    width: hp(15),
    height: hp(15),
    borderRadius: hp(7.5),
    backgroundColor: colors.accentSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp(3),
  },
  successTitle: {
    fontSize: TYPE.title,
    fontWeight: '700',
    color: colors.text,
    marginBottom: hp(1.5),
  },
  successText: {
    fontSize: TYPE.body,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: hp(2),
  },
  emailHighlight: {
    fontWeight: '700',
    color: colors.accentText,
  },
  successSubtext: {
    fontSize: TYPE.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 17,
    paddingHorizontal: wp(5),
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
  backToLoginButton: {
    marginTop: hp(2),
    alignItems: 'center',
  },
  backToLoginText: {
    fontSize: TYPE.label,
    color: colors.primaryText,
    fontWeight: '600',
  },
});

export default makeStyles;
