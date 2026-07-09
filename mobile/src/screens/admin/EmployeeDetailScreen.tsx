import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../../theme/colors';
import { ChevronLeft, UserCircle, Star, Truck } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function EmployeeDetailScreen({ route, navigation }: any) {
  const insets = useSafeAreaInsets();
  
  // Dados mockados de fallback caso route.params seja undefined
  const employee = route?.params?.employee || {
    name: 'João Emanuel',
    role: 'Motorista Nível 3',
    status: 'Em Rota'
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}>
      <View style={styles.navHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
          <ChevronLeft color="#FFFFFF" size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ficha do Colaborador</Text>
        <View style={{ width: 28 }} />
      </View>
      
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <UserCircle color={colors.textMuted} size={64} />
        </View>
        <Text style={styles.name}>{employee.name}</Text>
        <Text style={styles.role}>{employee.role}</Text>
        
        <View style={[styles.statusBadge, { backgroundColor: 'rgba(0, 219, 153, 0.1)' }]}>
          <Text style={[styles.statusText, { color: colors.status.success }]}>{employee.status}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Histórico Recente</Text>

      <View style={styles.card}>
        <View style={styles.historyRow}>
          <View style={styles.iconWrapper}>
            <Truck color={colors.textMuted} size={20} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.historyTitle}>São Paulo ➔ Rio de Janeiro</Text>
            <Text style={styles.historySubtitle}>Concluída sem avarias</Text>
          </View>
        </View>
        
        <View style={styles.divider} />
        
        <View style={styles.historyRow}>
          <View style={[styles.iconWrapper, { backgroundColor: 'rgba(251, 169, 76, 0.1)' }]}>
            <Star color={colors.status.warning} size={20} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.historyTitle}>Belo Horizonte ➔ São Paulo</Text>
            <Text style={styles.historySubtitle}>2 Alertas de Velocidade Moderada</Text>
          </View>
        </View>
        
        <View style={styles.divider} />
        
        <View style={styles.scoreRow}>
          <Text style={styles.scoreLabel}>Score Geral (IA)</Text>
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreValue}>4.9 / 5.0</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', paddingHorizontal: 24 },
  
  navHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 },
  backBtn: { padding: 4, marginLeft: -4 },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  
  profileHeader: { alignItems: 'center', marginBottom: 40 },
  avatarContainer: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#121214', borderWidth: 1, borderColor: '#29292E', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  name: { color: '#FFFFFF', fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  role: { color: colors.textMuted, fontSize: 15, fontWeight: '500', marginBottom: 12 },
  
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  statusText: { fontSize: 14, fontWeight: 'bold' },

  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 16 },

  card: { backgroundColor: '#121214', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#29292E' },
  historyRow: { flexDirection: 'row', alignItems: 'center' },
  iconWrapper: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1A1A1E', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  historyTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  historySubtitle: { color: colors.textMuted, fontSize: 13, marginTop: 2, fontWeight: '500' },
  
  divider: { height: 1, backgroundColor: '#29292E', marginVertical: 16 },
  
  scoreRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  scoreLabel: { color: '#E1E1E6', fontSize: 16, fontWeight: 'bold' },
  scoreBadge: { backgroundColor: 'rgba(0, 219, 153, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  scoreValue: { color: colors.status.success, fontSize: 15, fontWeight: 'bold' }
});
