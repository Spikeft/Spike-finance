import { STORAGE_KEY } from '@/constants/storage-keys';
import { URLS } from '@/constants/urls';
import { useActiveUserState } from '@/states/active-user-state';
import { ServerResponse } from '@spike/shared';
import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import * as SecureStore from 'expo-secure-store';

type AuthTokenGetter = () => string | null | Promise<string | null>;
type UnauthorizedHandler = (error: AxiosError) => void | Promise<void>;
type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

let getAuthToken: AuthTokenGetter | null = () =>
  SecureStore.getItem(STORAGE_KEY.TOKEN);
let onUnauthorized: UnauthorizedHandler | null = null;
let refreshTokenPromise: Promise<string> | null = null;

export function setAuthTokenGetter(getter: AuthTokenGetter | null): void {
  getAuthToken = getter;
}

export function setUnauthorizedHandler(
  handler: UnauthorizedHandler | null,
): void {
  onUnauthorized = handler;
}

const DEFAULT_API_URL = 'https://spike-finance-api.up.railway.app/api';

async function clearAuthSession(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(STORAGE_KEY.TOKEN).catch(() => {}),
    SecureStore.deleteItemAsync(STORAGE_KEY.REFRESH_TOKEN).catch(() => {}),
    SecureStore.deleteItemAsync(STORAGE_KEY.SESSION_ID).catch(() => {}),
  ]);
  useActiveUserState.getState().clearUser();
}

async function refreshAccessToken(refreshToken: string): Promise<string> {
  if (!refreshTokenPromise) {
    refreshTokenPromise = (async () => {
      const baseUrl = (
        process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL
      ).replace(/\/+$/, '');

      const response = await axios.post<
        ServerResponse<{
          accessToken: string;
          refreshToken: string;
          expiresIn?: number;
          sessionId?: string;
        }>
      >(
        `${baseUrl}${URLS.auth.refresh_token}`,
        { refreshToken },
        {
          timeout: 15_000,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        },
      );

      const tokens = response.data?.data;
      if (!tokens?.accessToken) {
        throw new Error('Failed to refresh access token');
      }

      SecureStore.setItem(STORAGE_KEY.TOKEN, tokens.accessToken);
      if (tokens.refreshToken) {
        SecureStore.setItem(STORAGE_KEY.REFRESH_TOKEN, tokens.refreshToken);
      }
      if (tokens.sessionId) {
        SecureStore.setItem(STORAGE_KEY.SESSION_ID, tokens.sessionId);
      }

      return tokens.accessToken;
    })().finally(() => {
      refreshTokenPromise = null;
    });
  }

  return refreshTokenPromise;
}

export const httpService: AxiosInstance = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

httpService.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (getAuthToken) {
      const token = await getAuthToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

httpService.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const requestUrl = originalRequest?.url ?? '';
    const isRefreshRequest = requestUrl.includes(URLS.auth.refresh_token);

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isRefreshRequest
    ) {
      const refreshToken = SecureStore.getItem(STORAGE_KEY.REFRESH_TOKEN);

      if (refreshToken) {
        originalRequest._retry = true;
        try {
          const newAccessToken = await refreshAccessToken(refreshToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return httpService(originalRequest);
        } catch (refreshError) {
          await clearAuthSession();
          if (onUnauthorized) {
            await onUnauthorized(error);
          }
          return Promise.reject(
            (refreshError as AxiosError)?.response?.data ??
              (error?.response?.data as ServerResponse<any>) ??
              refreshError,
          );
        }
      } else {
        await clearAuthSession();
        if (onUnauthorized) {
          await onUnauthorized(error);
        }
      }
    }

    return Promise.reject(error?.response?.data as ServerResponse<any>);
  },
);

export default httpService;
