/// <reference types="react-native/types" />

// This file ensures that CSS property types from csstype are available
// for NativeWind/Tailwind CSS usage in React Native

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      EXPO_PUBLIC_API_URL?: string;
    }
  }
}

export {};
