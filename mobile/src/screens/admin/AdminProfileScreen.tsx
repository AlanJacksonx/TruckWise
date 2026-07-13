import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getAdminProfileStyles } from '../../styles/admin/AdminProfileStyles';
import { LogOut, Shield, ChevronRight, BarChart3, Users, Settings } from 'lucide-react-native';
import { apiFetch } from '../../services/api';

export default function AdminProfileScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const [totalDrivers, setTotalDrivers] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const { preferences, logout } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getAdminProfileStyles(theme);

  const fetchProfileData = async () => {
    try {
      const driversData = await apiFetch('/users/drivers');
      setTotalDrivers(driversData?.length || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfileData();
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={{ paddingTop: Math.max(insets.top + 16, 32), paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
    >
      <Text style={styles.header}>Gestão</Text>
      
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <Shield color={theme.primary} size={48} />
        </View>
        <Text style={styles.name}>Administrador</Text>
        <Text style={styles.role}>Gestor de Operações • {totalDrivers} Motoristas</Text>
      </View>

      <Text style={styles.sectionTitle}>Relatórios Avançados</Text>
      
      <View style={styles.menuContainer}>
        <TouchableOpacity 
          style={styles.menuItem} 
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Reports', { type: 'desempenho' })}
        >
          <BarChart3 color={theme.textMuted} size={22} style={styles.menuIcon} />
          <Text style={styles.menuText}>Desempenho da Frota</Text>
          <ChevronRight color={theme.textMuted} size={20} />
        </TouchableOpacity>
        
        <View style={styles.divider} />
        
        <TouchableOpacity 
          style={styles.menuItem} 
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Reports', { type: 'motoristas' })}
        >
          <Users color={theme.textMuted} size={22} style={styles.menuIcon} />
          <Text style={styles.menuText}>Relatório de Motoristas</Text>
          <ChevronRight color={theme.textMuted} size={20} />
        </TouchableOpacity>
        
        <View style={styles.divider} />
        
        <TouchableOpacity 
          style={styles.menuItem} 
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Preferences')}
        >
          <Settings color={theme.textMuted} size={22} style={styles.menuIcon} />
          <Text style={styles.menuText}>Preferências do App</Text>
          <ChevronRight color={theme.textMuted} size={20} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.logoutButton}
        onPress={() => {
          logout();
          navigation.replace('Login');
        }}
        activeOpacity={0.8}
      >
        <LogOut color={theme.status.danger} size={20} style={{ marginRight: 8 }} />
        <Text style={styles.logoutText}>Sair da Conta</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

