import React from "react";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "./src/context/AuthContext";
import { ThemeProvider } from "./src/context/ThemeContext";
import { AppNavigator } from "./src/navigation/AppNavigator";
import { ErrorBoundary } from "./src/components/ErrorBoundary";
import { stabilizeNavigation } from "./src/utils/navigationStabilizer";
import { initializeReanimated } from "./src/utils/reanimatedConfig";
import Toast from "react-native-toast-message";
import { enableFreeze } from "react-native-screens";

export default function App() {
  // Apply comprehensive stabilization on app startup
  React.useEffect(() => {
    try {
      // Disable screen freezing to prevent frozen object errors with Reanimated
      enableFreeze(false);

      // Apply navigation stabilization
      stabilizeNavigation();

      // Apply Reanimated stabilization
      initializeReanimated();

      // Add global error handler for frozen objects
      const originalErrorHandler = ErrorUtils.getGlobalHandler();

      ErrorUtils.setGlobalHandler((error, isFatal) => {
        // Check if it's a frozen object error
        if (error && typeof error === 'object' &&
            (error.message?.includes('frozen') || error.message?.includes('immutable') ||
             error.message?.includes('You attempted to set the key'))) {
          console.error('🚨 Global frozen object error caught:', error);
          console.error('🔍 Error details:', error.message);
          console.error('❄️ FROZEN OBJECT ERROR DETECTED');
          console.error('🔍 This is likely a React Navigation or React Native Reanimated issue');

          // Don't crash the app for frozen object errors
          if (isFatal) {
            console.error('🚨 Fatal frozen object error - attempting recovery');
            // For fatal errors, still report but don't crash
            if (originalErrorHandler) {
              originalErrorHandler(error, false); // Mark as non-fatal
            }
            return;
          }
        }

        // For all other errors, use original handler
        if (originalErrorHandler) {
          originalErrorHandler(error, isFatal);
        }
      });

    } catch (error) {
      console.error('Failed to setup error handling:', error);
    }
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <AppNavigator />
          <Toast />
          <StatusBar style="auto" />
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
