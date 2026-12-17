import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5002/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('rentnest-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && localStorage.getItem('rentnest-token')) {
    localStorage.removeItem('rentnest-token');
    window.dispatchEvent(new Event('rentnest:session-expired'));
  }
  return Promise.reject(error);
});

export function errorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong.';
}

export function imageUrl(path) {
  if (!path) return '';
  return path.startsWith('http') ? path : `${(import.meta.env.VITE_API_URL || 'http://localhost:5002/api').replace(/\/api$/, '')}${path}`;
}

export default api;
