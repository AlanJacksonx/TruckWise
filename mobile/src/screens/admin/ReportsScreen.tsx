import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { ChevronLeft, BarChart3, TrendingUp, TrendingDown } from 'lucide-react-native';

export default function ReportsScreen({ navigation, route }: any) {
  const insets = useSafeAreaInsets();
  const type = route?.params?.type || 'geral';

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color="#FFFFFF" size={28} />
        </TouchableOpacity>
        <Text style={styles.header}>Relatórios Gerenciais</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        <View style={styles.chartPlaceholder}>
          <BarChart3 color={colors.primary} size={48} style={{ marginBottom: 16 }} />
          <Text style={styles.chartTitle}>Gráfico de Desempenho</Text>
          <Text style={styles.chartSub}>Módulo em desenvolvimento para a v2.0</Text>
        </View>

        <Text style={styles.sectionTitle}>Estatísticas do Mês</Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <View style={styles.statHeader}>
              <TrendingUp color={colors.status.success} size={16} />
              <Text style={[styles.trendText, { color: colors.status.success }]}>+12%</Text>
            </View>
            <Text style={styles.statValue}>1,452</Text>
            <Text style={styles.statLabel}>Entregas Realizadas</Text>
          </View>
          
          <View style={styles.statBox}>
            <View style={styles.statHeader}>
              <TrendingDown color={colors.status.danger} size={16} />
              <Text style={[styles.trendText, { color: colors.status.danger }]}>-4%</Text>
            </View>
            <Text style={styles.statValue}>18h</Text>
            <Text style={styles.statLabel}>Tempo de Atraso Acumulado</Text>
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
  
  chartPlaceholder: { backgroundColor: '#121214', borderRadius: 16, padding: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#29292E', marginBottom: 32 },
  chartTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  chartSub: { color: colors.textMuted, fontSize: 13, marginTop: 4 },

  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  
  statsGrid: { flexDirection: 'row', gap: 12 },
  statBox: { flex: 1, backgroundColor: '#121214', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#29292E' },
  statHeader: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 12 },
  trendText: { fontSize: 13, fontWeight: 'bold' },
  statValue: { color: '#FFFFFF', fontSize: 24, fontWeight: '900', marginBottom: 4 },
  statLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '500' },
});
