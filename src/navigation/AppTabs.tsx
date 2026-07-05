import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { InicioScreen } from '../screens/InicioScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { AlertasScreen } from '../screens/AlertasScreen';
import { MapaScreen } from '../screens/MapaScreen';

export type RootTabParamList = {
  Inicio: undefined;
  Dashboard: undefined;
  Alertas: undefined;
  Mapa: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

const iconesMapeados: Record<keyof RootTabParamList, { focus: string; outline: string }> = {
  Inicio: { focus: 'home', outline: 'home-outline' },
  Dashboard: { focus: 'grid', outline: 'grid-outline' },
  Alertas: { focus: 'notifications', outline: 'notifications-outline' },
  Mapa: { focus: 'map', outline: 'map-outline' },
};

function obterIcone(nomeRota: keyof RootTabParamList, focused: boolean): keyof typeof Ionicons.glyphMap {
  const icone = iconesMapeados[nomeRota];
  return (focused ? icone.focus : icone.outline) as keyof typeof Ionicons.glyphMap;
}

export function AppTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Inicio"
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: '#0f172a' },
        headerTintColor: '#f8fafc',
        tabBarActiveTintColor: '#0f766e',
        tabBarInactiveTintColor: '#64748b',
        tabBarStyle: { 
          height: 62, 
          paddingBottom: 8, 
          paddingTop: 6 
        },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons
            name={obterIcone(route.name, focused)}
            color={color}
            size={size}
          />
        ),
      })}
    >
      <Tab.Screen 
        name="Inicio" 
        component={InicioScreen} 
        options={{ title: 'Início' }} 
      />
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen} 
        options={{ title: 'Painel' }} 
      />
      <Tab.Screen 
        name="Alertas" 
        component={AlertasScreen} 
        options={{ title: 'Alertas' }} 
      />
      <Tab.Screen 
        name="Mapa" 
        component={MapaScreen} 
        options={{ title: 'Mapa' }} 
      />
    </Tab.Navigator>
  );
}