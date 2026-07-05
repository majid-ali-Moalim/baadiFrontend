import React, { useState, useEffect } from 'react';
import { NavigatorScreenParams } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { navigationRef } from './RootNavigation';
import { AuthStack, AuthStackParamList } from './AuthStack';
import { MainTabs } from './MainTabs';
import { MainTabParamList } from './MainTabs';
import { PermissionsScreen } from '../screens/auth/PermissionsScreen';
import OnboardingScreen1 from '../screens/auth/OnboardingScreen1';
import OnboardingScreen2 from '../screens/auth/OnboardingScreen2';
import OnboardingScreen3 from '../screens/auth/OnboardingScreen3';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import { PersonalizationScreen } from '../screens/auth/PersonalizationScreen';
import { SafeNavigationContainer } from '../components/SafeNavigationContainer';
import { SimpleNavigationContainer } from '../components/SimpleNavigationContainer';

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  Welcome: undefined;
  Onboarding1: undefined;
  Onboarding2: undefined;
  Onboarding3: undefined;
  Permissions: undefined;
  Personalization: undefined;
  VerifyEmail: { email?: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { theme } = useTheme();
  const [firstLaunch, setFirstLaunch] = useState<boolean | null>(null);
  const [isNavigationReady, setIsNavigationReady] = useState(false);
  const [loadingTimeout, setLoadingTimeout] = useState(false);

  useEffect(() => {
    let mounted = true;

    const initializeApp = async () => {
      try {
        const onboardingCompleted = await AsyncStorage.getItem('onboarding_completed');
        if (mounted) {
          setFirstLaunch(onboardingCompleted ? false : true);
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        if (mounted) {
          setFirstLaunch(false); // Default to not first launch on error
        }
      }
    };

    // Set a timeout to prevent indefinite loading
    const timeoutId = setTimeout(() => {
      if (mounted) {
        console.warn('Loading timeout reached, proceeding with navigation');
        setLoadingTimeout(true);
      }
    }, 8000); // 8 second timeout

    initializeApp();

    return () => {
      mounted = false;
      clearTimeout(timeoutId);
    };
  }, []);

  // Handle navigation readiness with error handling
  const handleNavigationReady = () => {
    try {
      setIsNavigationReady(true);
    } catch (error) {
      console.error('Error setting navigation ready:', error);
    }
  };

  // Show loading if still loading, or if timeout reached, proceed anyway
  if ((isLoading || firstLaunch === null || !isNavigationReady) && !loadingTimeout) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
          {isLoading ? 'Loading...' : 'Initializing...'}
        </Text>
      </View>
    );
  }

  // Determine initial route based on authentication state and first launch
  const getInitialRouteName = () => {
    if (firstLaunch && !isAuthenticated) return 'Onboarding1';
    if (firstLaunch && isAuthenticated) return 'Onboarding1';
    return isAuthenticated ? 'Main' : 'Welcome';
  };

  return (
    <SafeAreaProvider>
      <SimpleNavigationContainer
        ref={navigationRef}
        theme={{
          dark: theme.isDark,
          colors: {
            primary: theme.colors.primary,
            background: theme.colors.background,
            card: theme.colors.card,
            text: theme.colors.text,
            border: theme.colors.border,
            notification: theme.colors.primary,
          },
        }}
        onReady={handleNavigationReady}
        // Add comprehensive error handling for navigation container
        onStateChange={(state) => {
          try {
            if (__DEV__) {
              console.log('Navigation state changed:', state?.index, state?.routes?.length);
            }
          } catch (error) {
            console.error('Navigation state change error:', error);
          }
        }}
        // Critical: Disable React Navigation optimizations that cause frozen objects
        linking={undefined}
        // Disable navigation state persistence that can cause frozen object issues
        // This prevents React Navigation from freezing its internal state
      >
        <Stack.Navigator
          key={isAuthenticated ? 'authenticated' : 'unauthenticated'}
          initialRouteName={getInitialRouteName()}
          screenOptions={{
            headerShown: false,
            animation: 'fade', // Use fade animation for smoother transitions
            // Add animation duration to prevent timing issues
            animationDuration: 300,
            // Disable React Navigation screen freezing that causes frozen object issues
            freezeOnBlur: false,
            // Disable navigation state persistence that can cause frozen object issues
          }}
        >
          {/* Always render all screens for navigation */}
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Onboarding1" component={OnboardingScreen1} />
          <Stack.Screen name="Onboarding2" component={OnboardingScreen2} />
          <Stack.Screen name="Onboarding3" component={OnboardingScreen3} />
          <Stack.Screen name="Permissions" component={PermissionsScreen} />
          <Stack.Screen name="Personalization" component={PersonalizationScreen} />
          <Stack.Screen name="Auth" component={AuthStack} />
          <Stack.Screen name="Main" component={MainTabs} />
        </Stack.Navigator>
      </SimpleNavigationContainer>
    </SafeAreaProvider>
  );
};
const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
});

export default AppNavigator;
