import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Animated,
  ActivityIndicator,
  Alert,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { reset } from '../../navigation/RootNavigation';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

interface LoginScreenProps {
  navigation: any;
  route?: any;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation, route }) => {
  const { login, isLoading } = useAuth();
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isEmailPrefilled, setIsEmailPrefilled] = useState(false);

  // Animation values
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];
  const buttonScale = useState(new Animated.Value(1))[0];
  const insets = useSafeAreaInsets();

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

    // Prefill email and password if provided from navigation
    if (route?.params?.prefillEmail) {
      setFormData(prev => ({ ...prev, email: route.params.prefillEmail }));
      setIsEmailPrefilled(true);
    }
    if (route?.params?.prefillPassword) {
      setFormData(prev => ({ ...prev, password: route.params.prefillPassword }));
    }
  }, [route?.params?.prefillEmail, route?.params?.prefillPassword]);

  const validateForm = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};

    // Email validation (matches backend)
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation (matches backend)
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      // Shake animation for errors
      Animated.sequence([
        Animated.timing(buttonScale, { toValue: 1.05, duration: 100, useNativeDriver: true }),
        Animated.timing(buttonScale, { toValue: 1, duration: 100, useNativeDriver: true }),
      ]).start();
      return;
    }

    try {
      const success = await login(formData);
      if (success) {
        // Success animation
        Animated.timing(buttonScale, {
          toValue: 0.95,
          duration: 150,
          useNativeDriver: true,
        }).start(() => {
          // Navigate to main app after animation completes
          reset('Main');
        });
      }
    } catch (error: any) {
      console.error('Login error:', error);

      const errorMessage = error?.response?.data?.message || '';
      const statusCode = error?.response?.status;

      if (statusCode === 401) {
        if (errorMessage.includes('Email not verified')) {
          Alert.alert(
            'Email Not Verified',
            'Please verify your email address before signing in.',
            [
              {
                text: 'Resend Verification',
                onPress: () => {
                  // TODO: Implement resend verification
                  Alert.alert('Verification', 'Verification email sent to your email address.');
                },
              },
              { text: 'OK', style: 'cancel' },
            ]
          );
        } else {
          Alert.alert('Login Failed', 'Invalid email or password. Please try again.');
        }
      } else if (statusCode === 429) {
        Alert.alert('Too Many Attempts', 'Please wait a few minutes before trying again.');
      } else {
        Alert.alert('Login Failed', 'Please check your connection and try again.');
      }

      // Error animation
      Animated.sequence([
        Animated.timing(buttonScale, { toValue: 1.05, duration: 100, useNativeDriver: true }),
        Animated.timing(buttonScale, { toValue: 1, duration: 100, useNativeDriver: true }),
      ]).start();
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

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
      justifyContent: 'center',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 48,
    },
    backButton: {
      padding: 8,
    },
    title: {
      fontSize: 32,
      fontWeight: '800',
      textAlign: 'center',
    },
    placeholder: {
      width: 40,
    },
    form: {
      marginBottom: 32,
    },
    inputGroup: {
      marginBottom: 20,
    },
    label: {
      color: theme.colors.text,
      fontWeight: '600',
      marginBottom: 8,
      fontSize: 16,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 12,
      paddingHorizontal: 16,
      borderWidth: 1,
    },
    inputContainerError: {
      borderColor: '#EF4444',
    },
    input: {
      flex: 1,
      paddingVertical: 16,
      marginLeft: 12,
      fontSize: 16,
    },
    inputError: {
      color: '#EF4444',
    },
    eyeButton: {
      padding: 8,
    },
    errorText: {
      color: '#FCA5A5',
      fontSize: 14,
      marginTop: 4,
      fontWeight: '500',
    },
    successIndicator: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8,
      paddingVertical: 4,
      paddingHorizontal: 8,
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      borderRadius: 6,
      borderWidth: 1,
      borderColor: 'rgba(16, 185, 129, 0.3)',
    },
    successText: {
      color: '#10B981',
      fontSize: 12,
      fontWeight: '600',
      marginLeft: 4,
    },
    optionsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 32,
    },
    rememberMeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    checkbox: {
      width: 20,
      height: 20,
      borderRadius: 4,
      borderWidth: 2,
      marginRight: 8,
      justifyContent: 'center',
      alignItems: 'center',
    },
    checkboxChecked: {
      backgroundColor: '#2563EB',
      borderColor: '#2563EB',
    },
    rememberMeText: {
      fontSize: 14,
    },
    forgotPassword: {
      padding: 8,
    },
    forgotPasswordText: {
      fontSize: 14,
      fontWeight: '600',
    },
    button: {
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
    },
    buttonDisabled: {
      opacity: 0.7,
    },
    buttonText: {
      fontSize: 18,
      fontWeight: '700',
    },
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 24,
    },
    dividerLine: {
      flex: 1,
      height: 1,
    },
    dividerText: {
      fontSize: 14,
      marginHorizontal: 16,
    },
    socialButtons: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 16,
      marginBottom: 32,
    },
    socialButton: {
      width: 50,
      height: 50,
      borderRadius: 25,
      justifyContent: 'center',
      alignItems: 'center',
    },
    signupRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
    },
    signupText: {
      fontSize: 16,
    },
    signupLink: {
      fontSize: 16,
      fontWeight: '700',
    },
  });
  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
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
                onPress={() => navigation.goBack()}
              >
                <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
              </TouchableOpacity>
              <Text style={[styles.title, { color: theme.colors.text }]}>Welcome Back</Text>
              <View style={styles.placeholder} />
            </View>

            {/* Email Prefill Success Message */}
            {isEmailPrefilled && (
              <View style={styles.successIndicator}>
                <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                <Text style={styles.successText}>Email verified successfully</Text>
              </View>
            )}

            {/* Form */}
            <View style={styles.form}>
              {/* Email Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <View style={[
                  styles.inputContainer,
                  { backgroundColor: 'rgba(255, 255, 255, 0.1)', borderColor: 'rgba(255, 255, 255, 0.3)' },
                  errors.email && styles.inputContainerError
                ]}>
                  <Ionicons name="mail-outline" size={20} color={errors.email ? '#EF4444' : 'rgba(255, 255, 255, 0.7)'} />
                  <TextInput
                    style={[
                      styles.input,
                      {
                        color: errors.email ? '#EF4444' : 'rgba(255, 255, 255, 0.9)',
                        backgroundColor: 'transparent'
                      }
                    ]}
                    placeholder="Enter your email"
                    placeholderTextColor="rgba(255, 255, 255, 0.6)"
                    value={formData.email}
                    onChangeText={(value) => updateField('email', value)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect={false}
                  />
                </View>
                {errors.email && (
                  <Text style={styles.errorText}>{errors.email}</Text>
                )}
              </View>

              {/* Password Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={[
                  styles.inputContainer,
                  { backgroundColor: 'rgba(255, 255, 255, 0.1)', borderColor: 'rgba(255, 255, 255, 0.3)' },
                  errors.password && styles.inputContainerError
                ]}>
                  <Ionicons name="lock-closed" size={20} color={errors.password ? '#EF4444' : 'rgba(255, 255, 255, 0.7)'} />
                  <TextInput
                    style={[
                      styles.input,
                      {
                        color: errors.password ? '#EF4444' : 'rgba(255, 255, 255, 0.9)',
                        backgroundColor: 'transparent'
                      }
                    ]}
                    placeholder="Enter your password"
                    placeholderTextColor="rgba(255, 255, 255, 0.6)"
                    value={formData.password}
                    onChangeText={(value) => updateField('password', value)}
                    secureTextEntry={!showPassword}
                    autoComplete="password"
                    autoCorrect={false}
                  />
                  <TouchableOpacity onPress={togglePasswordVisibility} style={styles.eyeButton}>
                    <Ionicons
                      name={showPassword ? 'eye-off' : 'eye'}
                      size={20}
                      color="rgba(255, 255, 255, 0.7)"
                    />
                  </TouchableOpacity>
                </View>
                {errors.password && (
                  <Text style={styles.errorText}>{errors.password}</Text>
                )}
              </View>

              {/* Remember Me & Forgot Password */}
              <View style={styles.optionsRow}>
                <TouchableOpacity
                  style={styles.rememberMeContainer}
                  onPress={() => setRememberMe(!rememberMe)}
                >
                  <View style={[styles.checkbox, { borderColor: theme.colors.text }, rememberMe && styles.checkboxChecked]}>
                    {rememberMe && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
                  </View>
                  <Text style={[styles.rememberMeText, { color: theme.colors.text }]}>Remember me</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.forgotPassword}
                  onPress={() => navigation.navigate('ForgotPassword')}
                >
                  <Text style={[styles.forgotPasswordText, { color: theme.colors.text }]}>Forgot Password?</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Sign In Button */}
            <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: theme.colors.primary }, isLoading && styles.buttonDisabled]}
                onPress={handleSubmit}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={theme.colors.buttonPrimary} size="small" />
                ) : (
                  <Text style={[styles.buttonText, { color: theme.colors.buttonPrimary }]}>Sign In</Text>
                )}
              </TouchableOpacity>
            </Animated.View>

            {/* Social Login Options */}
            <View style={styles.divider}>
              <View style={[styles.dividerLine, { backgroundColor: 'rgba(255, 255, 255, 0.3)' }]} />
              <Text style={[styles.dividerText, { color: theme.colors.text }]}>Or continue with</Text>
              <View style={[styles.dividerLine, { backgroundColor: 'rgba(255, 255, 255, 0.3)' }]} />
            </View>

            <View style={styles.socialButtons}>
              <TouchableOpacity style={[styles.socialButton, { backgroundColor: theme.colors.card }]}>
                <Ionicons name="logo-google" size={20} color="#DB4437" />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.socialButton, { backgroundColor: theme.colors.card }]}>
                <Ionicons name="logo-facebook" size={20} color="#1877F2" />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.socialButton, { backgroundColor: theme.colors.card }]}>
                <Ionicons name="logo-apple" size={20} color="#000000" />
              </TouchableOpacity>
            </View>

            {/* Sign Up Link */}
            <View style={styles.signupRow}>
              <Text style={[styles.signupText, { color: theme.colors.text }]}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Auth', { screen: 'SignUp' })}>
                <Text style={[styles.signupLink, { color: theme.colors.primary }]}>Create Account</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
};

export default LoginScreen;
