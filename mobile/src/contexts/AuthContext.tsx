import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiFetch } from '../services/api';

type Theme = 'dark' | 'light';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'DRIVER';
  trucks?: Array<{
    id: string;
    plate: string;
    camera?: {
      id: string;
      ipAddress: string;
    }
  }>;
}

interface Preferences {
  theme: Theme;
  autoNavigation: boolean;
  pushNotifications: boolean;
}

interface AuthContextData {
  user: User | null;
  preferences: Preferences;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updatePreferences: (newPrefs: Partial<Preferences>) => Promise<void>;
}

const defaultPreferences: Preferences = {
  theme: 'dark',
  autoNavigation: true,
  pushNotifications: true
};

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStorageData();
  }, []);

  async function loadStorageData() {
    try {
      const [storagedUser, storagedPreferences] = await Promise.all([
        AsyncStorage.getItem('@TruckWise:user'),
        AsyncStorage.getItem('@TruckWise:preferences')
      ]);

      if (storagedUser) {
        setUser(JSON.parse(storagedUser));
      }
      
      if (storagedPreferences) {
        setPreferences({ ...defaultPreferences, ...JSON.parse(storagedPreferences) });
      }
    } catch (e) {
      console.error('Failed to load storage data:', e);
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string) {
    try {
      const response = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      
      if (response && response.user) {
        setUser(response.user);
        await AsyncStorage.setItem('@TruckWise:user', JSON.stringify(response.user));
      } else {
        throw new Error('Credenciais inválidas');
      }
    } catch (error) {
      throw error;
    }
  }

  async function logout() {
    await AsyncStorage.removeItem('@TruckWise:user');
    setUser(null);
  }

  async function updatePreferences(newPrefs: Partial<Preferences>) {
    const updated = { ...preferences, ...newPrefs };
    setPreferences(updated);
    await AsyncStorage.setItem('@TruckWise:preferences', JSON.stringify(updated));
  }

  return (
    <AuthContext.Provider value={{ user, preferences, isLoading, login, logout, updatePreferences }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
