import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { Truck, MapPin, ChevronRight, Clock } from 'lucide-react-native';

const TRIPS = [
  {
    id: 1,
    driver: 'João Emanuel',
    truck: 'Volvo FH',
    plate: 'ABC-1234',
    status: 'success',
    statusText: 'Em Dia',
    from: 'CD São Paulo',
    to: 'Currais Novos',
    timeLeft: 'Faltam 2h 15m'
  },
  {
    id: 2,
    driver: 'Carlos Silva',
    truck: 'Scania R450',
    plate: 'XYZ-9876',
    status: 'warning',
    statusText: 'Atrasado',
    from: 'CD Rio de Janeiro',
    to: 'Belo Horizonte',
    timeLeft: 'Faltam 4h 30m'
  },
  {
    id: 3,
    driver: 'Roberto Alves',
    truck: 'Mercedes Actros',
    plate: 'KJW-4412',
    status: 'success',
    statusText: 'Em Dia',
    from: 'CD Curitiba',
    to: 'Porto Alegre',
    timeLeft: 'Faltam 5h 00m'
  }
];

export default function TripsListScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView 
      style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerArea}>
        <Text style={styles.header}>Frota em Rota</Text>
        <Text style={styles.subtitle}>Acompanhe as viagens em tempo real</Text>
      </View>
      
      {TRIPS.map(trip => (
        <TouchableOpacity 
          key={trip.id}
          style={[styles.tripCard, trip.status === 'warning' && { borderColor: 'rgba(251, 169, 76, 0.3)' }]} 
          onPress={() => navigation.navigate('TripDetailMap', { trip })}
          activeOpacity={0.8}
        >
          <View style={styles.tripHeader}>
            <View style={styles.driverInfo}>
              <View style={styles.avatarPlaceholder} />
              <View>
                <Text style={styles.driverName}>{trip.driver}</Text>
                <Text style={styles.truckPlate}>{trip.truck} • {trip.plate}</Text>
              </View>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: `rgba(${trip.status === 'warning' ? '251, 169, 76' : '0, 219, 153'}, 0.1)` }]}>
              <Text style={[styles.statusText, { color: trip.status === 'warning' ? colors.status.warning : colors.status.success }]}>{trip.statusText}</Text>
            </View>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.routeContainer}>
            <View style={styles.routeItem}>
              <Truck color={colors.textMuted} size={16} />
              <Text style={styles.routeText} numberOfLines={1}>{trip.from}</Text>
            </View>
            <View style={styles.routeDot} />
            <View style={styles.routeItem}>
              <MapPin color={trip.status === 'warning' ? colors.status.warning : colors.primary} size={16} />
              <Text style={[styles.routeText, { color: '#FFFFFF' }]} numberOfLines={1}>{trip.to}</Text>
            </View>
          </View>

          <View style={styles.footerRow}>
            <View style={styles.footerItem}>
              <Clock color={colors.textMuted} size={14} />
              <Text style={styles.footerText}>{trip.timeLeft}</Text>
            </View>
            <ChevronRight color={colors.textMuted} size={20} />
          </View>
        </TouchableOpacity>
      ))}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', paddingHorizontal: 24 },
  
  headerArea: { marginBottom: 32 },
  header: { color: '#FFFFFF', fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 4 },
  
  tripCard: { backgroundColor: '#121214', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#29292E', marginBottom: 16 },
  tripHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  driverInfo: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 },
  avatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#29292E', marginRight: 12 },
  driverName: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  truckPlate: { color: colors.textMuted, fontSize: 13, marginTop: 2, fontWeight: '500' },
  
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  
  divider: { height: 1, backgroundColor: '#29292E', marginVertical: 16 },
  
  routeContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  routeItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  routeText: { color: colors.textMuted, fontSize: 14, fontWeight: '500', marginLeft: 8 },
  routeDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#29292E', marginHorizontal: 12 },
  
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerItem: { flexDirection: 'row', alignItems: 'center' },
  footerText: { color: colors.textMuted, fontSize: 13, fontWeight: '600', marginLeft: 6 },
});
