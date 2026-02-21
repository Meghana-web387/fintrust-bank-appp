import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fintrust_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
        localStorage.removeItem('fintrust_token');
        localStorage.removeItem('fintrust_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  getProfile: () => api.get('/auth/profile'),
};

export const accountAPI = {
  getAccount: () => api.get('/account'),
  getBalance: () => api.get('/account/balance'),
};

export const transactionAPI = {
  transfer: (data) => api.post('/transactions/transfer', data),
  getTransactions: (params) => api.get('/transactions', { params }),
};

export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  getAccounts: () => api.get('/admin/accounts'),
  getTransactions: (params) => api.get('/admin/transactions', { params }),
  freezeAccount: (id) => api.put(`/admin/accounts/${id}/freeze`),
  unfreezeAccount: (id) => api.put(`/admin/accounts/${id}/unfreeze`),
  deleteAccount: (id) => api.delete(`/admin/accounts/${id}`),
  getAnalytics: () => api.get('/admin/analytics'),
};

export default api;
