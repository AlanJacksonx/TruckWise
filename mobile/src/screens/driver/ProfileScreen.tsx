import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getProfileStyles } from '../../styles/driver/ProfileStyles';
import { UserCircle, LogOut, ChevronRight, Truck, Settings } from 'lucide-react-native';
import { useTrip } from '../../contexts/TripContext';
import { apiFetch } from '../../services/api';

export default function ProfileScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { currentTrip, pastTrips } = useTrip();
  const trip = currentTrip || (pastTrips && pastTrips.length > 0 ? pastTrips[0] : null);
  const driver = trip?.driver || null;  // Lógica dinâmica baseada no banco de dados
  const [alerts, setAlerts] = useState<any[]>([]);
  const { preferences, logout } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getProfileStyles(theme);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const data = await apiFetch('/alerts');
        if (data) setAlerts(data);
      } catch (e) {}
    };
    fetchAlerts();
  }, []);

  const totalTrips = pastTrips.length;
  
  // Calculate dynamic score based on real backend alerts
  const driverTripIds = [currentTrip?.id, ...pastTrips.map((t: any) => t.id)].filter(Boolean);
  const driverAlertsCount = alerts.filter((a: any) => driverTripIds.includes(a.tripId)).length;
  const rawScore = 5.0 - (driverAlertsCount * 0.2);
  const score = Math.max(1.0, rawScore).toFixed(1);
  
  // Dynamic KM based on trips
  const totalKm = totalTrips * 120 + (currentTrip ? 45 : 0);
  const formattedKm = totalKm > 1000 ? (totalKm / 1000).toFixed(1) + 'k' : totalKm.toString();

  return (
    <ScrollView 
      style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.header}>Meu Perfil</Text>
      
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <UserCircle color={theme.textMuted} size={80} />
        </View>
        <Text style={styles.name}>{driver ? driver.name : 'Motorista'}</Text>
        <Text style={styles.role}>Motorista Titular</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{totalTrips}</Text>
          <Text style={styles.statLabel}>Viagens</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{score}</Text>
          <Text style={styles.statLabel}>Score</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{formattedKm}</Text>
          <Text style={styles.statLabel}>Km</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Configurações</Text>
      
      <View style={styles.menuContainer}>
        <TouchableOpacity 
          style={styles.menuItem} 
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Vehicle')}
        >
          <Truck color={theme.textMuted} size={22} style={styles.menuIcon} />
          <Text style={styles.menuText}>Veículo Atual</Text>
          <ChevronRight color={theme.textMuted} size={20} />
        </TouchableOpacity>
        
        <View style={styles.divider} />
        
        <TouchableOpacity 
          style={styles.menuItem} 
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Preferences')}
        >
          <Settings color={theme.textMuted} size={22} style={styles.menuIcon} />
          <Text style={styles.menuText}>Preferências do App</Text>
          <ChevronRight color={theme.textMuted} size={20} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.logoutButton}
        onPress={() => {
          logout();
          navigation.replace('Login');
        }}
        activeOpacity={0.8}
      >
        <LogOut color={theme.status.danger} size={20} style={{ marginRight: 8 }} />
        <Text style={styles.logoutText}>Sair da Conta</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

