import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from './AppNavigator';
import type { AuthStackParamList } from './AuthStack';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

// Store original methods to prevent issues with frozen objects
const originalNavigate = navigationRef.navigate;
const originalGoBack = navigationRef.goBack;
const originalReset = navigationRef.reset;
const originalDispatch = navigationRef.dispatch;

/**
 * Safe navigation function that handles frozen objects
 */
function safeNavigate<K extends keyof RootStackParamList>(
  name: K,
  params?: RootStackParamList[K]
) {
  try {
    // Check if navigation ref exists and is ready
    if (!navigationRef) {
      console.error('Navigation ref not initialized');
      return;
    }

    if (!navigationRef.isReady()) {
      console.warn('Navigation not ready, skipping navigation');
      return;
    }

    // Safe navigation with frozen object protection
    try {
      // Direct navigation call to avoid frozen object issues
      if (navigationRef) {
        (navigationRef as any).navigate(name, params);
      }
    } catch (error) {
      console.error('Navigation error in safeNavigate:', error);
      // For now, just log the error - the primary navigation should work
      console.warn('Navigation failed, but this may be expected during initialization');
    }
  } catch (error) {
    console.error('Critical navigation error:', error);
  }
}

/**
 * Navigate to a screen in the root stack navigator
 */
export function navigate<K extends keyof RootStackParamList>(
  name: K,
  params?: RootStackParamList[K]
) {
  safeNavigate(name, params);
}

/**
 * Navigate to a screen within a nested navigator (like AuthStack)
 */
export function navigateNested<K extends keyof AuthStackParamList>(
  parentScreen: 'Auth',
  screen: K,
  params?: AuthStackParamList[K]
) {
  try {
    if (!navigationRef || !navigationRef.isReady()) {
      console.warn('Navigation not ready for nested navigation');
      return;
    }

    // Safe assignment to prevent frozen object errors
    if (navigationRef && 'current' in navigationRef && navigationRef.current !== undefined) {
      try {
        (navigationRef as any).navigate(parentScreen as any, {
          screen: screen as any,
          params: params as any
        } as any);
      } catch (error) {
        console.error('Nested navigation error:', error);
      }
    }
  } catch (error) {
    console.error('Critical nested navigation error:', error);
  }
}

/**
 * Navigate to Auth screens (SignUp, Login, etc.)
 */
export function navigateToAuth<K extends keyof AuthStackParamList>(
  screen: K,
  params?: AuthStackParamList[K]
) {
  try {
    // Try immediate navigation
    navigateNested('Auth', screen, params);
  } catch (error) {
    console.error('navigateToAuth error:', error);

    // If navigation fails, try with a delay to allow navigation to initialize
    setTimeout(() => {
      try {
        console.log('Retrying navigation to Auth screen:', screen);
        navigateNested('Auth', screen, params);
      } catch (retryError) {
        console.error('Retry navigation also failed:', retryError);

        // Final fallback: try to reset to Auth stack
        try {
          console.log('Resetting to Auth stack as final fallback');
          reset('Auth');
        } catch (resetError) {
          console.error('Reset navigation failed:', resetError);
        }
      }
    }, 1000);
  }
}

/**
 * Navigate to Main tab screens
 */
export function navigateToMain() {
  try {
    safeNavigate('Main');
  } catch (error) {
    console.error('Navigate to main error:', error);
  }
}

/**
 * Go back in navigation
 */
export function goBack() {
  try {
    if (!navigationRef || !navigationRef.isReady()) {
      console.warn('Navigation not ready for goBack');
      return;
    }

    // Safe assignment to prevent frozen object errors
    if (navigationRef && 'current' in navigationRef && navigationRef.current !== undefined) {
      try {
        (navigationRef as any).goBack();
      } catch (error) {
        console.error('Go back error:', error);
        try {
          originalGoBack.call(navigationRef);
        } catch (fallbackError) {
          console.error('Fallback goBack also failed:', fallbackError);
        }
      }
    }
  } catch (error) {
    console.error('Critical goBack error:', error);
  }
}

/**
 * Reset navigation to a specific route
 */
export function reset<K extends keyof RootStackParamList>(
  routeName: K,
  params?: RootStackParamList[K]
) {
  try {
    if (!navigationRef || !navigationRef.isReady()) {
      console.warn('Navigation not ready for reset');
      return;
    }

    // Safe assignment to prevent frozen object errors
    if (navigationRef && 'current' in navigationRef && navigationRef.current !== undefined) {
      try {
        (navigationRef as any).reset({
          index: 0,
          routes: [{ name: routeName as any, params: params as any }]
        });
      } catch (error) {
        console.error('Reset navigation error:', error);
        try {
          originalReset.call(navigationRef, {
            index: 0,
            routes: [{ name: routeName as any, params: params as any }]
          });
        } catch (fallbackError) {
          console.error('Fallback reset also failed:', fallbackError);
        }
      }
    }
  } catch (error) {
    console.error('Critical reset error:', error);
  }
}

/**
 * Dispatch navigation actions
 */
export function dispatch(action: any) {
  try {
    if (!navigationRef || !navigationRef.isReady()) {
      console.warn('Navigation not ready for dispatch');
      return;
    }

    // Safe assignment to prevent frozen object errors
    if (navigationRef && 'current' in navigationRef && navigationRef.current !== undefined) {
      try {
        (navigationRef as any).dispatch(action);
      } catch (error) {
        console.error('Dispatch navigation error:', error);
        try {
          originalDispatch.call(navigationRef, action);
        } catch (fallbackError) {
          console.error('Fallback dispatch also failed:', fallbackError);
        }
      }
    }
  } catch (error) {
    console.error('Critical dispatch error:', error);
  }
}

/**
 * Check if navigator is ready
 */
export function isReady(): boolean {
  try {
    return navigationRef ? navigationRef.isReady() : false;
  } catch (error) {
    console.error('Check navigation ready error:', error);
    return false;
  }
}
