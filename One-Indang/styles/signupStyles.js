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
  progressContainer: {
    flexDirection: 'row',
    height: hp(0.6),
    width: '100%',
  },
  progressSegment: {
    flex: 1,
    borderRadius: 5,
    marginRight: wp(2),
  },

  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: wp(10), 
    paddingBottom: hp(15), 
  },
  
  title: {
    fontSize: TYPE.heading, 
    fontWeight: '800',
    color: colors.primaryText,
    marginBottom: hp(3), 
    marginTop: hp(2),   
  },
  subtitle: {
    fontSize: TYPE.body,
    color: colors.text,
    lineHeight: 22,
    marginBottom: hp(4),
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
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countryCodeContainer: {
    width: wp(17),
    height: hp(5.8),
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: wp(3),
  },
  countryCodeText: {
    fontSize: TYPE.body,
    color: colors.text,
    fontWeight: '500',
  },
  phoneInput: {
    flex: 1,
    height: hp(5.8),
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: wp(4),
    fontSize: TYPE.body,
    color: colors.text,
  },
  input: {
    width: '100%',
    height: hp(5.8),
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: wp(4),
    fontSize: TYPE.body,
    color: colors.text,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: hp(5.8),
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: wp(4),
  },
  passwordInput: {
    flex: 1,
    fontSize: TYPE.body,
    color: colors.text,
    height: '100%',
  },
  eyeIcon: {
    padding: wp(1),
  },
  inputError: {
    borderColor: colors.accent,
    borderWidth: 1.5,
  },

  criteriaContainer: {
    marginTop: hp(1),
  },
  criteriaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: hp(0.3),
  },
  criteriaText: {
    marginLeft: wp(2),
    fontSize: TYPE.label,
    color: colors.textSecondary,
  },
  criteriaTextSuccess: {
    color: colors.success,
  },

  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: hp(3),
  },
  otpBox: {
    width: wp(11),
    height: wp(11), 
    borderRadius: 12,
    borderWidth: 1.5,
    textAlign: 'center',
    textAlignVertical: 'center', 
    padding: 0, 
    fontSize: TYPE.heading,
    fontWeight: '600',
    color: colors.text,
    backgroundColor: colors.surface,
  },
  
  timerContainer: {
    marginBottom: hp(5),
  },
  timerText: {
    fontSize: TYPE.body,
    color: colors.text,
  },
  resendLinkText: {
    fontSize: TYPE.body,
    color: colors.accentText,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },

  footerContainer: {
    position: 'absolute',
    bottom: hp(6),
    left: 0,
    right: 0,
    paddingHorizontal: wp(10),
    backgroundColor: 'transparent',
  },
  button: {
    width: '100%',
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
  buttonText: {
    color: colors.textInverse,
    fontSize: TYPE.body,
    fontWeight: '700',
  },
  signinContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp(2),
  },
  signinText: {
    color: colors.text,
    fontSize: TYPE.body,
  },
  signinLinkText: {
    color: colors.accentText,
    fontSize: TYPE.body,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
});

export { makeStyles as styles };
