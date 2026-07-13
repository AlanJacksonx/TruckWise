import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getEmployeeDetailStyles } from '../../styles/admin/EmployeeDetailStyles';
import { ChevronLeft, UserCircle, Star, Truck } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiFetch } from '../../services/api';

export default function EmployeeDetailScreen({ route, navigation }: any) {
  const insets = useSafeAreaInsets();
  
  const employee = route?.params?.employee;
  const [trips, setTrips] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { preferences } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getEmployeeDetailStyles(theme);

  useEffect(() => {
    const fetchDriverTrips = async () => {
      try {
        if (!employee?.id) return;
        const [allTrips, allAlerts] = await Promise.all([
          apiFetch('/trips'),
          apiFetch('/alerts')
        ]);
        if (allTrips) {
          const driverTrips = allTrips.filter((t: any) => t.driverId === employee.id);
          setTrips(driverTrips);
        }
        if (allAlerts) {
          setAlerts(allAlerts);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDriverTrips();
  }, [employee]);

  if (!employee) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: theme.text }}>Motorista não encontrado.</Text>
      </View>
    );
  }

  const completedTrips = trips.filter(t => t.status === 'COMPLETED');
  const recentTrips = trips.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 3);
  const activeTrip = trips.find(t => t.status === 'IN_PROGRESS' || t.status === 'PENDING');

  const driverAlertsCount = alerts.filter(a => trips.some(t => t.id === a.tripId)).length;
  const score = Math.max(1.0, 5.0 - (driverAlertsCount * 0.2)).toFixed(1);


  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={{ paddingTop: Math.max(insets.top + 16, 32), paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.navHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
          <ChevronLeft color={theme.text} size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ficha do Colaborador</Text>
        <View style={{ width: 28 }} />
      </View>
      
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <UserCircle color={theme.textMuted} size={64} />
        </View>
        <Text style={styles.name}>{employee.name}</Text>
        <Text style={styles.role}>{employee.role || 'Motorista Titular'}</Text>
        
        <View style={[styles.statusBadge, { backgroundColor: activeTrip ? 'rgba(0, 219, 153, 0.1)' : theme.surfaceHighlight }]}>
          <Text style={[styles.statusText, { color: activeTrip ? theme.status.success : theme.textMuted }]}>
            {activeTrip ? 'Em Rota' : 'Disponível'}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Histórico Recente</Text>

      <View style={styles.card}>
        {isLoading ? (
          <ActivityIndicator color={theme.primary} style={{ marginVertical: 20 }} />
        ) : recentTrips.length === 0 ? (
          <Text style={{ color: theme.textMuted, textAlign: 'center', marginVertical: 20 }}>Nenhuma viagem recente.</Text>
        ) : (
          recentTrips.map((trip, index) => (
            <React.Fragment key={trip.id}>
              <View style={styles.historyRow}>
                <View style={[styles.iconWrapper, trip.status === 'COMPLETED' ? {} : { backgroundColor: 'rgba(251, 169, 76, 0.1)' }]}>
                  {trip.status === 'COMPLETED' ? (
                    <Truck color={theme.textMuted} size={20} />
                  ) : (
                    <Star color={theme.status.warning} size={20} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.historyTitle}>{trip.origin.split(',')[0]} ➔ {trip.destination.split(',')[0]}</Text>
                  <Text style={styles.historySubtitle}>{trip.status === 'COMPLETED' ? 'Concluída' : 'Em andamento / Pendente'}</Text>
                </View>
              </View>
              
              {index < recentTrips.length - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))
        )}
        
        <View style={[styles.divider, { marginTop: 24 }]} />
        
        <View style={styles.scoreRow}>
          <Text style={styles.scoreLabel}>Score Geral (IA)</Text>
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreValue}>{score} / 5.0</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

