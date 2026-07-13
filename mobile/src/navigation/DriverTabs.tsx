import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Map, Bell, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../theme/colors';
import { useAuth } from '../contexts/AuthContext';

import DashboardScreen from '../screens/driver/DashboardScreen';
import GPSMapScreen from '../screens/driver/GPSMapScreen';
import AlertsScreen from '../screens/driver/AlertsScreen';
import ProfileScreen from '../screens/driver/ProfileScreen';
import { TripProvider, useTrip } from '../contexts/TripContext';
import { apiFetch } from '../services/api';

const Tab = createBottomTabNavigator();

function DriverTabsInner() {
  const insets = useSafeAreaInsets();
  const { currentTrip, pastTrips } = useTrip();
  const [unreadCount, setUnreadCount] = useState(0);
  const { preferences } = useAuth();
  const theme = themes[preferences.theme];

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const data = await apiFetch('/alerts');
        if (data) {
          const driverTripIds = [currentTrip?.id, ...pastTrips.map((t: any) => t.id)].filter(Boolean);
          const unreadAlerts = data.filter((a: any) => driverTripIds.includes(a.tripId) && !a.isRead);
          setUnreadCount(unreadAlerts.length);
        }
      } catch (e) {}
    };
    fetchUnread();
    
    // Poll every 10 seconds for new alerts (simulating Push Notifications)
    const interval = setInterval(fetchUnread, 10000);
    return () => clearInterval(interval);
  }, [currentTrip, pastTrips]);

  return (
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
            height: 60 + insets.bottom,
            paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
            paddingTop: 8
          },
          tabBarActiveTintColor: theme.primary,
          tabBarInactiveTintColor: theme.textMuted,
        }}
      >
        <Tab.Screen 
          name="Dashboard" 
          component={DashboardScreen} 
          options={{ tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
        />
        <Tab.Screen 
          name="GPS" 
          component={GPSMapScreen} 
          options={{ tabBarIcon: ({ color, size }) => <Map color={color} size={size} /> }}
        />
        <Tab.Screen 
          name="Alertas" 
          component={AlertsScreen} 
          options={{ 
            tabBarIcon: ({ color, size }) => <Bell color={color} size={size} />,
            tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
            tabBarBadgeStyle: { backgroundColor: theme.status.danger, color: '#fff' }
          }}
        />
        <Tab.Screen 
          name="Perfil" 
          component={ProfileScreen} 
          options={{ tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
        />
      </Tab.Navigator>
  );
}

export default function DriverTabs() {
  return (
    <TripProvider>
      <DriverTabsInner />
    </TripProvider>
  );
}
