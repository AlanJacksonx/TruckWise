import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Map, Bell, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';

import DashboardScreen from '../screens/driver/DashboardScreen';
import GPSMapScreen from '../screens/driver/GPSMapScreen';
import AlertsScreen from '../screens/driver/AlertsScreen';
import ProfileScreen from '../screens/driver/ProfileScreen';
import { TripProvider } from '../contexts/TripContext';

const Tab = createBottomTabNavigator();

export default function DriverTabs() {
  const insets = useSafeAreaInsets();

  return (
    <TripProvider>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            height: 60 + insets.bottom,
            paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
            paddingTop: 8
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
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
          options={{ tabBarIcon: ({ color, size }) => <Bell color={color} size={size} /> }}
        />
        <Tab.Screen 
          name="Perfil" 
          component={ProfileScreen} 
          options={{ tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
        />
      </Tab.Navigator>
    </TripProvider>
  );
}
