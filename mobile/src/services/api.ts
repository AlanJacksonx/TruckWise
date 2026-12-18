import { Platform } from 'react-native';

const FALLBACK_LAN_IP = process.env.EXPO_PUBLIC_API_HOST || '10.251.8.248';

function resolveApiHost(): string {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.location?.hostname) {
      return window.location.hostname;
    }
    return 'localhost';
  }

  try {
    // Detecta dinamicamente o IP do servidor Expo em dispositivos físicos/emuladores
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Constants = require('expo-constants').default;
    const hostUri: string | undefined =
      Constants?.expoConfig?.hostUri ||
      Constants?.manifest2?.extra?.expoGo?.debuggerHost ||
      Constants?.manifest?.debuggerHost;

    if (hostUri) {
      const host = hostUri.split(':')[0];
      if (host && host !== 'localhost' && host !== '127.0.0.1') {
        return host;
      }
    }
  } catch {
    // Usa fallback LAN IP
  }

  return FALLBACK_LAN_IP;
}

const API_HOST = resolveApiHost();
export const API_BASE_URL = `http://${API_HOST}:3000`;
export const API_URL = `${API_BASE_URL}/api`;
export const AUTH_URL = `${API_BASE_URL}/auth`;

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  try {
    const url = endpoint.startsWith('http')
      ? endpoint
      : `${endpoint.startsWith('/auth') ? AUTH_URL : API_URL}${endpoint.replace(/^\/auth/, '')}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    if (options.body instanceof FormData) {
      delete headers['Content-Type'];
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    const text = await response.text();
    let parsed: any = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }

    if (!response.ok) {
      const msg = parsed?.message || parsed?.error || `API error: ${response.status}`;
      throw new Error(msg);
    }

    return parsed;
  } catch (error) {
    console.error(`API Fetch Error [${endpoint}]:`, error);
    throw error;
  }
};
