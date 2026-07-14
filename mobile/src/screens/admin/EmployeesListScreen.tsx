import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getEmployeesListStyles } from '../../styles/admin/EmployeesListStyles';
import { UserCircle, Star, ChevronRight } from 'lucide-react-native';
import { apiFetch } from '../../services/api';

export default function EmployeesListScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const [drivers, setDrivers] = useState<any[]>([]);
  const [trips, setTrips] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { preferences, user } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getEmployeesListStyles(theme);

  const fetchData = async () => {
    try {
      const adminId = user?.id;
      if (!adminId) return;

      const [driversData, tripsData, alertsData] = await Promise.all([
        apiFetch(`/users/drivers/${adminId}`),
        apiFetch('/trips'),
        apiFetch('/alerts')
      ]);
      if (driversData) setDrivers(driversData);
      if (tripsData) setTrips(tripsData);
      if (alertsData) setAlerts(alertsData);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={{ paddingTop: Math.max(insets.top + 16, 32), paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
    >
      <View style={styles.headerArea}>
        <Text style={styles.header}>Motoristas</Text>
        <Text style={styles.subtitle}>Gestão da sua equipe em campo</Text>
      </View>
      
      {isLoading && !refreshing ? (
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
      ) : drivers.length === 0 ? (
        <Text style={{ color: theme.textMuted, textAlign: 'center', marginTop: 40 }}>Nenhum motorista cadastrado.</Text>
      ) : (
        drivers.map(emp => {
          const driverTrips = trips.filter((t: any) => t.driverId === emp.id);
          const driverAlerts = alerts.filter((a: any) => driverTrips.some((t: any) => t.id === a.tripId));
          const activeTrip = driverTrips.find((t: any) => t.status === 'IN_PROGRESS' || t.status === 'PENDING');
          
          const isBusy = !!activeTrip;
          const status = activeTrip?.status === 'IN_PROGRESS' ? 'Em Rota' : (activeTrip?.status === 'PENDING' ? 'Aguardando' : 'Disponível');
          const statusColor = isBusy ? theme.primary : theme.textMuted;
          const statusBg = isBusy ? 'rgba(0, 219, 153, 0.1)' : theme.surfaceHighlight;
          
          const totalTripsCount = driverTrips.length;
          const score = Math.max(1.0, 5.0 - (driverAlerts.length * 0.2)).toFixed(1);

          return (
            <TouchableOpacity 
              key={emp.id}
              style={styles.driverCard} 
              onPress={() => navigation.navigate('EmployeeDetail', { employee: emp })} 
              activeOpacity={0.8}
            >
              <View style={styles.avatarPlaceholder}>
                <UserCircle color={theme.textMuted} size={40} />
              </View>
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{emp.name}</Text>
                <View style={styles.ratingRow}>
                  <Star color={theme.status.warning} size={14} fill={theme.status.warning} />
                  <Text style={styles.ratingText}>{score}</Text>
                  <Text style={styles.tripsText}>• {totalTripsCount} viagens</Text>
                </View>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: statusBg }]}>
                <Text style={[styles.statusText, { color: statusColor }]}>{status}</Text>
              </View>
              <ChevronRight color={theme.textMuted} size={20} style={{ marginLeft: 12 }} />
            </TouchableOpacity>
          )
        })
      )}

    </ScrollView>
  );
}

