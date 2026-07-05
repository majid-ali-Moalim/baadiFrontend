import { Platform } from 'react-native';

const API_PREFIX = '/api/v1';
const DEFAULT_ANDROID_DEV = 'http://192.168.15.102:5250';
const DEFAULT_IOS_DEV = 'http://localhost:5250';
const DEFAULT_PROD = 'https://your-production-domain.com';

const normalizeBase = (value: string) => value.replace(/\/+$/, '');

const getFallbackHost = () => {
  const host = __DEV__
    ? Platform.OS === 'android'
      ? DEFAULT_ANDROID_DEV
      : DEFAULT_IOS_DEV
    : DEFAULT_PROD;
  return normalizeBase(host);
};

const getEnvHost = () => {
  const envValue = process.env.EXPO_PUBLIC_API_URL?.trim();
  return envValue ? normalizeBase(envValue) : null;
};

export const getApiHost = () => {
  return getEnvHost() ?? getFallbackHost();
};

export const getApiBaseUrl = () => `${getApiHost()}${API_PREFIX}`;

export { API_PREFIX };

