import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LayoutDashboard, Truck, Users, Bell, Shield } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';

import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import TripsListScreen from '../screens/admin/TripsListScreen';
import TripDetailMapScreen from '../screens/admin/TripDetailMapScreen';
import EmployeesListScreen from '../screens/admin/EmployeesListScreen';
import EmployeeDetailScreen from '../screens/admin/EmployeeDetailScreen';
import AdminAlertsScreen from '../screens/admin/AdminAlertsScreen';
import AdminProfileScreen from '../screens/admin/AdminProfileScreen';

const Tab = createBottomTabNavigator();
const TripStack = createNativeStackNavigator();
const EmpStack = createNativeStackNavigator();

// Stack de Viagens para poder navegar da lista para o mapa sem perder a tab bar inferior
function TripsNavigator() {
  return (
    <TripStack.Navigator screenOptions={{ headerShown: false }}>
      <TripStack.Screen name="TripsList" component={TripsListScreen} />
      <TripStack.Screen name="TripDetailMap" component={TripDetailMapScreen} />
    </TripStack.Navigator>
  );
}

// Stack de Funcionários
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
  
  return (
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
        options={{ tabBarIcon: ({ color, size }) => <Bell color={color} size={size} /> }} 
      />
      <Tab.Screen 
        name="Gestor" 
        component={AdminProfileScreen} 
        options={{ tabBarIcon: ({ color, size }) => <Shield color={color} size={size} /> }} 
      />
    </Tab.Navigator>
  );
}
