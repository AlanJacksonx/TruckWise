import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { ChevronLeft, Truck, Wrench, Thermometer, Gauge, ShieldAlert } from 'lucide-react-native';

export default function VehicleScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  
  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color="#FFFFFF" size={28} />
        </TouchableOpacity>
        <Text style={styles.header}>Veículo Atual</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        <View style={styles.truckCard}>
          <View style={styles.truckImagePlaceholder}>
            <Truck color={colors.textMuted} size={64} />
          </View>
          <Text style={styles.truckModel}>Volvo FH 540</Text>
          <View style={styles.plateBadge}>
            <Text style={styles.plateText}>ABC-1234</Text>
          </View>
          <View style={styles.statusBadge}>
            <ShieldAlert color={colors.status.warning} size={14} />
            <Text style={styles.statusText}>Revisão Próxima</Text>
          </View>
        </View>



        <Text style={styles.sectionTitle}>Especificações</Text>
        <View style={styles.specsContainer}>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Ano</Text>
            <Text style={styles.specValue}>2023</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Eixos</Text>
            <Text style={styles.specValue}>6 (Cavalo + Carreta)</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Capacidade Carga</Text>
            <Text style={styles.specValue}>32 Toneladas</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Última Inspeção</Text>
            <Text style={styles.specValue}>15/06/2026</Text>
          </View>
        </View>
        
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', paddingHorizontal: 24 },
  
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  backBtn: { padding: 4, marginLeft: -4 },
  header: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold' },
  
  truckCard: { alignItems: 'center', backgroundColor: '#121214', padding: 32, borderRadius: 16, borderWidth: 1, borderColor: '#29292E', marginBottom: 32 },
  truckImagePlaceholder: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#1A1A1E', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  truckModel: { color: '#FFFFFF', fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  plateBadge: { backgroundColor: '#29292E', paddingHorizontal: 16, paddingVertical: 4, borderRadius: 6, marginBottom: 12 },
  plateText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(251, 169, 76, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, gap: 6 },
  statusText: { color: colors.status.warning, fontSize: 13, fontWeight: 'bold' },

  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  

  specsContainer: { backgroundColor: '#121214', borderRadius: 12, borderWidth: 1, borderColor: '#29292E', padding: 16 },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  specKey: { color: colors.textMuted, fontSize: 15, fontWeight: '500' },
  specValue: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#29292E', marginVertical: 8 },
});
