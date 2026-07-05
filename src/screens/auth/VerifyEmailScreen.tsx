import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../context/AuthContext';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { NavigatorScreenParams } from '@react-navigation/native';

type AuthStackParamList = {
  Welcome: undefined;
  SignUp: undefined;
  UserPolicy: undefined;
  CodeOfConduct: undefined;
  VerifyEmail: { email?: string };
  Login: { prefillEmail?: string; prefillPassword?: string };
  ForgotPassword: undefined;
  ResetPassword: { email?: string };
};

type RootStackParamList = {
  Auth: {
    screen?: string;
    params?: NavigatorScreenParams<any>;
  } | undefined;
  Main: undefined;
  Welcome: undefined;
  Onboarding1: undefined;
  Onboarding2: undefined;
  Onboarding3: undefined;
  Permissions: undefined;
  Personalization: undefined;
  VerifyEmail: { email?: string };
};

type CombinedParamList = AuthStackParamList & RootStackParamList;

type VerifyEmailScreenProps = NativeStackScreenProps<CombinedParamList, 'VerifyEmail'>;

const CODE_PREFIX = 'B-';
const CODE_LENGTH = 6;

export const VerifyEmailScreen: React.FC<VerifyEmailScreenProps> = ({ navigation, route }) => {
  const { verifyEmail } = useAuth();
  const hiddenCodeInputRef = useRef<TextInput>(null);
  const [codeDigits, setCodeDigits] = useState('');
  const [errors, setErrors] = useState<{ code?: string }>({});
  const [isVerifying, setIsVerifying] = useState(false);
  const [email, setEmail] = useState(route.params?.email || '');

  console.log('🧭 VerifyEmailScreen mounted');
  console.log('🧭 Route params:', route.params);
  console.log('🧭 Email from params:', route.params?.email);
  console.log('🧭 Full route object:', route);

  useEffect(() => {
    console.log('📬 VerifyEmail mounted with:', route.params?.email);
  }, []);

  // Add debugging for email state
  useEffect(() => {
    console.log('📧 Email state changed:', email);
  }, [email]);

  if (!email) {
    console.error('❌ VerifyEmailScreen: No email provided in route params!');
    console.error('❌ Route params:', route.params);
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Email Verification Error</Text>
        <Text style={styles.errorText}>No email address provided. Please try registering again.</Text>
        <TouchableOpacity
          style={styles.errorButton}
          onPress={() => navigation.navigate('Welcome')}
        >
          <Text style={styles.errorButtonText}>Go to Welcome</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Animation values
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];
  const buttonScale = useState(new Animated.Value(1))[0];

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const validateForm = (): boolean => {
    const newErrors: { code?: string } = {};

    if (!codeDigits.trim()) {
      newErrors.code = 'Enter the 6-digit code from your email';
    } else if (codeDigits.length !== CODE_LENGTH) {
      newErrors.code = `Please enter all ${CODE_LENGTH} digits`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleVerify = async () => {
    if (!validateForm()) {
      // Shake animation for errors
      Animated.sequence([
        Animated.timing(buttonScale, { toValue: 1.05, duration: 100, useNativeDriver: true }),
        Animated.timing(buttonScale, { toValue: 1, duration: 100, useNativeDriver: true }),
      ]).start();
      return;
    }

    setIsVerifying(true);

    const preparedCode = `${CODE_PREFIX}${codeDigits}`;

    try {
      const success = await verifyEmail({ verificationCode: preparedCode });

      if (success) {
        // Success animation
        Animated.timing(buttonScale, {
          toValue: 0.95,
          duration: 150,
          useNativeDriver: true,
        }).start(async () => {
          // Retrieve temporary credentials for login
          let tempCredentials = null;
          try {
            const tempCredsString = await AsyncStorage.getItem('tempSignupCredentials');
            if (tempCredsString) {
              tempCredentials = JSON.parse(tempCredsString);
              console.log('✅ Retrieved temp credentials:', tempCredentials);
            }
          } catch (storageError) {
            console.error('❌ Failed to retrieve temp credentials:', storageError);
          }

          // Navigate to SignIn with prefilled credentials
          console.log('About to navigate to Login...');
          console.log('Email being passed:', email);

          // Use a slight delay to ensure navigation is ready
          setTimeout(() => {
            navigation.reset({
              index: 0,
              routes: [{
                name: 'Auth',
                params: {
                  screen: 'Login',
                  params: {
                    prefillEmail: email,
                    prefillPassword: tempCredentials?.password || ''
                  }
                }
              }],
            });
            console.log('✅ Navigation reset completed');
          }, 100);

          // Clear temporary credentials after successful verification
          try {
            await AsyncStorage.removeItem('tempSignupCredentials');
            console.log('✅ Cleared temp credentials');
          } catch (clearError) {
            console.error('❌ Failed to clear temp credentials:', clearError);
          }
        });
      }
    } catch (error: any) {
      console.error('Verification error:', error);

      if (error.response?.status === 400) {
        setErrors({ code: 'Invalid verification code. Please check your email and try again.' });
      } else {
        setErrors({ code: 'Verification failed. Please try again.' });
      }

      // Error animation
      Animated.sequence([
        Animated.timing(buttonScale, { toValue: 1.05, duration: 100, useNativeDriver: true }),
        Animated.timing(buttonScale, { toValue: 1, duration: 100, useNativeDriver: true }),
      ]).start();
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    try {
      // TODO: Implement resend verification code via API
      console.log('Resending verification code to:', email);
      // For now, just show a success message
      alert('Verification code sent to your email');
    } catch (error) {
      console.error('Resend error:', error);
      alert('Failed to resend code. Please try again.');
    }
  };

  const handleDigitChange = (value: string) => {
    const sanitized = value.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setCodeDigits(sanitized);
    if (errors.code) setErrors({});
  };

  const stepLabels = ['Account', 'Verify Email', 'Ready'];
  const activeStep = codeDigits.length === CODE_LENGTH ? 2 : codeDigits.length > 0 ? 1 : 0;
  const codeProgressWidth = `${Math.max(28, (codeDigits.length / CODE_LENGTH) * 100)}%`;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2563EB" />
      <LinearGradient
        colors={['#2563EB', '#1D4ED8', '#1E40AF']}
        style={styles.gradient}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => {
                  if (navigation.canGoBack()) {
                    navigation.goBack();
                  } else {
                    navigation.navigate('Welcome');
                  }
                }}
              >
                <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
                <Text style={styles.backLabel}>Back</Text>
              </TouchableOpacity>
              <View style={styles.headerCopy}>
                <Text style={styles.title}>Verify your email</Text>
                <Text style={styles.subtitle}>Secure your new Baadi account</Text>
              </View>
              <View style={styles.placeholder} />
            </View>

            {/* Progress Indicator */}
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: codeProgressWidth }]} />
              </View>
              <View style={styles.stepRow}>
                {stepLabels.map((label, index) => {
                  const isActive = index <= activeStep;
                  return (
                    <View key={label} style={styles.stepItem}>
                      <View style={[styles.stepDot, isActive && styles.stepDotActive]}>
                        <Text style={[styles.stepIndex, isActive && styles.stepIndexActive]}>
                          {index + 1}
                        </Text>
                      </View>
                      <Text style={[styles.stepLabel, isActive && styles.stepLabelActive]}>{label}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Email Display Card */}
            <View style={styles.emailCard}>
              <View style={styles.emailHeader}>
                <Ionicons name="mail-outline" size={20} color="#2563EB" />
                <Text style={styles.emailHeaderText}>Email Verification</Text>
              </View>
              <Text style={styles.emailText}>{email}</Text>
              <View style={styles.emailBadge}>
                <Text style={styles.emailBadgeText}>Unverified</Text>
              </View>
            </View>

            {/* Instructions Card */}
            <View style={styles.instructionsCard}>
              <View style={styles.instructionIcon}>
                <Ionicons name="mail" size={32} color="#2563EB" />
              </View>
              <Text style={styles.instructionsTitle}>Check Your Email</Text>
              <Text style={styles.instructionsText}>
                We've sent a verification code to your email address. Enter the code below to complete your registration.
              </Text>
            </View>

            {/* Verification Code Input */}
            <View style={styles.inputContainer}>
              <View style={styles.inputHeader}>
                <Text style={styles.inputLabel}>6-digit confirmation code</Text>
                <Text style={styles.inputSubLabel}>Prefix locked to {CODE_PREFIX}</Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.9}
                style={[styles.codeEntryWrapper, errors.code && styles.codeEntryError]}
                onPress={() => hiddenCodeInputRef.current?.focus()}
              >
                <View style={styles.prefixBadge}>
                  <Text style={styles.prefixText}>{CODE_PREFIX}</Text>
                </View>
                <View style={styles.codeDigitsRow}>
                  {Array.from({ length: CODE_LENGTH }).map((_, index) => {
                    const digit = codeDigits[index];
                    return (
                      <View key={index} style={[styles.digitBox, digit && styles.digitBoxFilled]}>
                        <Text style={[styles.digitText, digit && styles.digitTextFilled]}>
                          {digit ?? '•'}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </TouchableOpacity>

              <TextInput
                ref={hiddenCodeInputRef}
                value={codeDigits}
                onChangeText={handleDigitChange}
                keyboardType="number-pad"
                returnKeyType="done"
                textContentType="oneTimeCode"
                maxLength={CODE_LENGTH}
                style={styles.hiddenInput}
                importantForAutofill="yes"
                accessibilityLabel="Enter the six digit verification code"
              />

              <Text style={styles.helperText}>Just type the digits from your inbox—we prepend {CODE_PREFIX} automatically.</Text>
              {errors.code && <Text style={styles.errorText}>{errors.code}</Text>}
            </View>

            {/* Verify Button */}
            <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
              <TouchableOpacity
                style={[styles.verifyButton, isVerifying && styles.verifyButtonDisabled]}
                onPress={handleVerify}
                disabled={isVerifying}
              >
                {isVerifying ? (
                  <View style={styles.buttonContent}>
                    <ActivityIndicator color="#2563EB" size="small" />
                    <Text style={styles.verifyButtonTextLoading}>Verifying...</Text>
                  </View>
                ) : (
                  <Text style={styles.verifyButtonText}>Verify Email</Text>
                )}
              </TouchableOpacity>
            </Animated.View>

            {/* Resend Code */}
            <TouchableOpacity style={styles.resendContainer} onPress={handleResendCode}>
              <Text style={styles.resendText}>Didn't receive the code? </Text>
              <Text style={styles.resendLink}>Resend Code</Text>
            </TouchableOpacity>

            {/* Code Format Example */}
            <View style={styles.formatExample}>
              <View style={styles.formatRow}>
                <View style={styles.formatIcon}>
                  <Ionicons name="shield-checkmark" size={20} color="#0F172A" />
                </View>
                <View style={styles.formatCopy}>
                  <Text style={styles.formatTitle}>Security tip</Text>
                  <Text style={styles.formatDescription}>
                    Codes expire after 10 minutes. Keep this screen open while you check your inbox.
                  </Text>
                </View>
              </View>
              <View style={[styles.formatRow, styles.formatRowSpacing]}>
                <View style={styles.formatIcon}>
                  <Ionicons name="chatbox-ellipses-outline" size={20} color="#0F172A" />
                </View>
                <View style={styles.formatCopy}>
                  <Text style={styles.formatTitle}>Need another code?</Text>
                  <Text style={styles.formatDescription}>
                    Tap Resend Code and we’ll send a fresh message instantly.
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  headerCopy: {
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 4,
  },
  placeholder: {
    width: 40,
  },
  emailContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  emailLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  emailText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  progressContainer: {
    marginBottom: 28,
  },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 2,
  },
  stepRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
    flex: 1,
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  stepDotActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  stepIndex: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
  },
  stepIndexActive: {
    color: '#2563EB',
  },
  stepLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  stepLabelActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  emailCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  emailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  emailHeaderText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2563EB',
    marginLeft: 8,
  },
  emailBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  emailBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  instructionsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  instructionsContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  instructionIcon: {
    alignItems: 'center',
    marginBottom: 16,
  },
  instructionsTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  instructionsText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  inputContainer: {
    marginBottom: 32,
  },
  inputHeader: {
    alignItems: 'center',
    marginBottom: 14,
  },
  inputLabel: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  inputSubLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginTop: 4,
  },
  codeEntryWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  codeEntryError: {
    borderColor: '#EF4444',
  },
  prefixBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    marginRight: 12,
  },
  prefixText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
  codeDigitsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flex: 1,
  },
  digitBox: {
    width: 42,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  digitBoxFilled: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  digitText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  digitTextFilled: {
    color: '#2563EB',
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    height: 0,
    width: 0,
  },
  helperText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 16,
  },
  verifyButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  verifyButtonDisabled: {
    opacity: 0.7,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verifyButtonText: {
    color: '#2563EB',
    fontSize: 18,
    fontWeight: '700',
  },
  verifyButtonTextLoading: {
    color: '#2563EB',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
  },
  resendLink: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  formatExample: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.08)',
  },
  formatRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  formatRowSpacing: {
    marginTop: 16,
  },
  formatIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  formatCopy: {
    flex: 1,
  },
  formatTitle: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  formatDescription: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#1E40AF',
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  errorButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  errorButtonText: {
    color: '#2563EB',
    fontSize: 16,
    fontWeight: '600',
  }
});

export default VerifyEmailScreen;
