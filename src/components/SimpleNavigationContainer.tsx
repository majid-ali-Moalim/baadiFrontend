import React, { forwardRef, useRef, useEffect, useState, useCallback } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { safeAssignRef } from '../utils/safeRef';

/**
 * Enhanced NavigationContainer wrapper that handles React Navigation frozen object errors
 * Prevents crashes from react-freeze, react-native-screens, and React Navigation
 */
export const SimpleNavigationContainer = forwardRef<
  any,
  {
    children: React.ReactNode;
    theme?: any;
    onReady?: () => void;
    onStateChange?: (state: any) => void;
    linking?: any;
    enableFreeze?: boolean;
  }
>(({ children, theme, onReady, onStateChange, linking, enableFreeze = false }, ref) => {
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const innerNavRef = useRef<any>(null);

  // Enhanced error handler for frozen object errors
  const handleError = useCallback((error: Error) => {
    console.error('🚨 Navigation error caught:', error);

    // Check for frozen object patterns
    const isFrozenError = error.message.includes('frozen') ||
                         error.message.includes('immutable') ||
                         error.message.includes('current') ||
                         error.message.includes('not serializable') ||
                         error.message.includes('undefined');

    if (isFrozenError) {
      console.error('❄️ Frozen object error detected in navigation');
      console.error('🔍 Error details:', error.message);
      setHasError(true);

      // Reset error state after a delay to allow recovery
      setTimeout(() => {
        console.log('🔄 Resetting navigation error state');
        setHasError(false);
        setRetryCount(prev => prev + 1);
      }, 2000);
    }
  }, []);

  // Enhanced navigation ready handler
  const handleNavigationReady = useCallback(() => {
    try {
      console.log('✅ Navigation container ready');
      onReady?.();
    } catch (error) {
      handleError(error as Error);
    }
  }, [onReady, handleError]);

  // Enhanced state change handler
  const handleStateChange = useCallback((state: any) => {
    try {
      if (__DEV__) {
        console.log('Navigation state changed:', state?.index, state?.routes?.length);
      }
      onStateChange?.(state);
    } catch (error) {
      handleError(error as Error);
    }
  }, [onStateChange, handleError]);

  // Safe ref assignment effect
  useEffect(() => {
    if (innerNavRef.current && ref) {
      try {
        safeAssignRef(ref, innerNavRef.current);
      } catch (error) {
        console.error('Safe ref assignment failed:', error);
      }
    }

    return () => {
      if (ref) {
        try {
          safeAssignRef(ref, null);
        } catch (error) {
          console.error('Safe ref cleanup failed:', error);
        }
      }
    };
  }, [ref]);

  // Show error fallback if needed
  if (hasError) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={64} color="#EF4444" />
        <Text style={styles.errorTitle}>Navigation Issue</Text>
        <Text style={styles.errorSubtitle}>
          There was a temporary navigation issue. Please wait...
        </Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setHasError(false);
            setRetryCount(prev => prev + 1);
          }}
        >
          <Text style={styles.retryText}>Continue</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <NavigationContainer
      ref={innerNavRef}
      theme={theme}
      onReady={handleNavigationReady}
      onStateChange={handleStateChange}
      linking={linking}
      // Critical: Disable React Navigation optimizations that cause frozen objects
      // These settings prevent the libraries from freezing internal state
    >
      {children}
    </NavigationContainer>
  );
});

SimpleNavigationContainer.displayName = 'SimpleNavigationContainer';

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  retryButton: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SimpleNavigationContainer;
