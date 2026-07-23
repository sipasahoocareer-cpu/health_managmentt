import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle auth errors globally
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
};

// Health Metrics
export const metricsAPI = {
  getAll: (params) => api.get('/metrics', { params }),
  getLatest: () => api.get('/metrics/latest'),
  getStats: (params) => api.get('/metrics/stats/summary', { params }),
  create: (data) => api.post('/metrics', data),
  update: (id, data) => api.put(`/metrics/${id}`, data),
  delete: (id) => api.delete(`/metrics/${id}`),
};

// Appointments
export const appointmentsAPI = {
  getAll: (params) => api.get('/appointments', { params }),
  getUpcoming: () => api.get('/appointments/upcoming'),
  getToday: () => api.get('/appointments/today'),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  delete: (id) => api.delete(`/appointments/${id}`),
};

// Medications
export const medicationsAPI = {
  getAll: (params) => api.get('/medications', { params }),
  create: (data) => api.post('/medications', data),
  update: (id, data) => api.put(`/medications/${id}`, data),
  delete: (id) => api.delete(`/medications/${id}`),
};

// Medical Records
export const recordsAPI = {
  getAll: (params) => api.get('/records', { params }),
  create: (data) => api.post('/records', data),
  update: (id, data) => api.put(`/records/${id}`, data),
  delete: (id) => api.delete(`/records/${id}`),
};

// Diet
export const dietAPI = {
  getAll: (params) => api.get('/diet', { params }),
  getSummary: (date) => api.get(`/diet/summary/${date}`),
  create: (data) => api.post('/diet', data),
  update: (id, data) => api.put(`/diet/${id}`, data),
  delete: (id) => api.delete(`/diet/${id}`),
};

// Exercise
export const exerciseAPI = {
  getAll: (params) => api.get('/exercise', { params }),
  getStats: (params) => api.get('/exercise/stats', { params }),
  create: (data) => api.post('/exercise', data),
  update: (id, data) => api.put(`/exercise/${id}`, data),
  delete: (id) => api.delete(`/exercise/${id}`),
};

export default api;
