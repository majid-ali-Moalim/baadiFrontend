import { createNavigationContainerRef, NavigationAction } from '@react-navigation/native';
import type { RootStackParamList } from '@/navigation/AppNavigator';
import type { AuthStackParamList } from '@/navigation/AuthStack';
import type { MainTabParamList } from '@/navigation/MainTabs';

/**
 * NavigationService - Safe navigation helper for React Navigation
 *
 * This service provides type-safe navigation methods that:
 * - Prevent frozen object errors
 * - Check navigation readiness before operations
 * - Provide comprehensive error handling and logging
 * - Maintain full TypeScript type safety
 * - Support nested navigator navigation
 */

// Create the navigation container reference
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

/**
 * Check if navigation is ready and safe to use
 */
export function isReady(): boolean {
  try {
    return navigationRef ? navigationRef.isReady() : false;
  } catch (error) {
    console.error('NavigationService: Error checking navigation readiness:', error);
    return false;
  }
}

/**
 * Wait for navigation to be ready with timeout
 */
export async function waitForNavigation(timeoutMs: number = 5000): Promise<boolean> {
  return new Promise((resolve) => {
    if (isReady()) {
      resolve(true);
      return;
    }

    const startTime = Date.now();
    const checkReady = () => {
      if (isReady()) {
        resolve(true);
      } else if (Date.now() - startTime > timeoutMs) {
        console.warn(`NavigationService: Timeout waiting for navigation (${timeoutMs}ms)`);
        resolve(false);
      } else {
        setTimeout(checkReady, 100);
      }
    };

    checkReady();
  });
}

/**
 * Safe navigation execution wrapper
 */
function executeNavigation<T extends any[], R>(
  operation: (...args: T) => R,
  operationName: string,
  ...args: T
): R | void {
  try {
    // Check if navigation is ready
    if (!isReady()) {
      console.warn(`NavigationService: Navigation not ready for ${operationName}`);
      return;
    }

    // Execute the navigation operation
    return operation(...args);
  } catch (error) {
    console.error(`NavigationService: Error in ${operationName}:`, error);

    // Log additional context for debugging
    if (__DEV__) {
      console.error(`NavigationService: Operation details:`, {
        operation: operationName,
        args,
        navigationState: navigationRef?.getRootState?.(),
        isReady: isReady(),
      });
    }

    return;
  }
}

/**
 * Navigate to a screen in the root stack navigator
 */
export function navigate<K extends keyof RootStackParamList>(
  name: K,
  params: RootStackParamList[K]
): void;

export function navigate<K extends keyof RootStackParamList>(
  name: K
): void;

export function navigate<K extends keyof RootStackParamList>(
  name: K,
  params?: RootStackParamList[K]
): void {
  executeNavigation(
    (screenName: K, screenParams?: RootStackParamList[K]) => {
      (navigationRef.navigate as any)(screenName, screenParams);
    },
    'navigate',
    name,
    params
  );
}

/**
 * Navigate to a screen within a nested navigator (like AuthStack or MainTabs)
 */
export function navigateNested<K extends keyof AuthStackParamList>(
  parentScreen: 'Auth',
  screen: K,
  params?: AuthStackParamList[K]
): void;

export function navigateNested<K extends keyof MainTabParamList>(
  parentScreen: 'Main',
  screen: K,
  params?: MainTabParamList[K]
): void;

export function navigateNested(
  parentScreen: 'Auth',
  screen: keyof AuthStackParamList,
  params?: AuthStackParamList[keyof AuthStackParamList]
): void;

export function navigateNested(
  parentScreen: 'Main',
  screen: keyof MainTabParamList,
  params?: MainTabParamList[keyof MainTabParamList]
): void;

export function navigateNested(
  parentScreen: 'Auth' | 'Main',
  screen: keyof AuthStackParamList | keyof MainTabParamList,
  params?: any
): void {
  executeNavigation(
    (parent: 'Auth' | 'Main', screenName: keyof AuthStackParamList | keyof MainTabParamList, screenParams?: any) => {
      (navigationRef.navigate as any)(parent, {
        screen: screenName,
        params: screenParams,
      });
    },
    'navigateNested',
    parentScreen,
    screen,
    params
  );
}

/**
 * Navigate to Auth screens (SignUp, Login, etc.)
 */
export function navigateToAuth<K extends keyof AuthStackParamList>(
  screen: K,
  params?: AuthStackParamList[K]
): void {
  navigateNested('Auth', screen, params);
}

/**
 * Navigate to Main tab screens
 */
export function navigateToMain<K extends keyof MainTabParamList>(
  screen?: K,
  params?: MainTabParamList[K]
): void {
  if (screen) {
    navigateNested('Main', screen, params);
  } else {
    navigate('Main');
  }
}

/**
 * Go back in navigation stack
 */
export function goBack(): void {
  executeNavigation(
    () => {
      navigationRef.goBack();
    },
    'goBack'
  );
}

/**
 * Reset navigation to a specific route
 */
export function reset<K extends keyof RootStackParamList>(
  routeName: K,
  params?: RootStackParamList[K]
): void {
  executeNavigation(
    (screenName: K, screenParams?: RootStackParamList[K]) => {
      navigationRef.reset({
        index: 0,
        routes: [{ name: screenName, params: screenParams }],
      });
    },
    'reset',
    routeName,
    params
  );
}

/**
 * Dispatch a navigation action
 */
export function dispatch(action: NavigationAction): void {
  executeNavigation(
    (navAction: NavigationAction) => {
      navigationRef.dispatch(navAction);
    },
    'dispatch',
    action
  );
}

/**
 * Get current navigation state (for debugging)
 */
export function getCurrentState() {
  try {
    if (!isReady()) {
      console.warn('NavigationService: Cannot get state - navigation not ready');
      return null;
    }
    return navigationRef.getRootState?.();
  } catch (error) {
    console.error('NavigationService: Error getting current state:', error);
    return null;
  }
}

/**
 * Get current route name (for debugging)
 */
export function getCurrentRoute() {
  try {
    const state = getCurrentState();
    if (!state || !state.routes || state.routes.length === 0) {
      return null;
    }

    const currentRoute = state.routes[state.index];
    return currentRoute?.name || null;
  } catch (error) {
    console.error('NavigationService: Error getting current route:', error);
    return null;
  }
}

/**
 * Check if currently on a specific route
 */
export function isCurrentRoute(routeName: string): boolean {
  const currentRoute = getCurrentRoute();
  return currentRoute === routeName;
}

/**
 * Check if can go back in navigation
 */
export function canGoBack(): boolean {
  try {
    if (!isReady()) {
      return false;
    }
    const state = getCurrentState();
    return state ? state.index > 0 : false;
  } catch (error) {
    console.error('NavigationService: Error checking if can go back:', error);
    return false;
  }
}

/**
 * Enhanced navigation with automatic retry for critical operations
 */
export async function navigateWithRetry<K extends keyof RootStackParamList>(
  name: K,
  params?: RootStackParamList[K],
  maxRetries: number = 3,
  retryDelay: number = 1000
): Promise<boolean> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      if (isReady()) {
        (navigate as any)(name, params);
        return true;
      }

      if (attempt < maxRetries) {
        console.log(`NavigationService: Attempt ${attempt} failed, retrying in ${retryDelay}ms...`);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
      } else {
        console.error(`NavigationService: Navigation failed after ${maxRetries} attempts`);
      }
    } catch (error) {
      console.error(`NavigationService: Navigation attempt ${attempt} error:`, error);

      if (attempt === maxRetries) {
        return false;
      }

      await new Promise(resolve => setTimeout(resolve, retryDelay));
    }
  }

  return false;
}

/**
 * Type-safe navigation helpers for common routes
 */
export const NavigationHelpers = {
  // Auth navigation
  toLogin: (params?: AuthStackParamList['Login']) => navigateToAuth('Login', params),
  toSignUp: () => navigateToAuth('SignUp'),
  toVerifyEmail: (params?: AuthStackParamList['VerifyEmail']) => navigateToAuth('VerifyEmail', params),
  toForgotPassword: () => navigateToAuth('ForgotPassword'),
  toResetPassword: (params?: AuthStackParamList['ResetPassword']) => navigateToAuth('ResetPassword', params),

  // Main navigation
  toHome: () => navigateToMain('Home'),
  toProfile: () => navigateToMain('Profile'),
  toNotifications: () => navigateToMain('Notifications'),
  toCreatePost: () => navigateToMain('CreatePost'),

  // Root navigation
  toMain: () => navigate('Main'),
  toWelcome: () => navigate('Welcome'),
  toOnboarding: () => navigate('Onboarding1'),

  // Utility
  back: goBack,
  resetToMain: () => reset('Main'),
  resetToAuth: () => reset('Auth'),
};

/**
 * Hook for React components to use navigation service
 * Note: This is a utility function, not a React hook
 */
export function useNavigationService() {
  return {
    navigate,
    navigateNested,
    navigateToAuth,
    navigateToMain,
    goBack,
    reset,
    dispatch,
    isReady,
    getCurrentRoute,
    isCurrentRoute,
    canGoBack,
    helpers: NavigationHelpers,
  };
}

export default {
  navigate,
  navigateNested,
  navigateToAuth,
  navigateToMain,
  goBack,
  reset,
  dispatch,
  isReady,
  getCurrentState,
  getCurrentRoute,
  isCurrentRoute,
  canGoBack,
  waitForNavigation,
  navigateWithRetry,
  helpers: NavigationHelpers,
};
