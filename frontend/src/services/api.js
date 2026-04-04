import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  getUser: (userId) => api.get(`/auth/user/${userId}`),
};

export const policyAPI = {
  getRiskPremium: () => api.get('/policy/risk-premium'),
  createPolicy: (policyData) => api.post('/policy/create-policy', policyData),
  getUserPolicy: (userId) => api.get(`/policy/policy/${userId}`),
};

export const claimAPI = {
  getWeather: () => api.get('/claim/weather'),
  processAutoClaim: (claimData) => api.post('/claim/auto-claim', claimData),
  getUserClaims: (userId) => api.get(`/claim/claims/${userId}`),
  createClaim: (claimData) => api.post('/claim/create', claimData),
  updateClaimStatus: (claimId, status) => api.put(`/claim/${claimId}/status`, { status }),
};

export const weatherAPI = {
  getWeather: (city) => api.get(`/weather/${city}`),
  getWeatherRisk: (city) => api.get(`/weather/${city}`),
};

export default api;