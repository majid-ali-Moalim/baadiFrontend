import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../constants/api'


interface ApiResponse<T = any> {
  code?: number;
  status?: string;
  message: string;
  data: T;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface RefreshTokenRequest {
  refreshToken: string;
}

interface VerifyEmailRequest {
  verificationCode: string;
}

interface ForgotPasswordRequest {
  email: string;
}

interface ResetPasswordRequest {
  verificationCode: string;
  newPassword: string;
  confirmPassword: string;
}

interface User {
  id: number;
  username: string;
  email: string;
  isVerified?: boolean;
  firstName?: string;
  lastName?: string;
  role?: string;
  profileImageUrl?: string;
  lastLoginAt?: string;
}

// Item-related interfaces
interface ItemImageDto {
  id: number;
  url: string;
  thumbnailUrl?: string;
  isPrimary: boolean;
}

interface CreateCommentDto {
  content: string;
  itemId: number;
  parentCommentId?: number;
}

interface CommentDto {
  id: number;
  content: string;
  userId: number;
  userName: string;
  userProfileImage?: string;
  createdAt: string;
  itemId: number;
  parentCommentId?: number;
}

interface ItemRequestDto {
  id: number;
  itemId: number;
  userId: number;
  status: string;
  createdAt: string;
}

interface ItemResponseDto {
  id: number;
  title: string;
  description?: string;
  location: string;
  category: string;
  status: string;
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

  images: ItemImageDto[];
  comments?: CommentDto[];
  requests?: ItemRequestDto[];
}

interface CreateItemDto {
  title: string;
  description: string;
  location: string;
  category: string;
  status: string;
  dateLostOrFound?: string;
  username: string;
  images?: string[];
}

interface UpdateItemDto {
  title?: string;
  description?: string;
  location?: string;
  category?: string;
  status?: string;
  dateLostOrFound?: string;
  imagesToDelete?: number[];
  newImages?: string[];
}

interface ItemQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  status?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface AuthResponse {
  token: string;
  refreshToken: string;
  expiresAt: string;
  user: User;
}

class ApiService {
  private baseURL: string;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  private async getAuthHeaders(): Promise<HeadersInit> {
    const token = await AsyncStorage.getItem('accessToken');
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return headers;
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    console.log(`🚀 API Request: ${options.method || 'GET'} ${url}`);

    const config: RequestInit = {
      ...options,
      headers: {
        ...options.headers,
        ...(await this.getAuthHeaders()),
      },
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      console.log(`✅ API Response: ${response.status} for ${endpoint}`, data);

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`❌ API request failed for ${endpoint}:`, error);
      console.error(`🔗 Full URL: ${url}`);
      throw error;
    }
  }

  // Authentication endpoints
  async login(credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    return this.makeRequest<AuthResponse>('/Auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData: RegisterRequest): Promise<ApiResponse<any>> {
    return this.makeRequest<any>('/Auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async refreshToken(refreshTokenData: RefreshTokenRequest): Promise<ApiResponse<AuthResponse>> {
    return this.makeRequest<AuthResponse>('/Auth/refresh-token', {
      method: 'POST',
      body: JSON.stringify(refreshTokenData),
    });
  }

  async verifyEmail(verifyData: VerifyEmailRequest): Promise<ApiResponse<any>> {
    return this.makeRequest<any>('/Auth/verify-email', {
      method: 'POST',
      body: JSON.stringify(verifyData),
    });
  }

  async forgotPassword(emailData: ForgotPasswordRequest): Promise<ApiResponse<any>> {
    return this.makeRequest<any>('/Auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(emailData),
    });
  }

  async resetPassword(resetData: ResetPasswordRequest): Promise<ApiResponse<any>> {
    return this.makeRequest<any>('/Auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(resetData),
    });
  }

  async logout(): Promise<ApiResponse<any>> {
    return this.makeRequest<any>('/Auth/logout', {
      method: 'POST',
    });
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await this.getAccessToken();
      return !!token;
    } catch (error) {
      console.error('Error checking authentication status:', error);
      return false;
    }
  }

  async getUser(): Promise<User | null> {
    try {
      const response = await this.makeRequest<User>('/Auth/me', {
        method: 'GET',
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching user data:', error);
      // For network errors or server unavailability, don't throw
      // Just return null to indicate user data couldn't be fetched
      if (error.message?.includes('Network Error') || error.response?.status >= 500) {
        console.warn('Backend temporarily unavailable, returning null for user data');
        return null;
      }
      // For authentication errors, still throw to let AuthContext handle token clearing
      if (error.response?.status === 401) {
        throw error;
      }
      // For other errors, return null instead of throwing
      return null;
    }
  }

  // Item management endpoints
  async createItem(itemData: CreateItemDto): Promise<ApiResponse<any>> {
    return this.makeRequest<any>('/posts', {
      method: 'POST',
      body: JSON.stringify(itemData),
    });
  }

  async getItem(itemId: number): Promise<ApiResponse<ItemResponseDto>> {
    return this.makeRequest<ItemResponseDto>(`/posts/${itemId}`, {
      method: 'GET',
    });
  }

  async getAllItems(params?: ItemQueryParams): Promise<ApiResponse<ItemResponseDto[]>> {
    const queryString = params ? new URLSearchParams(params as any).toString() : '';
    const endpoint = `/posts/all${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest<ItemResponseDto[]>(endpoint, {
      method: 'GET',
    });
  }

  async getLostItems(params?: { page?: number; limit?: number }): Promise<ApiResponse<ItemResponseDto[]>> {
    const queryString = params ? new URLSearchParams(params as any).toString() : '';
    const endpoint = `/posts/lost${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest<ItemResponseDto[]>(endpoint, {
      method: 'GET',
    });
  }

  async getUserPosts(username: string, params?: { page?: number; limit?: number }): Promise<ApiResponse<ItemResponseDto[]>> {
    const queryString = params ? new URLSearchParams(params as any).toString() : '';
    const endpoint = `/posts/user/${username}${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest<ItemResponseDto[]>(endpoint, {
      method: 'GET',
    });
  }

  async updateItem(itemId: number, updateData: UpdateItemDto): Promise<ApiResponse<any>> {
    return this.makeRequest<any>(`/posts/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async deleteItem(itemId: number): Promise<ApiResponse<any>> {
    return this.makeRequest<any>(`/posts/${itemId}`, {
      method: 'DELETE',
    });
  }

  async toggleLike(itemId: number): Promise<ApiResponse<{ isLiked: boolean; totalLikes: number }>> {
    return this.makeRequest<{ isLiked: boolean; totalLikes: number }>(`/actions/${itemId}/like`, {
      method: 'POST',
    });
  }

  async addComment(createCommentData: CreateCommentDto): Promise<ApiResponse<CommentDto>> {
    return this.makeRequest<CommentDto>(`/actions/${createCommentData.itemId}/comments`, {
      method: 'POST',
      body: JSON.stringify(createCommentData),
    });
  }

  async getComments(postId: number): Promise<ApiResponse<CommentDto[]>> {
    return this.makeRequest<CommentDto[]>(`/actions/${postId}/comments`, {
      method: 'GET',
    });
  }

  async requestItem(itemId: number): Promise<ApiResponse<{ message: string; requestId: number }>> {
    return this.makeRequest<{ message: string; requestId: number }>(`/actions/${itemId}/request`, {
      method: 'POST',
    });
  }

  // Token management
  async storeTokens(accessToken: string, refreshToken: string): Promise<void> {
    try {
      await AsyncStorage.multiSet([
        ['accessToken', accessToken],
        ['refreshToken', refreshToken],
      ]);
    } catch (error) {
      console.error('Failed to store tokens:', error);
      throw error;
    }
  }

  async getAccessToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('accessToken');
    } catch (error) {
      console.error('Failed to get access token:', error);
      return null;
    }
  }

  async getRefreshToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('refreshToken');
    } catch (error) {
      console.error('Failed to get refresh token:', error);
      return null;
    }
  }

  async clearTokens(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
    } catch (error) {
      console.error('Failed to clear tokens:', error);
      throw error;
    }
  }

  // Auto refresh token logic
  async getValidAccessToken(): Promise<string | null> {
    const token = await this.getAccessToken();
    const refreshToken = await this.getRefreshToken();

    if (!token || !refreshToken) {
      return null;
    }

    // TODO: Implement token expiration check
    // For now, return the token and handle refresh on API errors
    return token;
  }
}

export const apiService = new ApiService();
export default apiService;
