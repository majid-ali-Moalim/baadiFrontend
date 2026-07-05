// src/utils/fallbackSharedValue.ts

/**
 * Creates a fallback shared value that safely handles frozen objects
 * Enhanced version for React Navigation compatibility
 */
export function createFallbackSharedValue(initialValue: number) {
  let _v = initialValue;
  let _frozen = false;

  const obj = {
    get value() {
      return _v;
    },
    set value(next: number) {
      try {
        if (Object.isFrozen(obj)) {
          console.warn('Attempted to set value on frozen shared value, ignoring');
          return;
        }
        _v = next;
      } catch (e) {
        console.warn('Error setting fallback shared value:', e);
      }
    },
    toString: () => String(_v),
    valueOf: () => _v,
    get frozen() {
      try {
        return Object.isFrozen(obj);
      } catch {
        return false;
      }
    },
    // Method to safely update value with frozen check
    updateValue: (updater: (current: number) => number) => {
      try {
        if (Object.isFrozen(obj)) {
          console.warn('Attempted to update frozen shared value, ignoring');
          return _v;
        }
        _v = updater(_v);
        return _v;
      } catch (e) {
        console.warn('Error updating fallback shared value:', e);
        return _v;
      }
    }
  };

  return obj;
}

/**
 * Check if a value is a valid shared value (either Reanimated or fallback)
 */
export function isValidSharedValue(obj: any): boolean {
  return obj && typeof obj === 'object' && 'value' in obj && typeof obj.value === 'number';
}

/**
 * Safely get value from a shared value object
 */
export function safeGetSharedValue(obj: any): number {
  if (isValidSharedValue(obj)) {
    try {
      return obj.value;
    } catch {
      return 0;
    }
  }
  return 0;
}

/**
 * Safely set value on a shared value object
 */
export function safeSetSharedValue(obj: any, value: number): void {
  if (isValidSharedValue(obj)) {
    try {
      if (obj.updateValue) {
        obj.updateValue(() => value);
      } else {
        obj.value = value;
      }
    } catch (e) {
      console.warn('Failed to set shared value:', e);
    }
  }
}
