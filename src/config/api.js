import axios from 'axios';

// API base URL (server). Override with VITE_API_URL only for local dev.
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://apms-api.globpay.ai';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: false,
});

// Add token to requests if available (skip for login/register)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('merchant_token');
  const isPublic = config.url && (
    config.url.includes('/api/v1/login') ||
    config.url.includes('/api/v1/register')
  );

  if (token && !isPublic) {
    config.headers.Authorization = `Bearer ${token}`;
    if (config.params && config.params.token) {
      delete config.params.token;
    }
  }

  return config;
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Response Success:', {
      status: response.status,
      url: response.config.url
    });
    return response;
  },
  (error) => {
    console.error('API Error:', {
      status: error.response?.status,
      url: error.config?.url,
      message: error.message
    });
    return Promise.reject(error);
  }
);

export default api;
export { API_BASE_URL };

