import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 45000,
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for unified error formatting
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized on protected route, clean token
      if (window.location.pathname.startsWith('/dashboard') || 
          window.location.pathname.startsWith('/profile')) {
        // Optional redirect or token reset
      }
    }
    const message = error.response?.data?.detail || error.message || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

// Centralized API Service methods
export const authAPI = {
  register: (data) => api.post('/auth/register', data).then((res) => res.data),
  login: (data) => api.post('/auth/login', data).then((res) => res.data),
  logout: () => api.post('/auth/logout').then((res) => res.data),
  getProfile: () => api.get('/auth/profile').then((res) => res.data),
  updateProfile: (data) => api.put('/auth/profile', data).then((res) => res.data),
};

export const analysisAPI = {
  analyzeText: (data) => api.post('/analyze/text', data).then((res) => res.data),
  analyzeUrl: (data) => api.post('/analyze/url', data).then((res) => res.data),
  analyzeImage: (formData) =>
    api.post('/analyze/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data),
  analyzeVideo: (formData) =>
    api.post('/analyze/video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data),
  getVideoStatus: (taskId) =>
    api.get(`/analyze/video/${taskId}/status`).then((res) => res.data),
};

export const factCheckAPI = {
  verifyClaim: (data) => api.post('/fact-check', data).then((res) => res.data),
};

export const historyAPI = {
  getAll: (params) => api.get('/history', { params }).then((res) => res.data),
  getById: (id) => api.get(`/history/${id}`).then((res) => res.data),
  deleteById: (id) => api.delete(`/history/${id}`).then((res) => res.data),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats').then((res) => res.data),
  getRecent: () => api.get('/dashboard/recent').then((res) => res.data),
};

export const newsAPI = {
  getNews: (params) => api.get('/news', { params }).then((res) => res.data),
  getById: (id) => api.get(`/news/${id}`).then((res) => res.data),
  verifyNews: (data) => api.post('/news/verify', data).then((res) => res.data),
  seedNews: () => api.post('/news/seed').then((res) => res.data),
  syncLiveWire: () => api.post('/news/sync-live').then((res) => res.data),
};

export default api;
