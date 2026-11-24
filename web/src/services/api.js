import axios from 'axios';
import { Capacitor } from '@capacitor/core';

// Candidate IP addresses for local network connectivity
// 192.168.137.1 = Windows Mobile Hotspot default IP (stays fixed anywhere!)
// 192.168.0.181 = Home Wi-Fi Router IP
// 10.0.2.2      = Android Studio Emulator virtual IP
const CANDIDATE_HOSTS = [
  '192.168.137.1',
  '192.168.0.181',
  '10.0.2.2'
];

const getInitialBaseUrl = () => {
  if (Capacitor.isNativePlatform()) {
    const customHost = localStorage.getItem('powerpulse_server_ip');
    if (customHost) {
      return customHost.startsWith('http') ? customHost : `http://${customHost}:5000/api`;
    }
    const cachedHost = localStorage.getItem('powerpulse_working_host');
    if (cachedHost) {
      return `http://${cachedHost}:5000/api`;
    }
    // Default to Mobile Hotspot IP
    return 'http://192.168.137.1:5000/api';
  }
  return (
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD
      ? 'https://powerpulse-api-j8oc.onrender.com/api'
      : 'http://localhost:5000/api')
  );
};

const API_BASE_URL = getInitialBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Auto-detect reachable local host on native mobile launch
if (Capacitor.isNativePlatform() && !localStorage.getItem('powerpulse_server_ip')) {
  (async () => {
    for (const host of CANDIDATE_HOSTS) {
      try {
        const controller = new AbortController();
        const tid = setTimeout(() => controller.abort(), 1200);
        const res = await fetch(`http://${host}:5000/api/health`, { 
          signal: controller.signal,
          cache: 'no-store'
        });
        clearTimeout(tid);
        if (res.ok) {
          api.defaults.baseURL = `http://${host}:5000/api`;
          localStorage.setItem('powerpulse_working_host', host);
          break;
        }
      } catch (e) {
        // Continue probing next host
      }
    }
  })();
}

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// 1. Interceptor to inject JWT Bearer Access Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('powerpulse_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// 2. Interceptor for self-healing network fallback & token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Self-healing: If network failed on native mobile, auto-switch to another working candidate host
    if (
      Capacitor.isNativePlatform() && 
      (!error.response || error.code === 'ERR_NETWORK') && 
      !originalRequest._networkRetry &&
      !localStorage.getItem('powerpulse_server_ip')
    ) {
      originalRequest._networkRetry = true;
      for (const host of CANDIDATE_HOSTS) {
        if (!api.defaults.baseURL.includes(host)) {
          try {
            const controller = new AbortController();
            const tid = setTimeout(() => controller.abort(), 1200);
            const check = await fetch(`http://${host}:5000/api/health`, { 
              signal: controller.signal,
              cache: 'no-store' 
            });
            clearTimeout(tid);
            if (check.ok) {
              const newBase = `http://${host}:5000/api`;
              api.defaults.baseURL = newBase;
              localStorage.setItem('powerpulse_working_host', host);
              originalRequest.baseURL = newBase;
              return api(originalRequest);
            }
          } catch (e) {
            // Next
          }
        }
      }
    }

    // Token Refresh logic for 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (originalRequest.url.includes('/auth/login') || originalRequest.url.includes('/auth/refresh')) {
        return Promise.reject(error);
      }

      const refreshToken = localStorage.getItem('powerpulse_refresh_token');
      if (!refreshToken) {
        localStorage.removeItem('powerpulse_token');
        localStorage.removeItem('powerpulse_user');
        window.location.href = '/login';
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(`${api.defaults.baseURL}/auth/refresh`, {
          refreshToken
        });

        const { token: newToken, refreshToken: newRefreshToken } = res.data;
        localStorage.setItem('powerpulse_token', newToken);
        if (newRefreshToken) {
          localStorage.setItem('powerpulse_refresh_token', newRefreshToken);
        }

        api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
        processQueue(null, newToken);
        return api(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        localStorage.removeItem('powerpulse_token');
        localStorage.removeItem('powerpulse_refresh_token');
        localStorage.removeItem('powerpulse_user');
        window.location.href = '/login';
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
