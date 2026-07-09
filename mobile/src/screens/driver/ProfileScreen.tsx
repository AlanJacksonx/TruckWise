import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { UserCircle, LogOut, ChevronRight, Truck, Settings } from 'lucide-react-native';

export default function ProfileScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView 
      style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.header}>Meu Perfil</Text>
      
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <UserCircle color={colors.textMuted} size={80} />
        </View>
        <Text style={styles.name}>João Emanuel</Text>
        <Text style={styles.role}>Motorista Titular</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>142</Text>
          <Text style={styles.statLabel}>Viagens</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>4.9</Text>
          <Text style={styles.statLabel}>Score</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>2.4k</Text>
          <Text style={styles.statLabel}>Km</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Configurações</Text>
      
      <View style={styles.menuContainer}>
        <TouchableOpacity 
          style={styles.menuItem} 
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Vehicle')}
        >
          <Truck color={colors.textMuted} size={22} style={styles.menuIcon} />
          <Text style={styles.menuText}>Veículo Atual</Text>
          <ChevronRight color="#29292E" size={20} />
        </TouchableOpacity>
        
        <View style={styles.divider} />
        
        <TouchableOpacity 
          style={styles.menuItem} 
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Preferences')}
        >
          <Settings color={colors.textMuted} size={22} style={styles.menuIcon} />
          <Text style={styles.menuText}>Preferências do App</Text>
          <ChevronRight color="#29292E" size={20} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.logoutButton}
        onPress={() => navigation.replace('Login')}
        activeOpacity={0.8}
      >
        <LogOut color={colors.status.danger} size={20} style={{ marginRight: 8 }} />
        <Text style={styles.logoutText}>Sair da Conta</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', paddingHorizontal: 24 },
  header: { color: '#FFFFFF', fontSize: 28, fontWeight: 'bold', marginBottom: 32 },
  
  profileHeader: { alignItems: 'center', marginBottom: 32 },
  avatarContainer: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#121214', borderWidth: 1, borderColor: '#29292E', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  name: { color: '#FFFFFF', fontSize: 24, fontWeight: 'bold' },
  role: { color: colors.textMuted, fontSize: 14, marginTop: 4, fontWeight: '500' },
  
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 40 },
  statBox: { backgroundColor: '#121214', flex: 1, alignItems: 'center', paddingVertical: 20, paddingHorizontal: 8, borderRadius: 12, borderWidth: 1, borderColor: '#29292E' },
  statValue: { color: '#FFFFFF', fontSize: 22, fontWeight: '900' },
  statLabel: { color: colors.textMuted, fontSize: 12, marginTop: 6, fontWeight: '500' },
  
  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  
  menuContainer: { backgroundColor: '#121214', borderRadius: 12, borderWidth: 1, borderColor: '#29292E', marginBottom: 32 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  menuIcon: { marginRight: 16 },
  menuText: { flex: 1, color: '#E1E1E6', fontSize: 15, fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#29292E', marginLeft: 54 }, // Linha de divisão que respeita o ícone
  
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 48, backgroundColor: 'transparent', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(247, 90, 104, 0.4)' },
  logoutText: { color: colors.status.danger, fontSize: 16, fontWeight: 'bold' }
});
