import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosHeaders } from 'axios';
import * as SecureStore from 'expo-secure-store';

import { getApiHost } from '../config/env';

// Simplified backend URL config
const BASE_URL = getApiHost();

// Auth types
interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  username: string;
}

interface VerifyEmailRequest {
  verificationCode: string; // Backend expects verification code, not email + token
}

interface ForgotPasswordRequest {
  email: string;
}

interface ResetPasswordRequest {
  verificationCode: string;
  newPassword: string;
  confirmPassword: string;
}

interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface RefreshTokenRequest {
  refreshToken: string;
}

interface CreatePostRequest {
  title: string;
  description: string;
  category: string;
  location: string;
  status: string;
  dateLostOrFound?: string;
  images?: any[]; // Changed from File[] to any[] for React Native compatibility
}

interface UpdatePostRequest {
  title?: string;
  description?: string;
  category?: string;
  location?: string;
  status?: string;
  dateLostOrFound?: string;
}

interface CreateCommentRequest {
  content: string;
}

interface CreateReportRequest {
  reason: string;
  description?: string;
  targetUserId?: number;
  targetPostId?: number;
}

// Backend standard envelope shape
interface ApiEnvelope<T = any> {
  success?: boolean;
  code?: number;
  message: string;
  data?: T | null;
  error?: string;
}

// Auth payload interface
interface AuthPayload {
  token: string;
  refreshToken: string;
  user: BackendUser;
  expiresAt: string;
}

// User types from backend
interface BackendUser {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  profileThumbnailUrl?: string;
  city?: string;
  phoneNumber?: string;
  gender?: string;
  isVerified?: boolean;
  accountStatus?: string;
  isBanned?: boolean;
  isBlueTick?: boolean;
  totalItemsPosted?: number;
  totalItemsFound?: number;
  totalItemsReturned?: number;
  helpfulnessScore?: number;
  createdAt?: string;
  lastActive?: string;
  bio?: string;
  isPrivate?: boolean;
}

interface BackendPost {
  id: number;
  title: string;
  description: string;
  location: string;
  category: string;
  status: string;
  dateLostOrFound?: string;
  createdAt: string;
  updatedAt?: string;
  userId: number;
  userName?: string;
  userProfileImage?: string;
  isVerified?: boolean;
  isBlueTick?: boolean;
  isGreyTick?: boolean;
  likeCount: number;
  commentCount: number;
  requestCount: number;
  isLikedByCurrentUser?: boolean;
  isRequestedByCurrentUser?: boolean;
  images?: Array<{
    id: number;
    url: string;
    thumbnailUrl: string;
    isPrimary: boolean;
  }>;
  comments?: Array<{
    content: string;
    createdAt: string;
    updatedAt?: string;
    userId: number;
    username: string;
    userProfileImageUrl?: string;
  }>;
}

interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  city?: string;
  phoneNumber?: string;
  bio?: string;
  profileImage?: any; // Changed from any to be more explicit for React Native
}

interface ItemQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  status?: string;
  search?: string;
  location?: string;
}

class ApiService {
  private api: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value?: any) => void;
    reject: (error?: any) => void;
  }> = [];

  constructor() {
    this.api = axios.create({
      baseURL: BASE_URL,
      timeout: 30000, // Increased timeout
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Add request logging in development
    if (__DEV__) {
      this.api.interceptors.request.use((config) => {
        try {
          console.log('🚀 API Request:', config.method?.toUpperCase(), config.url);
          if (config.method?.toLowerCase() === 'get' && config.params) {
            console.log('📦 Request Params:', config.params);
          } else if (config.data) {
            console.log('📦 Request Data:', config.data);
          }
          console.log('🌐 Base URL:', config.baseURL);
          return config;
        } catch (error) {
          console.error('Error in request logging interceptor:', error);
          return config;
        }
      });

      this.api.interceptors.response.use(
        (response) => {
          try {
            console.log('✅ API Response:', response.status, response.config.url);
            return response;
          } catch (error) {
            console.error('Error in response logging interceptor:', error);
            return response;
          }
        },
        (error) => {
          try {
            console.log('❌ API Error:', error.message);
            console.log('🔗 URL:', error.config?.url);
            console.log('📊 Status:', error.response?.status);
            console.log('📋 Response Data:', error.response?.data);
            return Promise.reject(error);
          } catch (logError) {
            console.error('Error in error logging interceptor:', logError);
            return Promise.reject(error);
          }
        }
      );
    }

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      async (config) => {
        try {
          const token = await this.getToken();
          if (token) {
            // Ensure headers object is not frozen before modifying
            if (Object.isFrozen(config.headers)) {
              console.warn('⚠️ Headers object is frozen, using set method');
              (config.headers as any).set('Authorization', `Bearer ${token}`);
            } else {
              config.headers.Authorization = `Bearer ${token}`;
            }
          }
          return config;
        } catch (error) {
          console.error('❌ Error in request interceptor:', error);
          return config;
        }
      },
      (error) => {
        console.error('❌ Request interceptor error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // If already refreshing, queue the request
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            }).then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return this.api(originalRequest);
            }).catch((err) => {
              return Promise.reject(err);
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const refreshToken = await this.getRefreshToken();
            if (refreshToken) {
              const response = await this.refreshToken({ refreshToken: refreshToken });
              const payload = response.data.data as AuthPayload | null;
              if (payload && payload.token && payload.refreshToken) {
                await this.setTokens(payload.token, payload.refreshToken);

                // Process the failed queue
                this.processQueue(null, payload.token);

                // Update original request with new token
                if (Object.isFrozen(originalRequest.headers)) {
                  console.warn('⚠️ Original request headers are frozen');
                  (originalRequest.headers as any).set('Authorization', `Bearer ${payload.token}`);
                } else {
                  originalRequest.headers.Authorization = `Bearer ${payload.token}`;
                }
                return this.api(originalRequest);
              } else {
                throw new Error('Invalid refresh token response - missing token data');
              }
            } else {
              // No refresh token, logout user
              await this.clearTokens();
              this.processQueue(new Error('No refresh token available'), null);
              throw error;
            }
          } catch (refreshError: any) {
            // Check if refresh token itself is expired/invalid
            if (refreshError.response?.status === 401) {
              console.log('Refresh token expired, clearing all auth data');
              await this.clearTokens();
              this.processQueue(new Error('Session expired - please login again'), null);
            } else {
              this.processQueue(refreshError, null);
              await this.clearTokens();
            }
            throw refreshError;
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private processQueue(error: any, token: string | null = null) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve(token);
      }
    });
    
    this.failedQueue = [];
  }

  // Token management methods
  private async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync('auth_token');
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  private async getRefreshToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync('refresh_token');
    } catch (error) {
      console.error('Error getting refresh token:', error);
      return null;
    }
  }

  private async setTokens(token: string, refreshToken: string): Promise<void> {
    try {
      await SecureStore.setItemAsync('auth_token', token);
      await SecureStore.setItemAsync('refresh_token', refreshToken);
    } catch (error) {
      console.error('Error setting tokens:', error);
      throw error;
    }
  }

  public async clearTokens(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync('auth_token');
      await SecureStore.deleteItemAsync('refresh_token');
      await SecureStore.deleteItemAsync('user_data');
    } catch (error) {
      console.error('Error clearing tokens:', error);
    }
  }

  // Auth API methods
  async login(data: LoginRequest): Promise<AxiosResponse<ApiEnvelope<AuthPayload>>> {
    const response = await this.api.post('/api/v1/Auth/login', data);
    const payload = response.data.data as AuthPayload | null;
    if (payload) {
      await this.setTokens(payload.token, payload.refreshToken);
      await SecureStore.setItemAsync('user_data', JSON.stringify(payload.user));
    }
    return response;
  }

  async register(data: RegisterRequest): Promise<AxiosResponse<ApiEnvelope<{ user: BackendUser; token: string; refreshToken: string; expiresAt: string }>>> {
    return this.api.post('/api/v1/Auth/register', data);
  }

  async verifyEmail(data: VerifyEmailRequest): Promise<AxiosResponse<ApiEnvelope<{ user: BackendUser; token: string; refreshToken: string; expiresAt: string }>>> {
    return this.api.post('/api/v1/Auth/verify-email', data);
  }

  async forgotPassword(data: ForgotPasswordRequest): Promise<AxiosResponse<ApiEnvelope<{ message: string }>>> {
    return this.api.post('/api/v1/Auth/forgot-password', data);
  }

  async resetPassword(data: ResetPasswordRequest): Promise<AxiosResponse<ApiEnvelope<{ message: string }>>> {
    return this.api.post('/api/v1/Auth/reset-password', data);
  }

  async logout(): Promise<AxiosResponse<ApiEnvelope>> {
    const response = await this.api.post('/api/v1/Auth/logout');
    await this.clearTokens();
    return response;
  }

  // User API methods
  async getUserProfile(userId: number): Promise<AxiosResponse<ApiEnvelope<BackendUser>>> {
    return this.api.get(`/User/${userId}`);
  }

  async updateProfile(userId: number, data: UpdateProfileRequest): Promise<AxiosResponse<ApiEnvelope>> {
    const formData = new FormData();
    if (data.firstName) formData.append('FirstName', data.firstName);
    if (data.lastName) formData.append('LastName', data.lastName);
    if (data.city) formData.append('City', data.city);
    if (data.phoneNumber) formData.append('PhoneNumber', data.phoneNumber);
    if (data.bio) formData.append('Bio', data.bio);
    if (data.profileImage) formData.append('ProfileImage', data.profileImage);

    return this.api.put(`/User/update/${userId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  async changePassword(userId: number, data: ChangePasswordRequest): Promise<AxiosResponse<ApiEnvelope>> {
    return this.api.put(`/User/change-password/${userId}`, data);
  }

  // Posts API methods
  async refreshToken(data: RefreshTokenRequest): Promise<AxiosResponse<ApiEnvelope<AuthPayload>>> {
    return this.api.post('/api/v1/Auth/refresh-token', data);
  }

  async createPost(data: CreatePostRequest): Promise<AxiosResponse<ApiEnvelope<BackendPost>>> {
    return this.api.post('/api/Posts/create', data);
  }
  async getAllPosts(params?: ItemQueryParams): Promise<AxiosResponse<ApiEnvelope<{ data: BackendPost[]; page: number; limit: number; total?: number }>>> {
    return this.api.get('/api/Posts/all', { params });
  }

  async getPostsByUser(username: string, params?: { page?: number; limit?: number }): Promise<AxiosResponse<ApiEnvelope<{ data: BackendPost[]; page: number; limit: number; total: number }>>> {
    return this.api.get(`/api/Posts/user/${username}`, { params });
  }
  async getLostItems(params?: { page?: number; limit?: number }): Promise<AxiosResponse<ApiEnvelope<{ data: BackendPost[]; page: number; limit: number; total: number }>>> {
    return this.api.get('/api/Posts/lost', { params });
  }

  async updatePost(postId: number, data: UpdatePostRequest): Promise<AxiosResponse<ApiEnvelope>> {
    return this.api.put(`/api/Posts/${postId}`, data);
  }

  async toggleLike(postId: number): Promise<AxiosResponse<ApiEnvelope<{ isLiked: boolean }>>> {
    return this.api.post(`/api/Posts/${postId}/like`);
  }

  async requestItem(postId: number): Promise<AxiosResponse<ApiEnvelope<{ isRequested: boolean; message?: string }>>> {
    return this.api.post(`/api/Posts/${postId}/request`);
  }

  async addComment(postId: number, data: CreateCommentRequest): Promise<AxiosResponse<ApiEnvelope>> {
    return this.api.post(`/api/Posts/${postId}/comments`, data);
  }

  async getComments(postId: number): Promise<AxiosResponse<ApiEnvelope>> {
    return this.api.get(`/api/Posts/${postId}/comments`);
  }

  async getPost(postId: number): Promise<AxiosResponse<ApiEnvelope<BackendPost>>> {
    return this.api.get(`/api/Posts/${postId}`);
  }

  // Reports API methods
  async createReport(data: CreateReportRequest): Promise<AxiosResponse<ApiEnvelope>> {
    return this.api.post('/Reports', data);
  }

  async getReports(params?: { status?: string; reason?: string; severity?: string; page?: number; pageSize?: number }): Promise<AxiosResponse<ApiEnvelope>> {
    return this.api.get('/Reports', { params });
  }

  // Utility methods
  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return !!token;
  }

  async getUser(): Promise<any> {
    try {
      const userData = await SecureStore.getItemAsync('user_data');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }
}

// Frontend Item interface (matching HomeScreen)
export interface Item {
  id: number;
  title: string;
  description: string;
  location: string;
  category: string;
  status: 'Lost' | 'Found';
  dateLostOrFound: string;
  createdAt: string;
  userId: number;
  userName: string;
  userProfileImage: string;
  isVerified: boolean;
  isBlueTick: boolean;
  isGreyTick: boolean;
  likeCount: number;
  commentCount: number;
  requestCount: number;
  isLikedByCurrentUser: boolean;
  isRequestedByCurrentUser: boolean;
  images: Array<{
    id: number;
    url: string;
    thumbnailUrl: string;
    isPrimary: boolean;
  }>;
}

// Transform BackendPost to Item type for frontend use
export const transformPostToItem = (post: BackendPost): Item => {
  return {
    id: post.id,
    title: post.title,
    description: post.description,
    location: post.location,
    category: post.category,
    status: post.status as 'Lost' | 'Found',
    dateLostOrFound: post.dateLostOrFound || '',
    createdAt: post.createdAt,
    userId: post.userId,
    userName: post.userName || '',
    userProfileImage: post.userProfileImage || '',
    isVerified: post.isVerified || false,
    isBlueTick: post.isBlueTick || false,
    isGreyTick: post.isGreyTick || false,
    likeCount: post.likeCount,
    commentCount: post.commentCount,
    requestCount: post.requestCount,
    isLikedByCurrentUser: post.isLikedByCurrentUser || false,
    isRequestedByCurrentUser: post.isRequestedByCurrentUser || false,
    images: post.images || [],
  };
};


export const apiService = new ApiService();
// Export alias for backward compatibility
export const api = apiService;
export type {
  ApiEnvelope,
  AuthPayload,
  BackendUser,
  BackendPost,
  LoginRequest,
  RegisterRequest,
  RefreshTokenRequest,
  VerifyEmailRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  CreatePostRequest,
  UpdatePostRequest,
  UpdateProfileRequest,
  ChangePasswordRequest,
  CreateCommentRequest,
  CreateReportRequest,
  ItemQueryParams,
}
