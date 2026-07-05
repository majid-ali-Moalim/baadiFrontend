import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Animated,
  Platform,
  StatusBar,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';

type Props = NativeStackScreenProps<any>;

const slides = [
  {
    title: 'Find What\'s Lost',
    desc: 'Connect with your community to recover lost items quickly and easily with Baadi.',
    icon: 'search-circle-outline',
    gradient: ['#7C3AED', '#5B21B6'],
    bgColor: 'rgba(124, 58, 237, 0.1)',
  },
  {
    title: 'Report Found Items',
    desc: 'Help others by reporting items you\'ve found. Every report brings someone closer to their belongings.',
    icon: 'gift-outline',
    gradient: ['#059669', '#047857'],
    bgColor: 'rgba(5, 150, 105, 0.1)',
  },
  {
    title: 'Community Driven',
    desc: 'Join thousands of helpful people in your area working together to reunite lost items with their owners.',
    icon: 'people-outline',
    gradient: ['#2563EB', '#1E40AF'],
    bgColor: 'rgba(37, 99, 235, 0.1)',
  },
];

const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const [index, setIndex] = useState(0);
  const isLast = index === slides.length - 1;
  const insets = useSafeAreaInsets();

  // Animation values
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];
  const iconScale = useState(new Animated.Value(1))[0];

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

    // Pulsing animation for the icon
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(iconScale, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(iconScale, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, [index]);

  const next = () => {
    if (isLast) {
      navigation.replace('Permissions');
    } else {
      setIndex((i: number) => i + 1);
    }
  };

  const prev = () => {
    setIndex((i: number) => Math.max(0, i - 1));
  };

  const currentSlide = slides[index];

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="light-content" backgroundColor="#7C3AED" />
      <LinearGradient
        colors={currentSlide.gradient as [string, string]}
        style={styles.gradient}
      >
        {/* Background decorative elements */}
        <View style={[styles.decorCircle, { backgroundColor: currentSlide.bgColor }]} />
        <View style={[styles.decorCircleSmall, { backgroundColor: currentSlide.bgColor }]} />

        <View style={styles.content}>
          {/* Icon */}
          <Animated.View
            style={[
              styles.iconContainer,
              {
                transform: [{ scale: iconScale }],
              },
            ]}
          >
            <View style={styles.iconBg}>
              <Ionicons name={currentSlide.icon as any} size={80} color="#FFFFFF" />
            </View>
          </Animated.View>

          {/* Content */}
          <Animated.View
            style={[
              styles.textContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={styles.title}>{currentSlide.title}</Text>
            <Text style={styles.subtitle}>{currentSlide.desc}</Text>
          </Animated.View>

          {/* Progress indicators */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              {slides.map((_, i: number) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.progressDot,
                    i === index && styles.progressDotActive,
                    i < index && styles.progressDotCompleted,
                  ]}
                />
              ))}
            </View>
          </View>

          {/* Navigation buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              onPress={prev}
              disabled={index === 0}
              style={[
                styles.navButton,
                styles.backButton,
                index === 0 && styles.navButtonDisabled,
              ]}
            >
              <Ionicons name="chevron-back" size={20} color="#FFFFFF" />
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>

            <View style={styles.progressNumbers}>
              <Text style={styles.progressText}>
                {index + 1} of {slides.length}
              </Text>
            </View>

            <TouchableOpacity
              onPress={next}
              style={[styles.navButton, styles.nextButton]}
            >
              <Text style={styles.nextButtonText}>
                {isLast ? 'Get Started' : 'Next'}
              </Text>
              <Ionicons
                name={isLast ? 'checkmark' : 'chevron-forward'}
                size={20}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          </View>

          {/* Skip button */}
          {!isLast && (
            <TouchableOpacity
              style={styles.skipButton}
              onPress={() => navigation.replace('Login')}
            >
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          )}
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
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    justifyContent: 'space-between',
  },
  decorCircle: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    top: -50,
    right: -50,
    opacity: 0.3,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    bottom: -30,
    left: -30,
    opacity: 0.2,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconBg: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  progressBar: {
    flexDirection: 'row',
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  progressDotActive: {
    backgroundColor: '#FFFFFF',
    transform: [{ scaleX: 2 }],
  },
  progressDotCompleted: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 4,
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  nextButton: {
    backgroundColor: '#FFFFFF',
    gap: 4,
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  progressNumbers: {
    alignItems: 'center',
  },
  progressText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    fontWeight: '500',
  },
  nextButtonText: {
    color: '#7C3AED',
    fontSize: 16,
    fontWeight: '700',
  },
  skipButton: {
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  skipText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
});

export default OnboardingScreen;
