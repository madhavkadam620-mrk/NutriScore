import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

// In-memory access token storage
let currentAccessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export const setMemoryAccessToken = (token: string | null) => {
  currentAccessToken = token;
};

export const getMemoryAccessToken = (): string | null => {
  return currentAccessToken;
};

export const notifyAuthExpired = () => {
  setMemoryAccessToken(null);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('nutriscan:auth-expired'));
  }
};

export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true, // Enables browser to send and receive HttpOnly cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach access token to outgoing requests
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (currentAccessToken && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${currentAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Catch 401 and perform silent token refresh + retry transient GET failures
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
      _retryCount?: number;
    };

    if (!originalRequest) {
      return Promise.reject(error);
    }

    // 1. If 401 Unauthorized and not already retried and not the refresh/login endpoint itself
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/refresh') &&
      !originalRequest.url?.includes('/auth/login')
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = api
            .post('/auth/refresh')
            .then((res) => {
              const newToken = res.data.access_token;
              setMemoryAccessToken(newToken);
              return newToken;
            })
            .catch(() => {
              notifyAuthExpired();
              return null;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newToken = await refreshPromise;
        if (newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        } else {
          notifyAuthExpired();
        }
      } catch (err) {
        notifyAuthExpired();
        return Promise.reject(err);
      }
    }

    // 2. Safe, single retry for idempotent GET requests on transient network/gateway errors
    const isIdempotentGet = (originalRequest.method || 'get').toLowerCase() === 'get';
    const isTransientError =
      !error.response || // Network connection drop or timeout
      [502, 503, 504].includes(error.response.status);

    if (isIdempotentGet && isTransientError && (!originalRequest._retryCount || originalRequest._retryCount < 1)) {
      originalRequest._retryCount = (originalRequest._retryCount || 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, 500));
      return api(originalRequest);
    }

    return Promise.reject(error);
  }
);

/**
 * Standard utility to extract meaningful, human-friendly error messages from backend responses.
 */
export function getApiErrorMessage(err: unknown, fallback: string = 'An unexpected error occurred.'): string {
  if (err && typeof err === 'object') {
    if ('response' in err) {
      const resp = (err as AxiosError<{ detail?: string | Array<{ msg?: string }>; message?: string }>).response;
      if (resp?.data) {
        if (typeof resp.data.detail === 'string') return resp.data.detail;
        if (Array.isArray(resp.data.detail) && resp.data.detail[0]?.msg) return resp.data.detail[0].msg;
        if (typeof resp.data.message === 'string') return resp.data.message;
      }
      if (resp?.status === 404) return 'The requested resource was not found.';
      if (resp?.status === 504) return 'The request timed out. Please try again.';
      if (resp?.status === 502 || resp?.status === 503) return 'Service temporarily unavailable. Please retry in a moment.';
    }
    if ('message' in err && typeof (err as Error).message === 'string') {
      const msg = (err as Error).message;
      if (msg.includes('Network Error')) return 'Network connection failed. Please check your internet connection.';
      if (msg.includes('timeout')) return 'Request timed out. Please try again.';
      return msg;
    }
  }
  return fallback;
}
