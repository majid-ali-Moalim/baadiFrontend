// src/utils/safeRef.ts
import React from 'react';

/**
 * Safely assign a value to a React ref, handling frozen objects gracefully
 * Enhanced version that prevents frozen object errors in React Navigation
 */
export function safeAssignRef<T = any>(ref: React.RefObject<T> | React.Ref<T> | null | undefined, value: T | null) {
  try {
    // Handle null/undefined ref
    if (!ref) return;

    // If it's a function ref, call it safely
    if (typeof ref === 'function') {
      try {
        ref(value);
      } catch (err) {
        console.warn('safeAssignRef: Function ref assignment failed:', err);
      }
      return;
    }

    // If it's an object ref, handle frozen objects safely
    if (typeof ref === 'object' && 'current' in ref) {
      // Check if the ref object itself is frozen
      if (Object.isFrozen(ref)) {
        console.warn('safeAssignRef: Ref object is frozen, attempting defineProperty');
        try {
          // Try to make it writable using defineProperty
          Object.defineProperty(ref, 'current', {
            value,
            configurable: true,
            writable: true,
            enumerable: true
          });
          return;
        } catch (defineError) {
          console.warn('safeAssignRef: defineProperty failed on frozen ref:', defineError);
          // Last resort: try to assign anyway (might still fail but won't crash)
        }
      }

      // Try normal assignment first
      try {
        (ref as any).current = value;
      } catch (assignmentError) {
        console.warn('safeAssignRef: Direct assignment failed:', assignmentError);
        // Try defineProperty as fallback
        try {
          Object.defineProperty(ref, 'current', {
            value,
            configurable: true,
            writable: true,
            enumerable: true
          });
        } catch (defineError) {
          console.warn('safeAssignRef: defineProperty also failed:', defineError);
        }
      }
    }
  } catch (err) {
    // Defensive: never crash the app because of ref assignment
    console.warn('safeAssignRef: Critical error in ref assignment:', err);
  }
}

/**
 * Check if a ref can be safely assigned to
 */
export function canAssignToRef<T = any>(ref: React.RefObject<T> | React.Ref<T> | null | undefined): boolean {
  try {
    if (!ref) return false;

    if (typeof ref === 'function') return true;

    if (typeof ref === 'object' && 'current' in ref) {
      // Check if frozen
      if (Object.isFrozen(ref)) return false;

      // Check if current property is writable
      const descriptor = Object.getOwnPropertyDescriptor(ref, 'current');
      return !descriptor || descriptor.writable !== false;
    }

    return false;
  } catch {
    return false;
  }
}
