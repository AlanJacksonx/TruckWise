import axios from 'axios';

const defaultOrigin =
  typeof window !== 'undefined' && window.location.hostname
    ? `http://${window.location.hostname}:3000`
    : 'http://localhost:3000';

export const API_URL = import.meta.env.VITE_API_URL || `${defaultOrigin}/api`;
export const AUTH_URL = import.meta.env.VITE_AUTH_URL || `${defaultOrigin}/auth`;

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

export const setAuthToken = (token: string | null) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('adminToken', token);
  } else {
    delete api.defaults.headers.common['Authorization'];
    localStorage.removeItem('adminToken');
  }
};
