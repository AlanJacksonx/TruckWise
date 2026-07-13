import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getTripsListStyles } from '../../styles/admin/TripsListStyles';
import { Truck, MapPin, ChevronRight, Clock } from 'lucide-react-native';
import { apiFetch } from '../../services/api';

export default function TripsListScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const [trips, setTrips] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { preferences } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getTripsListStyles(theme);

  const fetchTrips = async () => {
    try {
      const data = await apiFetch('/trips');
      if (data && Array.isArray(data)) {
        // Mostra apenas as viagens ativas ou pendentes para o acompanhamento
        const activeTrips = data.filter((t: any) => t.status === 'IN_PROGRESS' || t.status === 'PENDING');
        setTrips(activeTrips);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchTrips();
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const getStatusText = (status: string) => {
    if (status === 'IN_PROGRESS') return 'Em Rota';
    if (status === 'PENDING') return 'Aguardando Início';
    return status;
  };

  const getStatusColor = (status: string) => {
    if (status === 'IN_PROGRESS') return theme.status.success;
    if (status === 'PENDING') return theme.status.warning;
    return theme.textMuted;
  };

  const getStatusBg = (status: string) => {
    if (status === 'IN_PROGRESS') return 'rgba(0, 219, 153, 0.1)';
    if (status === 'PENDING') return 'rgba(251, 169, 76, 0.1)';
    return 'rgba(225, 225, 230, 0.1)';
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: Math.max(insets.top + 16, 32), paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
    >
      <View style={styles.headerArea}>
        <Text style={styles.header}>Frota em Rota</Text>
        <Text style={styles.subtitle}>Acompanhe as viagens em tempo real</Text>
      </View>

      {isLoading && !refreshing ? (
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
      ) : trips.length === 0 ? (
        <Text style={{ color: theme.textMuted, textAlign: 'center', marginTop: 40 }}>Nenhuma viagem ativa no momento.</Text>
      ) : (
        trips.map((trip: any) => (
          <TouchableOpacity
            key={trip.id}
            style={[styles.tripCard, trip.status === 'PENDING' && { borderColor: 'rgba(251, 169, 76, 0.3)' }]}
            onPress={() => navigation.navigate('TripDetailMap', { trip })}
            activeOpacity={0.8}
          >
            <View style={styles.tripHeader}>
              <View style={styles.driverInfo}>
                <View style={styles.avatarPlaceholder} />
                <View>
                  <Text style={styles.driverName}>{trip.driver?.name || 'Sem Motorista'}</Text>
                  <Text style={styles.truckPlate}>{trip.truck?.model || 'Desconhecido'} • {trip.truck?.plate || 'Sem Placa'}</Text>
                </View>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: getStatusBg(trip.status) }]}>
                <Text style={[styles.statusText, { color: getStatusColor(trip.status) }]}>{getStatusText(trip.status)}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.routeContainer}>
              <View style={styles.routeItem}>
                <Truck color={theme.textMuted} size={16} />
                <Text style={styles.routeText} numberOfLines={1}>{trip.origin}</Text>
              </View>
              <View style={styles.routeDot} />
              <View style={styles.routeItem}>
                <MapPin color={trip.status === 'PENDING' ? theme.status.warning : theme.primary} size={16} />
                <Text style={[styles.routeText, { color: theme.text }]} numberOfLines={1}>{trip.destination}</Text>
              </View>
            </View>

            <View style={styles.footerRow}>
              <View style={styles.footerItem}>
                <Clock color={theme.textMuted} size={14} />
                <Text style={styles.footerText}>
                  {trip.status === 'PENDING' ? 'Agendada' : (trip.startedAt ? new Date(trip.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date(trip.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))}
                </Text>
              </View>
              <ChevronRight color={theme.textMuted} size={20} />
            </View>
          </TouchableOpacity>
        ))
      )}

    </ScrollView>
  );
}

