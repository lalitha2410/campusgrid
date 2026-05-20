import axios from 'axios';
const api = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000' });
export const buildingsAPI = {
  getAll: () => api.get('/api/buildings'),
  getById: (id) => api.get(`/api/buildings/${id}`),
  getSummary: () => api.get('/api/buildings/summary'),
  getReadings: (id, limit = 50) => api.get(`/api/buildings/${id}/readings?limit=${limit}`),
};
export const alertsAPI = {
  getActive: () => api.get('/api/alerts/active'),
  resolve: (id) => api.post(`/api/alerts/${id}/resolve`),
};
export const reportsAPI = {
  generateDaily: (date) => api.post('/api/reports/daily', { date }),
  generateBuilding: (id) => api.post(`/api/reports/building/${id}`),
};
