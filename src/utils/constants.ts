// API Configuration
export const API_CONFIG = {
  BASE_URL: 'http://192.168.18.37:5244/api/v1/auth',
  TIMEOUT: 10000,
};

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_DATA: 'user_data',
};

// App Configuration
export const APP_CONFIG = {
  NAME: 'Baadi',
  VERSION: '1.0.0',
};

// Validation Constants
export const VALIDATION = {
  MIN_PASSWORD_LENGTH: 6,
  MAX_POST_LENGTH: 500,
  MAX_VERIFICATION_CODE_LENGTH: 10,
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  EMAIL_NOT_VERIFIED: 'Please verify your email before signing in.',
  TOKEN_EXPIRED: 'Your session has expired. Please sign in again.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  REGISTRATION_SUCCESS: 'Registration successful! Please check your email for verification.',
  LOGIN_SUCCESS: 'Welcome back!',
  EMAIL_VERIFIED: 'Email verified successfully!',
  PASSWORD_RESET: 'Password reset successfully!',
  LOGOUT_SUCCESS: 'Logged out successfully!',
};
