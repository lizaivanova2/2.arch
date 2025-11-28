import axios from 'axios';
import store from '../store';
import { updateAccessToken, logout } from '../store/userSlice';

const client = axios.create({
  headers: { 'Content-Type': 'application/json' },
});

const getTokens = () => JSON.parse(localStorage.getItem('sbbox_tokens') || 'null');

client.interceptors.request.use((config) => {
  const tokens = getTokens();
  if (tokens?.accessToken) {
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  }
  return config;
});

let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const tokens = getTokens();
          if (!tokens?.refreshToken) throw new Error('No refresh token');
          const { data } = await axios.post('/api/auth/refresh', { refreshToken: tokens.refreshToken });
          store.dispatch(updateAccessToken(data.accessToken));
          isRefreshing = false;
          onRefreshed(data.accessToken);
        } catch (refreshError) {
          isRefreshing = false;
          store.dispatch(logout());
          return Promise.reject(refreshError);
        }
      }

      return new Promise((resolve, reject) => {
        subscribeTokenRefresh((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(client(originalRequest));
        });
      });
    }
    return Promise.reject(error);
  }
);

export default client;

