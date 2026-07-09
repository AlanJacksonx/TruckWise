import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { AlertTriangle, Camera, Info, ShieldCheck } from 'lucide-react-native';

export default function AlertsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView 
      style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerArea}>
        <Text style={styles.header}>Notificações</Text>
        <Text style={styles.subtitle}>Alertas e comunicados da central</Text>
      </View>
      
      <Text style={styles.sectionTitle}>Hoje</Text>

      <View style={[styles.alertCard, { borderColor: 'rgba(251, 169, 76, 0.4)', backgroundColor: '#18140C' }]}>
        <View style={[styles.iconContainer, { backgroundColor: 'rgba(251, 169, 76, 0.1)' }]}>
          <AlertTriangle color={colors.status.warning} size={24} />
        </View>
        <View style={styles.alertContent}>
          <View style={styles.titleRow}>
            <Text style={styles.alertTitle}>Atenção na Rota</Text>
            <Text style={styles.timeText}>Agora</Text>
          </View>
          <Text style={styles.alertText}>Rodovia com obras no KM 45. Reduza a velocidade em 20km/h.</Text>
        </View>
      </View>

      <View style={[styles.alertCard, { borderColor: 'rgba(0, 179, 126, 0.4)', backgroundColor: '#0A1813' }]}>
        <View style={[styles.iconContainer, { backgroundColor: 'rgba(0, 179, 126, 0.1)' }]}>
          <ShieldCheck color={colors.status.success} size={24} />
        </View>
        <View style={styles.alertContent}>
          <View style={styles.titleRow}>
            <Text style={styles.alertTitle}>Análise de IA Concluída</Text>
            <Text style={styles.timeText}>Há 15 min</Text>
          </View>
          <Text style={styles.alertText}>Câmera traseira analisou a carga. Nenhuma irregularidade detectada.</Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Ontem</Text>

      <View style={styles.alertCard}>
        <View style={styles.iconContainer}>
          <Info color={colors.textMuted} size={24} />
        </View>
        <View style={styles.alertContent}>
          <View style={styles.titleRow}>
            <Text style={styles.alertTitle}>Atualização de Frota</Text>
            <Text style={styles.timeText}>Ontem, 18:00</Text>
          </View>
          <Text style={styles.alertText}>Lembrete: O caminhão TX-2040 precisa de revisão de óleo nesta sexta.</Text>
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
