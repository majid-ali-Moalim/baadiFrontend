import React from 'react';
import { NavigationContainer, NavigationContainerProps } from '@react-navigation/native';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SafeNavigationContainerProps {
  children: React.ReactNode;
  theme?: any;
  onReady?: () => void;
  onStateChange?: (state: any) => void;
  fallbackComponent?: React.ComponentType<any>;
  enableFreeze?: boolean;
  linking?: any;
}

/**
 * Safe NavigationContainer that handles frozen object errors
 * This is specifically designed to resolve React Navigation v6 frozen object issues
 */
export const SafeNavigationContainer: React.FC<SafeNavigationContainerProps> = ({
  children,
  fallbackComponent: FallbackComponent,
  enableFreeze = false,
  ...props
}) => {
  const [navigationError, setNavigationError] = React.useState<Error | null>(null);
  const [containerKey, setContainerKey] = React.useState(0);

  // Handle navigation errors
  const handleNavigationError = React.useCallback((error: Error) => {
    console.error('🚨 SafeNavigationContainer caught error:', error);

    // Check if it's a frozen object error
    if (error.message.includes('frozen') || error.message.includes('immutable')) {
      console.error('❄️ Frozen object error in NavigationContainer');

      // Set error state to show fallback
      setNavigationError(error);

      // Try to recover by resetting error after a delay
      setTimeout(() => {
        console.log('🔄 Attempting navigation recovery...');
        setNavigationError(null);
        setContainerKey(prev => prev + 1); // Force NavigationContainer remount
      }, 1000);
    }
  }, []);

  // Show custom fallback if there's a navigation error
  if (navigationError && FallbackComponent) {
    return <FallbackComponent />;
  }

  if (navigationError) {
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
            setNavigationError(null);
            setContainerKey(prev => prev + 1); // Force NavigationContainer remount
          }}
        >
          <Text style={styles.retryText}>Continue</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <NavigationContainer
      key={containerKey} // Force remount if frozen error occurs
      {...props}
      // Override onStateChange to catch frozen object errors
      onStateChange={(state) => {
        try {
          console.log('Navigation state changed:', state?.index, state?.routes?.length);
          if (props.onStateChange) {
            props.onStateChange(state);
          }
        } catch (error) {
          console.error('Navigation state change error:', error);
          handleNavigationError(error as Error);
        }
      }}
      // Override onReady to catch frozen object errors
      onReady={() => {
        try {
          if (props.onReady) {
            props.onReady();
          }
        } catch (error) {
          console.error('Navigation ready error:', error);
          handleNavigationError(error as Error);
        }
      }}
    >
      {enableFreeze ? children : children}
    </NavigationContainer>
  );
};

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
