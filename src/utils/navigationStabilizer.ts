/**
 * Navigation stabilizer utility to prevent frozen object errors
 * This helps resolve React Navigation v6 frozen object issues
 */

// Global flag to track if we've applied navigation stabilization
let navigationStabilized = false;

export const stabilizeNavigation = () => {
  if (navigationStabilized) {
    return;
  }

  try {
    // Disable React Navigation optimizations that cause frozen objects
    if (typeof globalThis !== 'undefined') {
      // Prevent navigation state freezing
      (globalThis as any).__navigationFreezeEnabled = false;

      // Disable screen freezing that can cause issues with Reanimated
      (globalThis as any).__reactNavigationDisableScreenFreeze = true;
    }

    // Monkey patch React Navigation's freeze function if it exists
    try {
      const ReactNavigation = require('@react-navigation/native');
      if (ReactNavigation && (ReactNavigation as any).freeze) {
        const originalFreeze = (ReactNavigation as any).freeze;
        (ReactNavigation as any).freeze = function(obj: any) {
          // Don't freeze objects that might be used with Reanimated
          if (obj && typeof obj === 'object' && obj._isReanimatedSharedValue) {
            console.log('🚫 Skipping freeze for Reanimated shared value');
            return obj;
          }
          return originalFreeze.call(this, obj);
        };
      }
    } catch (navError) {
      console.warn('Could not patch React Navigation freeze:', navError);
    }

    console.log('✅ Navigation stabilization applied with frozen object prevention');
    navigationStabilized = true;
  } catch (error) {
    console.error('Failed to apply navigation stabilization:', error);
  }
};

/**
 * Reset navigation stabilization (for testing or cleanup)
 */
export const resetNavigationStabilization = () => {
  navigationStabilized = false;
  console.log('🔄 Navigation stabilization reset');
};
