import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService } from '../services/api';
import type { ResetPasswordRequest, BackendUser, AuthPayload } from '../services/api';

interface User extends BackendUser {}

interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface VerifyEmailRequest {
  verificationCode: string;
}

interface ForgotPasswordRequest {
  email: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sessionExpired: boolean;
  register: (data: RegisterRequest) => Promise<boolean>;
  login: (data: LoginRequest) => Promise<boolean>;
  verifyEmail: (data: VerifyEmailRequest) => Promise<boolean>;
  forgotPassword: (data: ForgotPasswordRequest) => Promise<boolean>;
  resetPassword: (data: ResetPasswordRequest) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuthState: () => Promise<void>;
  clearSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  const isAuthenticated = !!user;

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      setIsLoading(true);
      const isAuthenticated = await apiService.isAuthenticated();
      if (isAuthenticated) {
        // If we have a token, try to get user data
        try {
          const userData = await apiService.getUser();
          if (userData) {
            setUser(userData);
          } else {
            // User data couldn't be fetched (possibly due to network issues)
            // Don't clear tokens immediately, but set user to null
            console.log('User data not available, but keeping tokens for retry');
            setUser(null);
          }
        } catch (userError: any) {
          console.error('Error getting user data:', userError);
          // If we get a 401, the token is invalid, clear it
          if (userError.response?.status === 401) {
            console.log('Token invalid, clearing auth data');
            await apiService.clearTokens();
            setUser(null);
          } else {
            // For other errors (network, server errors), don't clear tokens
            // Just set user to null - the token might still be valid
            console.log('Non-auth error fetching user data, keeping tokens');
            setUser(null);
          }
        }
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
      // Clear any potentially invalid tokens
      await apiService.clearTokens();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterRequest): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await apiService.register(data);

      console.log('Registration response:', response.data); // Debug log
      console.log('Registration status:', response.status); // Debug status

      if (response.data?.success || response.data?.code === 200 || response.status === 200) {
        console.log('Registration successful, returning true'); // Debug success
        Toast.show({
          type: 'success',
          text1: 'Registration Successful',
          text2: 'Please check your email for verification code.',
        });
        return true;
      } else {
        console.log('Registration failed, returning false'); // Debug failure
        Toast.show({
          type: 'error',
          text1: 'Registration Failed',
          text2: response.data?.message || 'An error occurred during registration.',
        });
        return false;
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      const errorMessage = error.message || 'An error occurred during registration.';
      Toast.show({
        type: 'error',
        text1: 'Registration Failed',
        text2: errorMessage,
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (data: LoginRequest): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await apiService.login(data);

      if (response.data?.success || response.data?.code === 200) {
        const payload = response.data.data as AuthPayload | null;
        if (payload && payload.token && payload.user) {
          const { token, refreshToken, user: userData } = payload;
          // Tokens are already stored by the login method
          setUser(userData);

          // Clear temporary signup credentials after successful login
          try {
            await AsyncStorage.removeItem('tempSignupCredentials');
            console.log('✅ Cleared temp signup credentials after login');
          } catch (clearError) {
            console.error('❌ Failed to clear temp credentials:', clearError);
          }

          Toast.show({
            type: 'success',
            text1: 'Login Successful',
            text2: `Welcome back${userData.firstName ? ", " + userData.firstName : ""}!`,
          });
          return true;
        } else {
          // Invalid response structure
          await apiService.clearTokens();
          Toast.show({
            type: 'error',
            text1: 'Login Failed',
            text2: 'Invalid server response. Please try again.',
          });
          return false;
        }
      } else {
        // Login failed
        await apiService.clearTokens();
        Toast.show({
          type: 'error',
          text1: 'Login Failed',
          text2: response.data?.message || response.data?.error || 'Invalid credentials or server error.',
        });
        return false;
      }
    } catch (error: any) {
      console.error('Login error:', error);

      // Clear any potentially invalid tokens
      await apiService.clearTokens();

      let errorMessage = 'An error occurred during login.';
      if (error.response?.status === 401) {
        errorMessage = 'Invalid email or password.';
      } else if (error.response?.status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      }

      Toast.show({
        type: 'error',
        text1: 'Login Failed',
        text2: errorMessage,
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyEmail = async (data: VerifyEmailRequest): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await apiService.verifyEmail(data);
      if (response.data?.success || response.data?.code === 200) {
        Toast.show({
          type: 'success',
          text1: 'Email Verified',
          text2: 'Your email has been successfully verified.',
        });
        return true;
      } else {
        Toast.show({
          type: 'error',
          text1: 'Verification Failed',
          text2: response.data.message || 'Invalid verification code.',
        });
        return false;
      }
    } catch (error: any) {
      console.error('Email verification error:', error);
      const errorMessage = error.message || 'An error occurred during email verification.';
      Toast.show({
        type: 'error',
        text1: 'Verification Failed',
        text2: errorMessage,
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const forgotPassword = async (data: ForgotPasswordRequest): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await apiService.forgotPassword(data);
      if (response.data?.success || response.data?.code === 200) {
        Toast.show({
          type: 'success',
          text1: 'Reset Code Sent',
          text2: 'Please check your email for the reset code.',
        });
        return true;
      } else {
        Toast.show({
          type: 'error',
          text1: 'Failed to Send Reset Code',
          text2: response.data.message || 'An error occurred.',
        });
        return false;
      }
    } catch (error: any) {
      console.error('Forgot password error:', error);
      const errorMessage = error.message || 'An error occurred while sending reset code.';
      Toast.show({
        type: 'error',
        text1: 'Failed to Send Reset Code',
        text2: errorMessage,
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (data: ResetPasswordRequest): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await apiService.resetPassword(data);
      if (response.data?.success || response.data?.code === 200) {
        Toast.show({
          type: 'success',
          text1: 'Password Reset Successful',
          text2: 'Your password has been successfully reset.',
        });
        return true;
      } else {
        Toast.show({
          type: 'error',
          text1: 'Password Reset Failed',
          text2: response.data.message || 'Invalid verification code.',
        });
        return false;
      }
    } catch (error: any) {
      console.error('Reset password error:', error);
      const errorMessage = error.message || 'An error occurred during password reset.';
      Toast.show({
        type: 'error',
        text1: 'Password Reset Failed',
        text2: errorMessage,
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const clearSession = async (): Promise<void> => {
    try {
      setSessionExpired(true);
      await apiService.clearTokens();
      await AsyncStorage.multiRemove([
        'tempSignupCredentials',
        'has_seen_welcome',
        'user_preferences'
      ]);
      setUser(null);
      console.log('Session cleared due to expiry');
    } catch (error) {
      console.error('Error clearing session:', error);
      // Force state reset even if clearing fails
      setUser(null);
      setSessionExpired(true);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setIsLoading(true);

      // Try to logout from server first
      try {
        await apiService.logout();
      } catch (serverError) {
        console.error('Server logout failed:', serverError);
        // Continue with local logout even if server logout fails
      }

      // Clear all local auth data
      await apiService.clearTokens();
      await AsyncStorage.multiRemove([
        'tempSignupCredentials',
        'has_seen_welcome',
        'user_preferences'
      ]);

      setUser(null);
      setSessionExpired(false);

      Toast.show({
        type: 'info',
        text1: 'Logged Out',
        text2: 'You have been successfully logged out.',
      });
    } catch (error) {
      console.error('Logout error:', error);

      // Even if logout fails, clear local data to ensure user can't access protected content
      try {
        await apiService.clearTokens();
        await AsyncStorage.multiRemove([
          'tempSignupCredentials',
          'has_seen_welcome',
          'user_preferences'
        ]);
        setUser(null);
        setSessionExpired(false);
      } catch (clearError) {
        console.error('Failed to clear local data during logout:', clearError);
      }

      Toast.show({
        type: 'info',
        text1: 'Logged Out',
        text2: 'You have been logged out locally.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    sessionExpired,
    register,
    login,
    verifyEmail,
    forgotPassword,
    resetPassword,
    logout,
    checkAuthState,
    clearSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
