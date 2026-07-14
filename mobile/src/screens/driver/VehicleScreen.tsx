import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getVehicleStyles } from '../../styles/driver/VehicleStyles';
import { ChevronLeft, Truck, Wrench, Thermometer, Gauge, ShieldAlert } from 'lucide-react-native';

import { useTrip } from '../../contexts/TripContext';

export default function VehicleScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { currentTrip, pastTrips } = useTrip();

  const trip = currentTrip || (pastTrips && pastTrips.length > 0 ? pastTrips[0] : null);
  const { preferences, user } = useAuth();
  
  // O caminhão pode vir da viagem atual, ou diretamente do perfil do usuário
  const truck = trip?.truck || (user?.trucks && user.trucks.length > 0 ? user.trucks[0] : null);
  const theme = themes[preferences.theme];
  const styles = getVehicleStyles(theme);
  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color={theme.text} size={28} />
        </TouchableOpacity>
        <Text style={styles.header}>Veículo Atual</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        <View style={styles.truckCard}>
          <View style={styles.truckImagePlaceholder}>
            <Truck color={theme.textMuted} size={64} />
          </View>
          <Text style={styles.truckModel}>{truck ? truck.model : 'Veículo não encontrado'}</Text>
          {truck && (
            <>
              <View style={styles.plateBadge}>
                <Text style={styles.plateText}>{truck.plate}</Text>
              </View>
              <View style={styles.statusBadge}>
                <ShieldAlert color={theme.status.success} size={14} />
                <Text style={[styles.statusText, { color: theme.status.success }]}>Regularizado</Text>
              </View>
            </>
          )}
        </View>

        {truck && (
          <>
            <Text style={styles.sectionTitle}>Especificações</Text>
            <View style={styles.specsContainer}>
              <View style={styles.specRow}>
                <Text style={styles.specKey}>Ano</Text>
                <Text style={styles.specValue}>{truck.year}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.specRow}>
                <Text style={styles.specKey}>Status</Text>
                <Text style={styles.specValue}>{truck.status === 'AVAILABLE' ? 'Disponível' : (truck.status === 'IN_USE' ? 'Em Uso' : 'Manutenção')}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.specRow}>
                <Text style={styles.specKey}>Capacidade Carga</Text>
                <Text style={styles.specValue}>{truck.capacity} Toneladas</Text>
              </View>
            </View>
          </>
        )}
        
      </ScrollView>
    </View>
  );
}

