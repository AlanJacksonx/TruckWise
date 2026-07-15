import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import MapView, { Marker } from '../../components/MapComponent';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getTripDetailMapStyles } from '../../styles/admin/TripDetailMapStyles';
import { ChevronLeft, Truck } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TripDetailMapScreen({ route, navigation }: any) {
  const insets = useSafeAreaInsets();
  const { preferences } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getTripDetailMapStyles(theme);
  
  const trip = route?.params?.trip || null;

  if (!trip) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: theme.text }}>Viagem não encontrada.</Text>
      </View>
    );
  }

  const getStatusText = (status: string) => {
    if (status === 'IN_PROGRESS') return 'Em Rota';
    if (status === 'PENDING') return 'Aguardando Início';
    return status;
  };

  return (
    <View style={styles.container}>
      <MapView 
        style={styles.map}
        initialRegion={{ latitude: -5.805398, longitude: -35.208090, latitudeDelta: 0.1, longitudeDelta: 0.1 }}
      >
        <Marker 
          coordinate={{ latitude: -5.805398, longitude: -35.208090 }} 
          pinColor={trip.status === 'PENDING' ? theme.status.warning : theme.primary} 
          title={trip.truck?.model || 'Caminhão'}
        />
      </MapView>

      <TouchableOpacity 
        style={[styles.backBtn, { top: Math.max(insets.top + 16, 32) }]} 
        onPress={() => navigation.goBack()}
        activeOpacity={0.8}
      >
        <ChevronLeft color={theme.text} size={28} />
      </TouchableOpacity>

      <View style={styles.panel}>
        <View style={styles.dragHandle} />
        
        <View style={styles.panelHeader}>
          <View style={styles.iconWrapper}>
            <Truck color={theme.textMuted} size={24} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{trip.truck?.model || 'Veículo Desconhecido'} • {trip.truck?.plate || 'Sem Placa'}</Text>
            <Text style={styles.subtitle}>Conduzido por {trip.driver?.name || 'Sem Motorista'}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Status em Tempo Real:</Text>
          <View style={[styles.statusBadge, { backgroundColor: `rgba(${trip.status === 'PENDING' ? '251, 169, 76' : '0, 219, 153'}, 0.1)` }]}>
            <Text style={[styles.statusText, { color: trip.status === 'PENDING' ? theme.status.warning : theme.status.success }]}>
              {getStatusText(trip.status)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

