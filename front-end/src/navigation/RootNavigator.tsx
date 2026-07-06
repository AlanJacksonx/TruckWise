import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppDrawer } from './AppDrawer'; 
import { AppTabs } from './AppTabs';
import { EntrarScreen } from '../screens/EntrarScreen';
import { CadastroScreen } from '../screens/CadastroScreen';

export type RootStackParamList = {
  AuthFlow: undefined;
  AppFlow: undefined;
  Entrar: undefined;
  Cadastro: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const estaAutenticado = true; 

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {estaAutenticado ? (
          <Stack.Screen name="AppFlow" component={AppDrawer} />
        ) : (
          <Stack.Group>
            <Stack.Screen name="Entrar" component={EntrarScreen} />
            <Stack.Screen name="Cadastro" component={CadastroScreen} />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}