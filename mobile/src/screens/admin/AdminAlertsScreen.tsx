import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { AlertTriangle, MapPin } from 'lucide-react-native';

export default function AdminAlertsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView 
      style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerArea}>
        <Text style={styles.header}>Alertas Globais</Text>
        <Text style={styles.subtitle}>Notificações críticas de toda a frota</Text>
      </View>

      <Text style={styles.sectionTitle}>Hoje</Text>

      <View style={[styles.alertCard, { borderColor: 'rgba(247, 90, 104, 0.4)', backgroundColor: '#180C0E' }]}>
        <View style={[styles.iconContainer, { backgroundColor: 'rgba(247, 90, 104, 0.1)' }]}>
          <AlertTriangle color={colors.status.danger} size={24} />
        </View>
        <View style={styles.alertContent}>
          <View style={styles.titleRow}>
            <Text style={[styles.alertTitle, { color: colors.status.danger }]}>Desvio de Rota</Text>
            <Text style={styles.timeText}>Agora</Text>
          </View>
          <Text style={styles.alertText}>João Emanuel saiu da rota estipulada em 5km na BR-101. Análise de IA requer atenção.</Text>
        </View>
      </View>
      
      <View style={[styles.alertCard, { borderColor: 'rgba(251, 169, 76, 0.4)', backgroundColor: '#18140C' }]}>
        <View style={[styles.iconContainer, { backgroundColor: 'rgba(251, 169, 76, 0.1)' }]}>
          <MapPin color={colors.status.warning} size={24} />
        </View>
        <View style={styles.alertContent}>
          <View style={styles.titleRow}>
            <Text style={styles.alertTitle}>Atraso Detectado</Text>
            <Text style={styles.timeText}>Há 40 min</Text>
          </View>
          <Text style={styles.alertText}>Carlos Silva apresenta um atraso acumulado de 1h30 na entrega do CD São Paulo.</Text>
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
  
  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  
  alertCard: { flexDirection: 'row', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#29292E', backgroundColor: '#121214', marginBottom: 12 },
  iconContainer: { marginRight: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: '#29292E', justifyContent: 'center', alignItems: 'center' },
  alertContent: { flex: 1, justifyContent: 'center' },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  alertTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  timeText: { color: colors.textMuted, fontSize: 12, fontWeight: '500' },
  alertText: { color: colors.textMuted, fontSize: 13, lineHeight: 20, fontWeight: '500' }
});
