// API Configuration
import { getApiBaseUrl } from '../config/env';

export const API_BASE_URL = getApiBaseUrl();

// Debug helper to check current API URL
export const getCurrentApiUrl = () => {
  console.log('Current API Base URL:', API_BASE_URL);
  return API_BASE_URL;
};

// API Endpoints
// Updated to match backend controllers
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/Auth/login',
    REGISTER: '/Auth/register',
    LOGOUT: '/Auth/logout',
    REFRESH_TOKEN: '/Auth/refresh-token',
    VERIFY_EMAIL: '/Auth/verify-email',
    FORGOT_PASSWORD: '/Auth/forgot-password',
    RESET_PASSWORD: '/Auth/reset-password',
  },
  POSTS: {
    CREATE: '/posts',
    GET_BY_ID: (id: number) => `/posts/${id}`,
    GET_ALL: '/posts/all',
    GET_LOST: '/posts/lost',
    GET_BY_USER: (username: string) => `/posts/user/${username}`,
    UPDATE: (id: number) => `/posts/${id}`,
    DELETE: (id: number) => `/posts/${id}`,
    TOGGLE_LIKE: (id: number) => `/actions/${id}/like`,
    GET_COMMENTS: (postId: number) => `/actions/${postId}/comments`,
    ADD_COMMENT: (postId: number) => `/actions/${postId}/comments`,
    REQUEST_ITEM: (id: number) => `/actions/${id}/request`,
  },
  REPORTS: {
    CREATE: '/reports',
    GET_ALL: '/reports',
    GET_BY_ID: (id: number) => `/reports/${id}`,
    UPDATE: (id: number) => `/reports/${id}`,
    DELETE: (id: number) => `/reports/${id}`,
  },
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  USER_DATA: 'userData',
} as const;
