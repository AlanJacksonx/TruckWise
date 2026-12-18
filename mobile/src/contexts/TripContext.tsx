import React, { createContext, useState, useContext, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from './AuthContext';

type TripContextData = {
  isTripActive: boolean;
  currentTrip: any;
  pastTrips: any[];
  startTrip: () => Promise<void>;
  endTrip: () => Promise<void>;
  fetchTrips: () => Promise<void>;
  isLoading: boolean;
};

const TripContext = createContext<TripContextData>({} as TripContextData);

export const TripProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [isTripActive, setIsTripActive] = useState(false);
  const [currentTrip, setCurrentTrip] = useState<any>(null);
  const [pastTrips, setPastTrips] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  const fetchTrips = async () => {
    if (!user) return; // Só busca se estiver logado
    try {
      setIsLoading(true);
      const data = await apiFetch('/trips');
      if (data && Array.isArray(data)) {
        const myTrips = user.role === 'DRIVER' ? data.filter((t: any) => t.driverId === user.id) : data;
        const pool = myTrips.length > 0 ? myTrips : data;
        const active =
          pool.find((t: any) => t.status === 'IN_PROGRESS') ||
          pool.find((t: any) => t.status === 'DELAYED') ||
          pool.find((t: any) => t.status === 'PENDING');
        const completed = pool.filter((t: any) => t.status === 'COMPLETED' || t.status === 'CANCELLED');

        setCurrentTrip(active || null);
        setIsTripActive(active?.status === 'IN_PROGRESS' || active?.status === 'DELAYED');
        setPastTrips(completed);
      }
    } catch (error) {
      console.error("Failed to fetch trips", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, [user]);

  const startTrip = async () => {
    if (!currentTrip) return;
    try {
      await apiFetch(`/trips/${currentTrip.id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'IN_PROGRESS' })
      });
      setIsTripActive(true);
      setCurrentTrip({ ...currentTrip, status: 'IN_PROGRESS' });
    } catch (e) {
      console.error(e);
    }
  };

  const endTrip = async () => {
    if (!currentTrip) return;
    try {
      await apiFetch(`/trips/${currentTrip.id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'COMPLETED' })
      });
      setIsTripActive(false);
      fetchTrips();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <TripContext.Provider value={{ isTripActive, currentTrip, pastTrips, startTrip, endTrip, fetchTrips, isLoading }}>
      {children}
    </TripContext.Provider>
  );
};

export const useTrip = () => useContext(TripContext);
