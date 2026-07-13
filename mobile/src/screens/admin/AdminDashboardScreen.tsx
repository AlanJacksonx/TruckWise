import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getAdminDashboardStyles } from '../../styles/admin/AdminDashboardStyles';
import { Truck, Users, AlertCircle, Activity, ChevronRight } from 'lucide-react-native';
import { apiFetch } from '../../services/api';

export default function AdminDashboardScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState({ activeTrips: 0, totalDrivers: 0, maintenanceTrucks: 0, efficiency: '0' });
  const [latestAlert, setLatestAlert] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { preferences } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getAdminDashboardStyles(theme);

  const fetchDashboardData = async () => {
    try {
      // Fazemos o fetch das viagens, motoristas, alertas e caminhões em paralelo
      const [tripsData, driversData, alertsData, trucksData] = await Promise.all([
        apiFetch('/trips'),
        apiFetch('/users/drivers'),
        apiFetch('/alerts'),
        apiFetch('/trucks')
      ]);

      const activeTripsCount = (tripsData || []).filter((t: any) => t.status === 'IN_PROGRESS' || t.status === 'PENDING').length;
      const driversCount = (driversData || []).length;
      
      const maintenanceCount = (trucksData || []).filter((t: any) => t.status === 'MAINTENANCE').length;
      
      const totalTrips = (tripsData || []).length;
      const completedTrips = (tripsData || []).filter((t: any) => t.status === 'COMPLETED').length;
      const efficiencyScore = totalTrips === 0 ? '100' : Math.round((completedTrips / totalTrips) * 100).toString();
      
      setStats({ 
        activeTrips: activeTripsCount, 
        totalDrivers: driversCount,
        maintenanceTrucks: maintenanceCount,
        efficiency: efficiencyScore
      });
      
      if (alertsData && alertsData.length > 0) {
        setLatestAlert(alertsData[0]);
      }
    } catch (e) {
      console.error('Error fetching admin dashboard:', e);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={{ paddingTop: Math.max(insets.top + 16, 32), paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
    >
      <View style={styles.headerArea}>
        <Text style={styles.header}>Painel Central</Text>
        <Text style={styles.subtitle}>Visão geral da sua frota hoje</Text>
      </View>
      
      <View style={styles.grid}>
        <TouchableOpacity style={styles.metricCard} onPress={() => navigation.navigate('Viagens')} activeOpacity={0.8}>
          <View style={styles.iconWrapper}>
            <Truck color={theme.primary} size={24} />
          </View>
          <Text style={styles.metricValue}>{isLoading ? '-' : stats.activeTrips}</Text>
          <Text style={styles.metricLabel}>Em Rota</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.metricCard} onPress={() => navigation.navigate('Equipe')} activeOpacity={0.8}>
          <View style={[styles.iconWrapper, { backgroundColor: 'rgba(251, 169, 76, 0.1)' }]}>
            <Users color={theme.status.warning} size={24} />
          </View>
          <Text style={styles.metricValue}>{isLoading ? '-' : stats.totalDrivers}</Text>
          <Text style={styles.metricLabel}>Motoristas</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Alertas da Frota</Text>

      {latestAlert ? (
        <TouchableOpacity 
          style={[styles.alertPanel, latestAlert.type === 'danger' && { borderColor: theme.status.danger }]} 
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Alertas')}
        >
          <View style={[styles.alertIcon, latestAlert.type === 'danger' && { backgroundColor: 'rgba(247, 90, 104, 0.1)' }]}>
            <AlertCircle color={latestAlert.type === 'danger' ? theme.status.danger : theme.status.warning} size={24} />
          </View>
          <View style={styles.alertContent}>
            <Text style={[styles.alertTitle, latestAlert.type === 'danger' && { color: theme.status.danger }]}>{latestAlert.title}</Text>
            <Text style={styles.alertText} numberOfLines={2}>{latestAlert.message}</Text>
          </View>
          <ChevronRight color={theme.textMuted} size={20} />
        </TouchableOpacity>
      ) : (
        <View style={[styles.alertPanel, { justifyContent: 'center' }]}>
          {isLoading ? <ActivityIndicator color={theme.primary} /> : <Text style={styles.alertText}>Nenhum alerta recente.</Text>}
        </View>
      )}

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Desempenho Geral</Text>
      <View style={styles.perfContainer}>
        <View style={styles.perfRow}>
          <Activity color={theme.status.success} size={20} />
          <Text style={styles.perfLabel}>Eficiência de Entregas</Text>
          <Text style={styles.perfValue}>{isLoading ? '-' : `${stats.efficiency}%`}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.perfRow}>
          <Truck color={theme.textMuted} size={20} />
          <Text style={styles.perfLabel}>Veículos em Manutenção</Text>
          <Text style={styles.perfValue}>{isLoading ? '-' : stats.maintenanceTrucks}</Text>
        </View>
      </View>

    </ScrollView>
  );
}

