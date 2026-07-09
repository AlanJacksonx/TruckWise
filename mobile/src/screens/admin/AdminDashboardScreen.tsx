import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { Truck, Users, AlertCircle, Activity, ChevronRight } from 'lucide-react-native';

export default function AdminDashboardScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView 
      style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerArea}>
        <Text style={styles.header}>Painel Central</Text>
        <Text style={styles.subtitle}>Visão geral da sua frota hoje</Text>
      </View>
      
      <View style={styles.grid}>
        <TouchableOpacity style={styles.metricCard} onPress={() => navigation.navigate('Viagens')} activeOpacity={0.8}>
          <View style={styles.iconWrapper}>
            <Truck color={colors.primary} size={24} />
          </View>
          <Text style={styles.metricValue}>12</Text>
          <Text style={styles.metricLabel}>Em Rota</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.metricCard} onPress={() => navigation.navigate('Equipe')} activeOpacity={0.8}>
          <View style={[styles.iconWrapper, { backgroundColor: 'rgba(251, 169, 76, 0.1)' }]}>
            <Users color={colors.status.warning} size={24} />
          </View>
          <Text style={styles.metricValue}>45</Text>
          <Text style={styles.metricLabel}>Motoristas</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Alertas da Frota</Text>

      <TouchableOpacity 
        style={styles.alertPanel} 
        activeOpacity={0.8}
        onPress={() => navigation.navigate('Alertas')}
      >
        <View style={styles.alertIcon}>
          <AlertCircle color={colors.status.danger} size={24} />
        </View>
        <View style={styles.alertContent}>
          <Text style={styles.alertTitle}>Desvio de Rota Crítico</Text>
          <Text style={styles.alertText}>IA detectou anomalia na rota do veículo ABC-1234 (João Emanuel).</Text>
        </View>
        <ChevronRight color={colors.textMuted} size={20} />
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Desempenho Geral</Text>
      <View style={styles.perfContainer}>
        <View style={styles.perfRow}>
          <Activity color={colors.status.success} size={20} />
          <Text style={styles.perfLabel}>Eficiência de Entregas</Text>
          <Text style={styles.perfValue}>94%</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.perfRow}>
          <Truck color={colors.textMuted} size={20} />
          <Text style={styles.perfLabel}>Veículos em Manutenção</Text>
          <Text style={styles.perfValue}>3</Text>
        </View>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', paddingHorizontal: 24 },
  
  headerArea: { marginBottom: 32 },
  header: { color: '#FFFFFF', fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 4 },
  
  grid: { flexDirection: 'row', gap: 12, marginBottom: 32 },
  metricCard: { flex: 1, backgroundColor: '#121214', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#29292E' },
  iconWrapper: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0, 219, 153, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  metricValue: { color: '#FFFFFF', fontSize: 32, fontWeight: '900', letterSpacing: -1 },
  metricLabel: { color: colors.textMuted, fontSize: 14, marginTop: 4, fontWeight: '500' },
  
  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  
  alertPanel: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#180C0E', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(247, 90, 104, 0.4)' },
  alertIcon: { marginRight: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(247, 90, 104, 0.1)', justifyContent: 'center', alignItems: 'center' },
  alertContent: { flex: 1, marginRight: 12 },
  alertTitle: { color: colors.status.danger, fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  alertText: { color: colors.textMuted, fontSize: 13, lineHeight: 20, fontWeight: '500' },

  perfContainer: { backgroundColor: '#121214', borderRadius: 12, borderWidth: 1, borderColor: '#29292E', padding: 16 },
  perfRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  perfLabel: { flex: 1, color: '#E1E1E6', fontSize: 15, fontWeight: '500', marginLeft: 12 },
  perfValue: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#29292E', marginVertical: 8, marginLeft: 32 },
});
