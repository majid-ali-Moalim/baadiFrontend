import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  StatusBar,
  Dimensions,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = NativeStackScreenProps<any>;

const { width, height } = Dimensions.get('window');

interface InterestItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  selected: boolean;
}

export const PersonalizationScreen: React.FC<Props> = ({ navigation }) => {
  const [interests, setInterests] = useState<InterestItem[]>([
    {
      id: 'electronics',
      title: 'Electronics',
      description: 'Phones, laptops, tablets, gadgets',
      icon: 'phone-portrait-outline',
      color: '#7C3AED',
      selected: false,
    },
    {
      id: 'documents',
      title: 'Documents',
      description: 'IDs, passports, certificates, cards',
      icon: 'document-text-outline',
      color: '#059669',
      selected: false,
    },
    {
      id: 'accessories',
      title: 'Accessories',
      description: 'Jewelry, watches, bags, wallets',
      icon: 'bag-handle-outline',
      color: '#DC2626',
      selected: false,
    },
    {
      id: 'clothing',
      title: 'Clothing',
      description: 'Clothes, shoes, hats, scarves',
      icon: 'shirt-outline',
      color: '#2563EB',
      selected: false,
    },
    {
      id: 'keys',
      title: 'Keys & Cards',
      description: 'House keys, car keys, access cards',
      icon: 'key-outline',
      color: '#F59E0B',
      selected: false,
    },
    {
      id: 'pets',
      title: 'Pet Items',
      description: 'Collars, leashes, pet accessories',
      icon: 'heart-outline',
      color: '#EC4899',
      selected: false,
    },
    {
      id: 'books',
      title: 'Books & Media',
      description: 'Books, notebooks, DVDs, CDs',
      icon: 'book-outline',
      color: '#8B5CF6',
      selected: false,
    },
    {
      id: 'other',
      title: 'Other Items',
      description: 'Miscellaneous lost and found items',
      icon: 'apps-outline',
      color: '#6B7280',
      selected: false,
    },
  ]);

  const [searchRadius, setSearchRadius] = useState('5');
  const [notificationFreq, setNotificationFreq] = useState('immediate');

  // Animation values
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];
  const staggerAnim = useState(new Animated.Value(0))[0];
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
  }, []);

  const toggleInterest = (id: string) => {
    setInterests(prev =>
      prev.map(interest =>
        interest.id === id ? { ...interest, selected: !interest.selected } : interest
      )
    );
  };

  const handleContinue = () => {
    const selectedInterests = interests.filter(i => i.selected);
    if (selectedInterests.length === 0) {
      // Show alert to select at least one interest
      return;
    }

    // Navigate to main app with error handling
    try {
      navigation.replace('MainTabs');
    } catch (error) {
      console.error('Navigation error in handleContinue:', error);
    }
  };

  const selectedCount = interests.filter(i => i.selected).length;

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="light-content" backgroundColor="#7C3AED" />
      <LinearGradient
        colors={['#7C3AED', '#5B21B6', '#4C1D95']}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            {/* Header */}
            <Animated.View
              style={[
                styles.header,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <View style={styles.iconContainer}>
                <Ionicons name="person" size={80} color="#FFFFFF" />
              </View>
              <Text style={styles.title}>Personalize Your Experience</Text>
              <Text style={styles.subtitle}>
                Tell us what you're interested in so we can show you relevant items
              </Text>
            </Animated.View>

            {/* Search Radius */}
            <Animated.View
              style={[
                styles.section,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Search Radius</Text>
                <Text style={styles.sectionSubtitle}>How far do you want to search for items?</Text>

                <View style={styles.radiusOptions}>
                  {['1', '5', '10', '25'].map((radius) => (
                    <TouchableOpacity
                      key={radius}
                      style={[
                        styles.radiusOption,
                        searchRadius === radius && styles.radiusOptionSelected,
                      ]}
                      onPress={() => setSearchRadius(radius)}
                    >
                      <Text style={[
                        styles.radiusText,
                        searchRadius === radius && styles.radiusTextSelected,
                      ]}>
                        {radius} km
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </Animated.View>

            {/* Notification Preferences */}
            <Animated.View
              style={[
                styles.section,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Notification Frequency</Text>
                <Text style={styles.sectionSubtitle}>How often do you want to be notified?</Text>

                <View style={styles.notificationOptions}>
                  {[
                    { value: 'immediate', label: 'Immediate', desc: 'As soon as items are posted' },
                    { value: 'hourly', label: 'Hourly', desc: 'Summary every hour' },
                    { value: 'daily', label: 'Daily', desc: 'Daily digest' },
                  ].map((option) => (
                    <TouchableOpacity
                      key={option.value}
                      style={[
                        styles.notificationOption,
                        notificationFreq === option.value && styles.notificationOptionSelected,
                      ]}
                      onPress={() => setNotificationFreq(option.value)}
                    >
                      <View style={styles.notificationContent}>
                        <Text style={[
                          styles.notificationLabel,
                          notificationFreq === option.value && styles.notificationLabelSelected,
                        ]}>
                          {option.label}
                        </Text>
                        <Text style={[
                          styles.notificationDesc,
                          notificationFreq === option.value && styles.notificationDescSelected,
                        ]}>
                          {option.desc}
                        </Text>
                      </View>
                      {notificationFreq === option.value && (
                        <Ionicons name="checkmark-circle" size={20} color="#7C3AED" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </Animated.View>

            {/* Interests */}
            <Animated.View
              style={[
                styles.section,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Item Categories</Text>
                <Text style={styles.sectionSubtitle}>
                  Select the types of items you're most interested in
                </Text>

                <View style={styles.interestsGrid}>
                  {interests.map((interest, index) => (
                    <Animated.View
                      key={interest.id}
                      style={[
                        styles.interestItem,
                        {
                          opacity: staggerAnim,
                          transform: [
                            {
                              translateY: staggerAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [20, 0],
                              }),
                            },
                          ],
                        },
                      ]}
                    >
                      <TouchableOpacity
                        style={[
                          styles.interestButton,
                          interest.selected && { backgroundColor: interest.color },
                        ]}
                        onPress={() => toggleInterest(interest.id)}
                      >
                        <View style={styles.interestIcon}>
                          <Ionicons
                            name={interest.icon as any}
                            size={24}
                            color={interest.selected ? '#FFFFFF' : interest.color}
                          />
                        </View>
                        <Text style={[
                          styles.interestTitle,
                          interest.selected && styles.interestTitleSelected,
                        ]}>
                          {interest.title}
                        </Text>
                        <Text style={[
                          styles.interestDescription,
                          interest.selected && styles.interestDescriptionSelected,
                        ]}>
                          {interest.description}
                        </Text>
                        {interest.selected && (
                          <View style={styles.selectedIndicator}>
                            <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                          </View>
                        )}
                      </TouchableOpacity>
                    </Animated.View>
                  ))}
                </View>

                {selectedCount > 0 && (
                  <Text style={styles.selectedCount}>
                    {selectedCount} {selectedCount === 1 ? 'category' : 'categories'} selected
                  </Text>
                )}
              </View>
            </Animated.View>

            {/* Continue Button */}
            <Animated.View
              style={[
                styles.buttonContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.continueButton,
                  selectedCount === 0 && styles.continueButtonDisabled,
                ]}
                onPress={handleContinue}
                disabled={selectedCount === 0}
              >
                <Text style={[
                  styles.continueText,
                  selectedCount === 0 && styles.continueTextDisabled,
                ]}>
                  Complete Setup
                </Text>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={selectedCount === 0 ? '#9CA3AF' : '#FFFFFF'}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.skipButton}
                onPress={() => {
                  try {
                    navigation.replace('MainTabs');
                  } catch (error) {
                    console.error('Navigation error in skip button:', error);
                  }
                }}
              >
                <Text style={styles.skipText}>Skip Personalization</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </ScrollView>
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
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  content: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 40,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  radiusOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  radiusOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  radiusOptionSelected: {
    backgroundColor: '#7C3AED',
  },
  radiusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  radiusTextSelected: {
    color: '#FFFFFF',
  },
  notificationOptions: {
    gap: 8,
  },
  notificationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  notificationOptionSelected: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  notificationContent: {
    flex: 1,
  },
  notificationLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  notificationLabelSelected: {
    color: '#FFFFFF',
  },
  notificationDesc: {
    fontSize: 12,
    color: '#6B7280',
  },
  notificationDescSelected: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  interestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  interestItem: {
    width: '48%',
  },
  interestButton: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    minHeight: 120,
  },
  interestIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  interestTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 4,
  },
  interestTitleSelected: {
    color: '#FFFFFF',
  },
  interestDescription: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 14,
  },
  interestDescriptionSelected: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCount: {
    fontSize: 12,
    color: '#7C3AED',
    textAlign: 'center',
    marginTop: 12,
    fontWeight: '600',
  },
  buttonContainer: {
    gap: 12,
    marginTop: 20,
  },
  continueButton: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    gap: 8,
  },
  continueButtonDisabled: {
    backgroundColor: '#F3F4F6',
  },
  continueText: {
    color: '#7C3AED',
    fontSize: 18,
    fontWeight: '700',
  },
  continueTextDisabled: {
    color: '#9CA3AF',
  },
  skipButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  skipText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
});

export default PersonalizationScreen;
