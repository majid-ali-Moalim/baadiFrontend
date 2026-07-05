/**
 * Utility function to safely check if an object is frozen before modifying it
 * This helps prevent "frozen object" errors in React Native
 */
export const safeObjectCheck = (obj: any, operation: string): boolean => {
  try {
    if (obj === null || obj === undefined) {
      console.warn(`Cannot perform ${operation} on null/undefined object`);
      return false;
    }

    if (Object.isFrozen(obj)) {
      console.warn(`Object is frozen, cannot perform ${operation}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error(`Error checking object for ${operation}:`, error);
    return false;
  }
};

/**
 * Safely execute a function that might modify frozen objects
 */
export const safeExecute = <T>(fn: () => T, fallback?: T): T | undefined => {
  try {
    return fn();
  } catch (error) {
    console.error('Safe execution failed:', error);
    return fallback;
  }
};
