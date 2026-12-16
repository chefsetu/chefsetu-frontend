import axios from 'axios';

const resolveApiBaseUrl = () => {
  const raw = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/^['"]|['"]$/g, '');
  // if (!raw) return 'https://chefsetu-backend.onrender.com/';

  if (!raw) return 'http://192.168.0.113:8080';

  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
  try {
    return new URL(withProtocol).origin;
  } catch {
    // return 'https://chefsetu-backend.onrender.com/';
     return 'http://192.168.0.113:8080';
  }
};

const API_BASE_URL = resolveApiBaseUrl();

const ACCESS_TOKEN_KEY = 'chefsetu_access_token';
const REFRESH_TOKEN_KEY = 'chefsetu_refresh_token';
const USER_KEY = 'chefsetu_user';

export const tokenStorage = {
  getAccessToken: () => localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  getUser: () => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setSession: ({ accessToken, refreshToken, user }) => {
    if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clearSession: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = tokenStorage.getAccessToken();
    if (token && !config._skipAuth) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, newAccessToken = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(newAccessToken);
    }
  });
  failedQueue = [];
};

const isPublicGetEndpoint = (config) => {
  if (config?.method?.toLowerCase() !== 'get') return false;
  const url = config.url || '';
  return url.startsWith('/api/v1/jobs') || url.startsWith('/api/v1/companies');
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    const isAuthRoute =
      originalRequest?.url?.includes('/api/v1/auth/login') ||
      originalRequest?.url?.includes('/api/v1/auth/refresh') ||
      originalRequest?.url?.includes('/api/v1/auth/register');

    if (status === 401 && !originalRequest?._retry && !isAuthRoute) {
      const storedRefreshToken = tokenStorage.getRefreshToken();

      if (!storedRefreshToken) {
        tokenStorage.clearSession();
        if (isPublicGetEndpoint(originalRequest)) {
          originalRequest._retry = true;
          originalRequest._skipAuth = true;
          delete originalRequest.headers.Authorization;
          return apiClient(originalRequest);
        }
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshResponse = await axios.post(
          `${API_BASE_URL}/api/v1/auth/refresh`,
          { refreshToken: storedRefreshToken },
          { headers: { 'Content-Type': 'application/json' } }
        );

        const authData = refreshResponse.data?.data;
        if (!authData?.accessToken) {
          throw new Error('Invalid refresh response');
        }

        tokenStorage.setSession({
          accessToken: authData.accessToken,
          refreshToken: authData.refreshToken,
          user: authData.user,
        });

        processQueue(null, authData.accessToken);
        originalRequest.headers.Authorization = `Bearer ${authData.accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        tokenStorage.clearSession();
        window.dispatchEvent(new Event('chefsetu-session-expired'));

        if (isPublicGetEndpoint(originalRequest)) {
          originalRequest._skipAuth = true;
          delete originalRequest.headers.Authorization;
          return apiClient(originalRequest);
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;