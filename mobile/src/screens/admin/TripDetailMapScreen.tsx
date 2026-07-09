import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { colors } from '../../theme/colors';
import { ChevronLeft, Truck } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TripDetailMapScreen({ route, navigation }: any) {
  const insets = useSafeAreaInsets();
  
  // Dados mockados de fallback caso route.params seja undefined
  const trip = route?.params?.trip || {
    driver: 'João Emanuel',
    truck: 'Volvo FH',
    plate: 'ABC-1234',
    status: 'success',
    statusText: 'Em Dia'
  };

  return (
    <View style={styles.container}>
      <MapView 
        style={styles.map}
        initialRegion={{ latitude: -5.805398, longitude: -35.208090, latitudeDelta: 0.1, longitudeDelta: 0.1 }}
      >
        <Marker 
          coordinate={{ latitude: -5.805398, longitude: -35.208090 }} 
          pinColor={colors.status[trip.status as keyof typeof colors.status] || colors.primary} 
          title={trip.truck}
        />
      </MapView>

      <TouchableOpacity 
        style={[styles.backBtn, { top: Math.max(insets.top + 16, 32) }]} 
        onPress={() => navigation.goBack()}
        activeOpacity={0.8}
      >
        <ChevronLeft color="#FFFFFF" size={28} />
      </TouchableOpacity>

      <View style={styles.panel}>
        <View style={styles.dragHandle} />
        
        <View style={styles.panelHeader}>
          <View style={styles.iconWrapper}>
            <Truck color={colors.textMuted} size={24} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{trip.truck} • {trip.plate}</Text>
            <Text style={styles.subtitle}>Conduzido por {trip.driver}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Status em Tempo Real:</Text>
          <View style={[styles.statusBadge, { backgroundColor: `rgba(${trip.status === 'warning' ? '251, 169, 76' : '0, 219, 153'}, 0.1)` }]}>
            <Text style={[styles.statusText, { color: trip.status === 'warning' ? colors.status.warning : colors.status.success }]}>
              {trip.statusText}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  map: { flex: 1 },
  
  backBtn: { position: 'absolute', left: 20, zIndex: 10, backgroundColor: '#121214', width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#29292E', shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  
  panel: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#121214', padding: 24, paddingBottom: 40, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderColor: '#29292E', shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 10, shadowOffset: { width: 0, height: -5 } },
  
  dragHandle: { width: 48, height: 5, backgroundColor: '#3A3A40', borderRadius: 3, alignSelf: 'center', marginBottom: 24 },
  
  panelHeader: { flexDirection: 'row', alignItems: 'center' },
  iconWrapper: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#1A1A1E', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  title: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 4, fontWeight: '500' },
  
  divider: { height: 1, backgroundColor: '#29292E', marginVertical: 20 },
  
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statusLabel: { color: '#E1E1E6', fontSize: 15, fontWeight: '600' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  statusText: { fontSize: 14, fontWeight: 'bold' }
});
