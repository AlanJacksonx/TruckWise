import React, { createContext, useState, useContext } from 'react';

type TripContextData = {
  isTripActive: boolean;
  startTrip: () => void;
  endTrip: () => void;
};

const TripContext = createContext<TripContextData>({} as TripContextData);

export const TripProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [isTripActive, setIsTripActive] = useState(false);

  const startTrip = () => setIsTripActive(true);
  const endTrip = () => setIsTripActive(false);

  return (
    <TripContext.Provider value={{ isTripActive, startTrip, endTrip }}>
      {children}
    </TripContext.Provider>
  );
};

export const useTrip = () => useContext(TripContext);
