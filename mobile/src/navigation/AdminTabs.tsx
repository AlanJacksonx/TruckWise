import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LayoutDashboard, Truck, Users, Bell, Shield } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../theme/colors';
import { useAuth } from '../contexts/AuthContext';

import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import TripsListScreen from '../screens/admin/TripsListScreen';
import TripDetailMapScreen from '../screens/admin/TripDetailMapScreen';
import EmployeesListScreen from '../screens/admin/EmployeesListScreen';
import EmployeeDetailScreen from '../screens/admin/EmployeeDetailScreen';
import AdminAlertsScreen from '../screens/admin/AdminAlertsScreen';
import AdminProfileScreen from '../screens/admin/AdminProfileScreen';
import { apiFetch } from '../services/api';

const Tab = createBottomTabNavigator();
const TripStack = createNativeStackNavigator();
const EmpStack = createNativeStackNavigator();

function TripsNavigator() {
  return (
    <TripStack.Navigator screenOptions={{ headerShown: false }}>
      <TripStack.Screen name="TripsList" component={TripsListScreen} />
      <TripStack.Screen name="TripDetailMap" component={TripDetailMapScreen} />
    </TripStack.Navigator>
  );
}

function EmployeesNavigator() {
  return (
    <EmpStack.Navigator screenOptions={{ headerShown: false }}>
      <EmpStack.Screen name="EmployeesList" component={EmployeesListScreen} />
      <EmpStack.Screen name="EmployeeDetail" component={EmployeeDetailScreen} />
    </EmpStack.Navigator>
  );
}

export default function AdminTabs() {
  const insets = useSafeAreaInsets();
  const [unreadCount, setUnreadCount] = useState(0);
  const { preferences, user } = useAuth();
  const theme = themes[preferences.theme];

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const adminId = user?.id;
        if (!adminId) return;

        const [data, myDrivers] = await Promise.all([
          apiFetch('/alerts'),
          apiFetch(`/users/drivers/${adminId}`)
        ]);

        if (data && myDrivers) {
          const myDriverIds = myDrivers.map((d: any) => d.id);
          const criticalAlerts = data.filter((a: any) => 
            (a.type === 'danger' || a.type === 'warning') &&
            a.trip && myDriverIds.includes(a.trip.driverId)
          );
          
          const seen = new Set();
          let deduplicatedUnreadCount = 0;

          for (const a of criticalAlerts) {
            const key = `${a.tripId}-${a.title}`;
            if (!seen.has(key)) {
              seen.add(key);
              if (!a.isRead) deduplicatedUnreadCount++;
            }
          }

          setUnreadCount(deduplicatedUnreadCount);
        }
      } catch (e) {}
    };
    fetchUnread();
    
    // Poll every 10 seconds for new alerts (simulating Push Notifications)
    const interval = setInterval(fetchUnread, 10000);
    return () => clearInterval(interval);
  }, []);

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
        name="Painel"
        component={AdminDashboardScreen}
        options={{ tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Viagens"
        component={TripsNavigator}
        options={{ tabBarIcon: ({ color, size }) => <Truck color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Equipe"
        component={EmployeesNavigator}
        options={{ tabBarIcon: ({ color, size }) => <Users color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Alertas"
        component={AdminAlertsScreen}
        options={{ 
          tabBarIcon: ({ color, size }) => <Bell color={color} size={size} />,
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarBadgeStyle: { backgroundColor: theme.status.danger, color: '#fff' }
        }}
      />
      <Tab.Screen
        name="Gestor"
        component={AdminProfileScreen}
        options={{ tabBarIcon: ({ color, size }) => <Shield color={color} size={size} /> }}
      />
    </Tab.Navigator>
  );
}
