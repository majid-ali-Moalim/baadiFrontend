import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../context/ThemeContext';
import { RootStackParamList } from '../../navigation/AppNavigator';

const { width, height } = Dimensions.get('window');
type WelcomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Welcome'>;

export const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<WelcomeScreenNavigationProp>();

  // Defensive useTheme usage with fallback
  let theme;
  try {
    const themeContext = useTheme();
    theme = themeContext.theme;
  } catch (error) {
    console.error('useTheme error:', error);
    // Fallback theme
    theme = {
      colors: {
        primary: '#7C3AED',
        background: '#FFFFFF',
        card: '#FFFFFF',
        text: '#111827',
        textSecondary: '#374151',
        border: '#E5E7EB',
        primaryDark: '#5B21B6',
        isDark: false,
      }
    };
  }

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(60)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const logoScaleAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Staggered animations for a smooth entrance
    Animated.sequence([
      // Initial logo and text animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 80,
          useNativeDriver: true,
        }),
      ]),

      // Button entrance
      Animated.timing(buttonAnim, {
        toValue: 1,
        duration: 600,
        delay: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // Logo pulse effect (separate animation loop)
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(logoScaleAnim, {
          toValue: 1.1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(logoScaleAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    // Cleanup function to stop animation when component unmounts
    return () => {
      pulseAnimation.stop();
    };
  }, []);

  const handleGetStarted = () => {
    console.log('Get Started button pressed');
    try {
      // Try direct navigation first
      navigation.navigate('Auth', { screen: 'SignUp' });
      console.log('Direct navigation to SignUp successful');
    } catch (error) {
      console.error('Direct navigation failed:', error);
      // Fallback to reset navigation
      try {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Auth' }]
        });
        console.log('Reset navigation to Auth successful');
      } catch (resetError) {
        console.error('Reset navigation failed:', resetError);
      }
    }
  };

  const handleSignIn = () => {
    console.log('Sign In button pressed');
    try {
      // Try direct navigation first
      navigation.navigate('Auth', {
        screen: 'Login',
        params: { prefillEmail: undefined, prefillPassword: undefined }
      });
      console.log('Direct navigation to Login successful');
    } catch (error) {
      console.error('Direct navigation failed:', error);
      // Fallback to reset navigation
      try {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Auth' }]
        });
        console.log('Reset navigation to Auth successful');
      } catch (resetError) {
        console.error('Reset navigation failed:', resetError);
      }
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={theme.colors.primary}
      />

      {/* Background gradient */}
      <LinearGradient
        colors={[
          theme.colors.primary,
          theme.isDark ? '#1e293b' : '#e0f2fe',
          theme.colors.background
        ]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Main content */}
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Logo and branding section */}
          <Animated.View
            style={[
              styles.logoSection,
              {
                transform: [
                  { scale: scaleAnim },
                  { scale: logoScaleAnim }
                ],
              },
            ]}
          >
            <View style={[styles.logoContainer, { borderColor: theme.colors.card }]}>
              <Ionicons
                name="search-circle"
                size={60}
                color={theme.colors.primary}
              />
            </View>

            <Text style={[styles.appName, { color: theme.colors.text }]}>
              Baadi
            </Text>

            <Text style={[styles.tagline, { color: theme.colors.textSecondary }]}>
              Find What's Lost, Return What's Found
            </Text>

            <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
              Connect with your community to recover lost items and help others find their belongings.
            </Text>
          </Animated.View>

          {/* Feature highlights */}
          <Animated.View
            style={[
              styles.featuresSection,
              {
                opacity: buttonAnim,
                transform: [{ translateY: buttonAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [30, 0],
                })}],
              },
            ]}
          >
            <View style={styles.featureList}>
              {[
                {
                  icon: 'map-outline',
                  text: 'Interactive Maps',
                  description: 'Pinpoint exact locations'
                },
                {
                  icon: 'notifications-outline',
                  text: 'Real-time Alerts',
                  description: 'Get notified instantly'
                },
                {
                  icon: 'people-outline',
                  text: 'Community Driven',
                  description: 'Help each other out'
                },
              ].map((feature, index) => (
                <Animated.View
                  key={index}
                  style={[
                    styles.featureItem,
                    {
                      transform: [{
                        translateX: buttonAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [width * 0.3, 0],
                        })
                      }],
                    },
                  ]}
                >
                  <View style={[styles.featureIcon, { backgroundColor: theme.colors.primary + '20' }]}>
                    <Ionicons name={feature.icon as any} size={24} color={theme.colors.primary} />
                  </View>
                  <View style={styles.featureText}>
                    <Text style={[styles.featureTitle, { color: theme.colors.text }]}>
                      {feature.text}
                    </Text>
                    <Text style={[styles.featureDescription, { color: theme.colors.textSecondary }]}>
                      {feature.description}
                    </Text>
                  </View>
                </Animated.View>
              ))}
            </View>
          </Animated.View>

          {/* Action buttons */}
          <Animated.View
            style={[
              styles.buttonSection,
              {
                opacity: buttonAnim,
                transform: [{ translateY: buttonAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [40, 0],
                })}],
              },
            ]}
          >
            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: theme.colors.primary }]}
              onPress={handleGetStarted}
              activeOpacity={0.8}
            >
              <Text style={[styles.primaryButtonText, { color: theme.colors.card }]}>
                Get Started
              </Text>
              <Ionicons name="arrow-forward" size={20} color={theme.colors.card} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.secondaryButton, { borderColor: theme.colors.primary }]}
              onPress={handleSignIn}
              activeOpacity={0.6}
            >
              <Text style={[styles.secondaryButtonText, { color: theme.colors.primary }]}>
                Sign In
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>
          <Text style={[styles.footerText, { color: theme.colors.textSecondary }]}>
            © {new Date().getFullYear()} Baadi. Connecting communities.
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  logoSection: {
    alignItems: 'center',
    marginTop: 40,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 3,
  },
  appName: {
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  featuresSection: {
    flex: 1,
    justifyContent: 'center',
    marginVertical: 40,
  },
  featureList: {
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 10,
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    opacity: 0.8,
  },
  buttonSection: {
    marginBottom: 40,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 16,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '700',
    marginRight: 8,
  },
  secondaryButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 40 : 20,
    left: 24,
    right: 24,
    borderTopWidth: 1,
    paddingTop: 16,
  },
  footerText: {
    textAlign: 'center',
    fontSize: 12,
  },
});

export default WelcomeScreen;
