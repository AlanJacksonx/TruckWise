import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { AppTabs } from './AppTabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { styles } from '../styles'; 
export type RootDrawerParamList = {
  HomeTabs: undefined;
};

const Drawer = createDrawerNavigator<RootDrawerParamList>();

export function AppDrawer() {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerStyle: styles.header,        
        headerTintColor: '#f8fafc',
        drawerStyle: styles.drawer,        
        drawerActiveTintColor: '#0f766e',
        drawerInactiveTintColor: '#64748b',
        sceneContainerStyle: styles.container, 
      }}
    >
      <Drawer.Screen 
        name="HomeTabs" 
        component={AppTabs} 
        options={{ 
          title: 'Início',
          headerShown: false, 
          drawerIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="home-outline" color={color} size={size} />
          )
        }} 
      />
    </Drawer.Navigator>
  );
}