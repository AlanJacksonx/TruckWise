import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DashboardScreen } from '../screens/DashboardScreen';
import  CadastroScreen  from '../screens/CadastroScreen';
import  EntrarScreen  from '../screens/EntrarScreen';
import  InicioScreen  from '../screens/InicioScreen';
import  MapaScreen  from '../screens/MapaScreen';

export type RootTabParamList = {
  Dashboard: undefined;
  Cadastro: undefined;
  Entrar: undefined;
  Inicio: undefined;
  Mapa: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

function obterIcone(nomeRota: keyof RootTabParamList, focused: boolean) {
  if (nomeRota === 'Dashboard') {
    return focused ? 'home' : 'home-outline';
  }
  if (nomeRota === 'Cadastro') {
    return focused ? 'person-add' : 'person-add-outline';
  }
  if (nomeRota === 'Entrar') {
    return focused ? 'log-in' : 'log-in-outline';
  }
  if (nomeRota === 'Inicio') {
    return focused ? 'play' : 'play-outline';
  }
  if (nomeRota === 'Mapa') {
    return focused ? 'map' : 'map-outline';
  }
  return focused ? 'bar-chart' : 'bar-chart-outline';
}

export function AppTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: '#0f172a' },
        headerTintColor: '#f8fafc',
        tabBarActiveTintColor: '#0f766e',
        tabBarInactiveTintColor: '#64748b',
        tabBarStyle: { height: 62, paddingBottom: 8, paddingTop: 6 },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons
            name={obterIcone(route.name as keyof RootTabParamList, focused)}
            color={color}
            size={size}
          />
        ),
      })}
      >
        <Tab.screen name="Dashboard" component={DashboardScreen} options={{ title: 'Dashboard' }} />
        <Tab.screen name="Cadastro" component={CadastroScreen} options={{ title: 'Cadastro' }} />
        <Tab.screen name="Entrar" component={EntrarScreen} options={{ title: 'Entrar' }} />
        <Tab.screen name="Inicio" component={InicioScreen} options={{ title: 'Inicio' }} />
        <Tab.screen name="Mapa" component={MapaScreen} options={{ title: 'Mapa' }} />


      </Tab.Navigator>
  );
}