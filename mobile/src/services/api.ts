export const API_URL = 'http://192.168.0.116:3000/api';
export const AUTH_URL = 'http://192.168.0.116:3000/auth';

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  try {
    const url = endpoint.startsWith('http') ? endpoint : `${endpoint.startsWith('/auth') ? AUTH_URL : API_URL}${endpoint.replace('/auth', '')}`;
    
    let headers: any = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (options.body instanceof FormData) {
      delete headers['Content-Type'];
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const text = await response.text();
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error(`API Fetch Error [${endpoint}]:`, error);
    throw error;
  }
};
