import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  KeyboardAvoidingView, 
  Platform, 
  Keyboard,
  TouchableWithoutFeedback
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router'; 
import { hp } from '../../helpers/common'; 
import { styles as stylesMaker } from '../../styles/signupStyles';
import { showToast } from '../../components/Toast';
import { auth } from '../../services/supabase';
import { TYPE } from '../../constants/type';
import { useColors, useStyles } from '../../hooks/use-colors';
import Touchable from '../../components/Touchable';
import ColumnScrollView from '../../components/ColumnScrollView';
import { reportError } from '../../services/monitoring';

const AccountSetupScreen = () => {
  const colors = useColors();
  const styles = useStyles(stylesMaker);
  const insets = useSafeAreaInsets();
  const router = useRouter(); 
  
  // CAPTURE PARAMS (to pass to login if needed)
  const params = useLocalSearchParams();

  const [currentStep, setCurrentStep] = useState(1); 

  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // OTP STATE
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [timerCount, setTimer] = useState(60); 
  const inputRefs = useRef([]); 

  // ERROR STATE
  const [errors, setErrors] = useState({
    phone: false,
    email: false,
    fullName: false,
    password: false,
  });

  const passwordCriteria = {
    length: password.length >= 8,
    format: /^(?=.*[a-zA-Z])(?=.*[0-9])/.test(password),
  };

  useEffect(() => {
    let interval;
    if (currentStep === 2 && timerCount > 0) {
      interval = setInterval(() => {
        setTimer((lastTimerCount) => lastTimerCount - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [currentStep, timerCount]);

  const handlePhoneChange = (text) => {
    const numericValue = text.replace(/[^0-9]/g, '');
    setPhone(numericValue);
    if(errors.phone) setErrors({...errors, phone: false});
  };

  const handleEmailChange = (text) => {
    setEmail(text);
    if(errors.email) setErrors({...errors, email: false});
  };

  const handleNameChange = (text) => {
    const alphabetValue = text.replace(/[^a-zA-Z\s]/g, '');
    setFullName(alphabetValue);
    if(errors.fullName) setErrors({...errors, fullName: false});
  };

  const validateAndSubmit = async () => {
    let valid = true;
    let newErrors = { phone: false, email: false, fullName: false, password: false };
    let firstErrorMessage = ''; 

    if (!phone || phone.length < 10) { 
        newErrors.phone = true; 
        valid = false; 
        if (!firstErrorMessage) firstErrorMessage = "Please enter a valid 10-digit phone number.";
    }
    
    if (!fullName.trim()) { 
        newErrors.fullName = true; 
        valid = false; 
        if (!firstErrorMessage) firstErrorMessage = "Please enter your full name.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) { 
        newErrors.email = true; 
        valid = false; 
        if (!firstErrorMessage) firstErrorMessage = "Please enter a valid email address.";
    }
    
    const isPassLengthValid = password.length >= 8;
    const isPassFormatValid = /^(?=.*[a-zA-Z])(?=.*[0-9])/.test(password);

    if (!isPassLengthValid || !isPassFormatValid) { 
      newErrors.password = true; 
      valid = false; 
      if (!firstErrorMessage) firstErrorMessage = "Password must be at least 8 characters with letters & numbers.";
    }

    setErrors(newErrors);

    if (!valid) {
      showToast(firstErrorMessage || "Please fix the highlighted errors.");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await auth.signUp(email, password, {
        full_name: fullName,
        phone: `+63${phone}`
      });

      if (error) {
        if (error.message.toLowerCase().includes('already registered') || error.message.toLowerCase().includes('unique constraint')) {
            showToast('This email or phone number is already registered. Please login.');
        } else {
            showToast(error.message || 'Failed to create account');
        }
        return;
      }

      if (data.user) {
        if (!data.user.email_confirmed_at) {
          showToast('Please check your email for the verification code');
          setCurrentStep(2);
        } else {
          showToast('Account created successfully!');
          // Pass Params to Login
          router.replace({ pathname: '/login', params: params }); 
        }
      } else {
        showToast('Account creation failed - no user data');
      }
    } catch (error) {
      reportError(error, 'signup');
      showToast('An unexpected error occurred. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setIsLoading(true);
    const token = otpCode.join(''); 

    try {
      const { data, error } = await auth.verifyOtp({
        email: email,
        token: token,
        type: 'signup'
      });

      if (error) {
        showToast(error.message || "Invalid verification code");
        setIsLoading(false);
        return;
      }

      if (data.session) {
        showToast("Account Verified! Please log in.");
        await auth.signOut(); 
        // Pass Params to Login
        router.replace({ pathname: '/login', params: params }); 
      }
    } catch (error) {
      showToast("An error occurred during verification");
      setIsLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  };

  const handleInputFocus = (index) => {
    const firstEmptyIndex = otpCode.findIndex((digit) => digit === '');
    if (firstEmptyIndex !== -1 && index > firstEmptyIndex) {
        inputRefs.current[firstEmptyIndex]?.focus();
    }
  };

  const handleOtpChange = (text, index) => {
    if (/[^0-9]/.test(text)) return;

    setOtpCode((prev) => {
      const newCode = [...prev];
      newCode[index] = text;
      return newCode;
    });

    if (text && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleOtpKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace') {
        if (!otpCode[index] && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    }
  };

  const handleResendCode = async () => {
    try {
      const { error } = await auth.resend({
        type: 'signup',
        email: email,
      });

      if (error) throw error;

      setTimer(60);
      showToast("Verification code resent successfully.");
    } catch (error) {
      showToast(error.message || "Failed to resend code");
    }
  };

  const handleBack = () => {
    if (currentStep === 2) {
      setCurrentStep(1); 
    } else {
      router.back(); 
    }
  };

  const isFullCode = otpCode.every((digit) => digit !== '');

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style={colors.isDark ? 'light' : 'dark'} />
      
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.mainWrapper}>
            
          <View style={styles.header}>
            <Touchable accessibilityRole="button" accessibilityLabel="Go back" style={styles.backButton} onPress={handleBack}>
              <Ionicons name="chevron-back" size={hp(3.5)} color={colors.text} />
            </Touchable>
            
            <View style={styles.progressContainer}>
                <View style={[styles.progressSegment, { backgroundColor: colors.accent }]} />
                <View style={[styles.progressSegment, { backgroundColor: currentStep === 2 ? colors.accent : colors.surfaceSunken }]} />
            </View>
          </View>

          <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"} 
            style={{ flex: 1 }} 
            keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
          >
            <ColumnScrollView 
              contentContainerStyle={[styles.scrollContent, { flexGrow: 1, paddingBottom: 150 }]} 
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
                {/* STEP ONE*/}
                {currentStep === 1 && (
                    <>
                        <Text style={styles.title}>Complete your account setup</Text>
                        <View style={styles.formContainer}>
                            <View>
                                <Text style={styles.label}>Enter your phone number</Text>
                                <View style={styles.phoneRow}>
                                <View style={styles.countryCodeContainer}>
                                    <Text style={styles.countryCodeText}>+63</Text>
                                </View>
                                <TextInput accessibilityLabel="Enter mobile number"
                                    style={[styles.phoneInput, errors.phone && styles.inputError]}
                                    value={phone}
                                    placeholder="Enter mobile number" 
                                    placeholderTextColor={colors.textTertiary}
                                    onChangeText={handlePhoneChange}
                                    keyboardType="number-pad"
                                    maxLength={10} 
                                />
                                </View>
                            </View>

                            <View>
                                <Text style={styles.label}>Full Name</Text>
                                <TextInput accessibilityLabel="Enter your full name"
                                    style={[styles.input, errors.fullName && styles.inputError]}
                                    placeholder="Enter your full name"
                                    placeholderTextColor={colors.textTertiary}
                                    value={fullName}
                                    onChangeText={handleNameChange}
                                />
                            </View>

                            <View>
                                <Text style={styles.label}>Enter your email</Text>
                                <TextInput accessibilityLabel="Enter your email"
                                    style={[styles.input, errors.email && styles.inputError]}
                                    value={email}
                                    placeholder="Enter your email"
                                    placeholderTextColor={colors.textTertiary}
                                    onChangeText={handleEmailChange}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>

                            <View>
                                <Text style={styles.label}>Password</Text>
                                <View style={[styles.passwordContainer, errors.password && styles.inputError]}>
                                <TextInput accessibilityLabel="Password"
                                    style={styles.passwordInput}
                                    placeholder="Password"
                                    placeholderTextColor={colors.textTertiary}
                                    secureTextEntry={!showPassword}
                                    value={password}
                                    onChangeText={(t) => {
                                        setPassword(t);
                                        if(errors.password) setErrors({...errors, password: false});
                                    }}
                                />
                                <Touchable accessibilityRole="button" accessibilityLabel={showPassword ? "Hide password" : "Show password"} onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                                    <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={hp(2.5)} color={colors.text} />
                                </Touchable>
                                </View>

                                <View style={styles.criteriaContainer}>
                                <View style={styles.criteriaRow}>
                                    <Feather name={passwordCriteria.length ? "check" : "x"} size={hp(1.8)} color={passwordCriteria.length ? colors.success : colors.accentText} />
                                    <Text style={[styles.criteriaText, passwordCriteria.length && styles.criteriaTextSuccess]}>At least 8 characters</Text>
                                </View>
                                <View style={styles.criteriaRow}>
                                    <Feather name={passwordCriteria.format ? "check" : "x"} size={hp(1.8)} color={passwordCriteria.format ? colors.success : colors.accentText} />
                                    <Text style={[styles.criteriaText, passwordCriteria.format && styles.criteriaTextSuccess]}>Must include letters and numbers</Text>
                                </View>
                                </View>
                            </View>
                        </View>
                    </>
                )}

                {/* STEP TWO */}
                {currentStep === 2 && (
                    <>
                        <Text style={styles.title}>Input the 6-digit code</Text>
                        <Text style={styles.subtitle}>
                          We sent a 6 digit-code to {email}.
                        </Text>

                        <View style={styles.otpContainer}>
                          {otpCode.map((digit, index) => (
                            <TextInput
                              key={index}
                              accessibilityLabel={`Digit ${index + 1} of 6`}
                              textContentType="oneTimeCode"
                              ref={(ref) => (inputRefs.current[index] = ref)}
                              style={[
                                styles.otpBox,
                                { borderColor: digit ? colors.accent : colors.border }
                              ]}
                              keyboardType="number-pad"
                              maxLength={1}
                              selectTextOnFocus={true} 
                              onFocus={() => handleInputFocus(index)}
                              value={digit}
                              onChangeText={(text) => handleOtpChange(text, index)}
                              onKeyPress={(e) => handleOtpKeyPress(e, index)}
                              caretHidden={true}
                            />
                          ))}
                        </View>

                        <View style={styles.timerContainer}>
                            {timerCount > 0 ? (
                                <Text style={styles.timerText}>
                                    Resend code in {formatTime(timerCount)} seconds
                                </Text>
                            ) : (
                                <Touchable accessibilityRole="button" onPress={handleResendCode}>
                                    <Text style={styles.resendLinkText}>Resend Code</Text>
                                </Touchable>
                            )}
                        </View>
                    </>
                )}

                {currentStep === 1 && (
                    <Text style={{ color: colors.textSecondary, fontSize: TYPE.label, textAlign: 'center', marginTop: 16 }}>
                        By creating an account you agree to the{' '}
                        <Text accessibilityRole="link" style={{ color: colors.primaryText, fontWeight: '700' }} onPress={() => router.push('/terms')}>Terms of use</Text>
                        {' '}and{' '}
                        <Text accessibilityRole="link" style={{ color: colors.primaryText, fontWeight: '700' }} onPress={() => router.push('/privacy')}>Privacy policy</Text>.
                    </Text>
                )}

                {/* FOOTER */}
                <View style={[styles.footerContainer, { marginTop: 40 }]}>
                    {currentStep === 1 ? (
                        <Touchable accessibilityRole="button" 
                            activeOpacity={0.8}
                            onPress={validateAndSubmit}
                            disabled={isLoading}
                            style={[styles.button, { backgroundColor: isLoading ? colors.disabledFill : colors.accent }]}
                        >
                            <Text style={styles.buttonText}>
                                {isLoading ? 'Creating Account...' : 'Create Account'}
                            </Text>
                        </Touchable>
                    ) : (
                        <Touchable accessibilityRole="button" 
                            activeOpacity={0.8}
                            disabled={!isFullCode || isLoading}
                            onPress={handleVerifyOtp} 
                            style={[
                                styles.button, 
                                { backgroundColor: isFullCode ? colors.accent : colors.disabledFill }
                            ]}
                        >
                            <Text style={styles.buttonText}>
                                {isLoading ? 'Verifying...' : 'Continue'} 
                            </Text>
                        </Touchable>
                    )}

                    {currentStep === 1 && (
                        <View style={styles.signinContainer}>
                            <Text style={styles.signinText}>Already have an account? </Text>
                            {/* FIX: Push to login with PARAMS */}
                            <Touchable accessibilityRole="button" onPress={() => router.push({ pathname: '/login', params: params })}>
                                <Text style={styles.signinLinkText}>Signin</Text>
                            </Touchable>
                        </View>
                    )}
                </View>

            </ColumnScrollView>
          </KeyboardAvoidingView>

        </View>
      </TouchableWithoutFeedback>
    </View>
  );
};

export default AccountSetupScreen;