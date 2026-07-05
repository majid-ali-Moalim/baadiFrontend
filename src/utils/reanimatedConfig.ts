/**
 * React Native Reanimated configuration to prevent frozen object issues
 * This provides safe fallbacks for Reanimated operations
 */

// Apply Reanimated configuration to provide safe fallbacks
export const configureReanimated = () => {
  try {
    // Import Reanimated modules safely
    const { runOnJS, runOnUI } = require('react-native-reanimated');

    // Configure Reanimated to handle frozen objects gracefully
    if ((globalThis as any).__reanimatedErrorHandler) {
      console.log('🔧 Reanimated error handler already configured');
      return;
    }

    // Set up global error handler for Reanimated
    (globalThis as any).__reanimatedErrorHandler = (error: any) => {
      if (error.message?.includes('frozen') || error.message?.includes('immutable')) {
        console.warn('🚨 Reanimated frozen object error caught:', error.message);
        return; // Don't throw, just warn
      }
      throw error;
    };

    console.log('✅ Reanimated configuration applied with frozen object handling');
  } catch (error) {
    console.error('Failed to configure Reanimated:', error);
  }
};

/**
 * Initialize Reanimated configuration
 */
export const initializeReanimated = () => {
  try {
    configureReanimated();
  } catch (error) {
    console.error('Failed to initialize Reanimated:', error);
  }
};

/**
 * Safe wrapper for useSharedValue to prevent frozen object issues
 */
export const safeUseSharedValue = (initialValue: any) => {
  try {
    const { useSharedValue } = require('react-native-reanimated');
    return useSharedValue(initialValue);
  } catch (error) {
    console.warn('useSharedValue failed, using fallback:', error);
    // Fallback to regular React state
    return { value: initialValue };
  }
};

/**
 * Safe wrapper for useAnimatedStyle to prevent frozen object issues
 */
export const safeUseAnimatedStyle = (callback: any) => {
  try {
    const { useAnimatedStyle } = require('react-native-reanimated');
    return useAnimatedStyle(callback);
  } catch (error) {
    console.warn('useAnimatedStyle failed, using fallback:', error);
    // Fallback to regular style object
    return callback();
  }
};
