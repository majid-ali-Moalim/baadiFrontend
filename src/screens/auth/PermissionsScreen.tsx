import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  StatusBar,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = NativeStackScreenProps<any>;

const { width, height } = Dimensions.get('window');

interface PermissionItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  granted: boolean;
}

export const PermissionsScreen: React.FC<Props> = ({ navigation }) => {
  const [permissions, setPermissions] = useState<PermissionItem[]>([
    {
      id: 'location',
      title: 'Location Access',
      description: 'Allow location access to show nearby lost and found items',
      icon: 'location-outline',
      color: '#059669',
      granted: false,
    },
    {
      id: 'notifications',
      title: 'Push Notifications',
      description: 'Get notified when items matching your searches are found',
      icon: 'notifications-outline',
      color: '#2563EB',
      granted: false,
    },
    {
      id: 'camera',
      title: 'Camera Access',
      description: 'Take photos of items when reporting found belongings',
      icon: 'camera-outline',
      color: '#7C3AED',
      granted: false,
    },
  ]);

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

  const togglePermission = (id: string) => {
    setPermissions(prev =>
      prev.map(perm =>
        perm.id === id ? { ...perm, granted: !perm.granted } : perm
      )
    );
  };

  const handleContinue = () => {
    const grantedPermissions = permissions.filter(p => p.granted);
    if (grantedPermissions.length === 0) {
      Alert.alert(
        'Permissions Recommended',
        'We recommend enabling permissions for the best experience, but you can continue without them.',
        [
          { text: 'Continue Anyway', onPress: () => navigation.navigate('Personalization') },
          { text: 'Go Back', style: 'cancel' },
        ]
      );
    } else {
      navigation.navigate('Personalization');
    }
  };

  const skipPermissions = () => {
    navigation.navigate('Personalization');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="light-content" backgroundColor="#059669" />
      <LinearGradient
        colors={['#059669', '#047857', '#065F46']}
        style={styles.gradient}
      >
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
              <Ionicons name="shield-checkmark" size={80} color="#FFFFFF" />
            </View>
            <Text style={styles.title}>Enable Permissions</Text>
            <Text style={styles.subtitle}>
              Help us provide you with the best possible experience
            </Text>
          </Animated.View>

          {/* Permissions List */}
          <Animated.View
            style={[
              styles.permissionsContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.permissionsCard}>
              <Text style={styles.permissionsTitle}>Choose Your Permissions</Text>

              {permissions.map((permission, index) => (
                <Animated.View
                  key={permission.id}
                  style={[
                    styles.permissionItem,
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
                    style={styles.permissionContent}
                    onPress={() => togglePermission(permission.id)}
                  >
                    <View style={[styles.permissionIcon, { backgroundColor: `${permission.color}20` }]}>
                      <Ionicons name={permission.icon as any} size={24} color={permission.color} />
                    </View>
                    <View style={styles.permissionText}>
                      <Text style={styles.permissionTitle}>{permission.title}</Text>
                      <Text style={styles.permissionDescription}>{permission.description}</Text>
                    </View>
                    <View style={[styles.checkbox, permission.granted && styles.checkboxChecked]}>
                      {permission.granted && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </View>
          </Animated.View>

          {/* Benefits Section */}
          <Animated.View
            style={[
              styles.benefitsContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.benefitsCard}>
              <Text style={styles.benefitsTitle}>Why These Permissions?</Text>
              <View style={styles.benefitsList}>
                <View style={styles.benefitItem}>
                  <Ionicons name="location-outline" size={16} color="#059669" />
                  <Text style={styles.benefitText}>Find items near you</Text>
                </View>
                <View style={styles.benefitItem}>
                  <Ionicons name="notifications-outline" size={16} color="#2563EB" />
                  <Text style={styles.benefitText}>Get instant alerts</Text>
                </View>
                <View style={styles.benefitItem}>
                  <Ionicons name="camera-outline" size={16} color="#7C3AED" />
                  <Text style={styles.benefitText}>Easy photo uploads</Text>
                </View>
              </View>
            </View>
          </Animated.View>

          {/* Action Buttons */}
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
              style={styles.continueButton}
              onPress={handleContinue}
            >
              <Text style={styles.continueText}>Continue</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.skipButton}
              onPress={skipPermissions}
            >
              <Text style={styles.skipText}>Skip for Now</Text>
            </TouchableOpacity>
          </Animated.View>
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
  permissionsContainer: {
    flex: 1,
    marginBottom: 24,
  },
  permissionsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  permissionsTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 20,
  },
  permissionItem: {
    marginBottom: 16,
  },
  permissionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  permissionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  permissionText: {
    flex: 1,
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  permissionDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  benefitsContainer: {
    marginBottom: 24,
  },
  benefitsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  benefitsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
  },
  benefitsList: {
    gap: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  benefitText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    flex: 1,
  },
  buttonContainer: {
    gap: 12,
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
  continueText: {
    color: '#059669',
    fontSize: 18,
    fontWeight: '700',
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

export default PermissionsScreen;
