import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { UserCircle, Star, ChevronRight } from 'lucide-react-native';

const EMPLOYEES = [
  {
    id: 1,
    name: 'João Emanuel',
    role: 'Motorista Titular',
    rating: 4.9,
    tripsCount: 142,
    status: 'Em Rota',
    statusColor: colors.primary,
    statusBg: 'rgba(0, 219, 153, 0.1)'
  },
  {
    id: 2,
    name: 'Carlos Silva',
    role: 'Motorista Nível 2',
    rating: 4.7,
    tripsCount: 89,
    status: 'Atrasado',
    statusColor: colors.status.warning,
    statusBg: 'rgba(251, 169, 76, 0.1)'
  },
  {
    id: 3,
    name: 'Felipe Martins',
    role: 'Motorista Nível 3',
    rating: 5.0,
    tripsCount: 21,
    status: 'Em Folga',
    statusColor: colors.textMuted,
    statusBg: '#29292E'
  }
];

export default function EmployeesListScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView 
      style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerArea}>
        <Text style={styles.header}>Motoristas</Text>
        <Text style={styles.subtitle}>Gestão da sua equipe em campo</Text>
      </View>
      
      {EMPLOYEES.map(emp => (
        <TouchableOpacity 
          key={emp.id}
          style={styles.driverCard} 
          onPress={() => navigation.navigate('EmployeeDetail', { employee: emp })} 
          activeOpacity={0.8}
        >
          <View style={styles.avatarPlaceholder}>
            <UserCircle color={colors.textMuted} size={40} />
          </View>
          <View style={styles.driverInfo}>
            <Text style={styles.driverName}>{emp.name}</Text>
            <View style={styles.ratingRow}>
              <Star color={colors.status.warning} size={14} fill={colors.status.warning} />
              <Text style={styles.ratingText}>{emp.rating.toFixed(1)}</Text>
              <Text style={styles.tripsText}>• {emp.tripsCount} viagens</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: emp.statusBg }]}>
            <Text style={[styles.statusText, { color: emp.statusColor }]}>{emp.status}</Text>
          </View>
          <ChevronRight color={colors.textMuted} size={20} style={{ marginLeft: 12 }} />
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
  
  driverCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#121214', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#29292E', marginBottom: 12 },
  avatarPlaceholder: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#1A1A1E', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  
  driverInfo: { flex: 1 },
  driverName: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold', marginLeft: 4 },
  tripsText: { color: colors.textMuted, fontSize: 13, fontWeight: '500', marginLeft: 4 },
  
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 12, fontWeight: 'bold' },
});
