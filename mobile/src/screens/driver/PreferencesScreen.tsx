import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { ChevronLeft, Bell, Moon, Map, Shield } from 'lucide-react-native';

export default function PreferencesScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [autoNav, setAutoNav] = useState(true);
  const [shareData, setShareData] = useState(false);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color="#FFFFFF" size={28} />
        </TouchableOpacity>
        <Text style={styles.header}>Preferências</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        <Text style={styles.sectionTitle}>Geral</Text>
        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuItem} onPress={() => setDarkMode(!darkMode)} activeOpacity={0.8}>
            <View style={styles.iconWrapper}>
              <Moon color={colors.textMuted} size={20} />
            </View>
            <View style={styles.textWrapper}>
              <Text style={styles.menuText}>Modo Escuro</Text>
              <Text style={styles.menuSubText}>Forçar tema escuro sempre</Text>
            </View>
            <Switch 
              value={darkMode} 
              onValueChange={setDarkMode}
              trackColor={{ false: '#29292E', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </TouchableOpacity>
          
          <View style={styles.divider} />
          
          <TouchableOpacity style={styles.menuItem} onPress={() => setNotifications(!notifications)} activeOpacity={0.8}>
            <View style={styles.iconWrapper}>
              <Bell color={colors.textMuted} size={20} />
            </View>
            <View style={styles.textWrapper}>
              <Text style={styles.menuText}>Notificações Push</Text>
              <Text style={styles.menuSubText}>Alertas de trânsito e base</Text>
            </View>
            <Switch 
              value={notifications} 
              onValueChange={setNotifications}
              trackColor={{ false: '#29292E', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Navegação</Text>
        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuItem} onPress={() => setAutoNav(!autoNav)} activeOpacity={0.8}>
            <View style={styles.iconWrapper}>
              <Map color={colors.textMuted} size={20} />
            </View>
            <View style={styles.textWrapper}>
              <Text style={styles.menuText}>Auto-Navegação</Text>
              <Text style={styles.menuSubText}>Abrir GPS ao iniciar viagem</Text>
            </View>
            <Switch 
              value={autoNav} 
              onValueChange={setAutoNav}
              trackColor={{ false: '#29292E', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </TouchableOpacity>
        </View>



      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', paddingHorizontal: 24 },
  
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 },
  backBtn: { padding: 4, marginLeft: -4 },
  header: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold' },
  
  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 16, marginTop: 12 },
  
  menuContainer: { backgroundColor: '#121214', borderRadius: 12, borderWidth: 1, borderColor: '#29292E', marginBottom: 24 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  iconWrapper: { marginRight: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: '#1A1A1E', justifyContent: 'center', alignItems: 'center' },
  textWrapper: { flex: 1, marginRight: 12 },
  menuText: { color: '#E1E1E6', fontSize: 16, fontWeight: '600' },
  menuSubText: { color: colors.textMuted, fontSize: 12, marginTop: 2, fontWeight: '500' },
  divider: { height: 1, backgroundColor: '#29292E', marginLeft: 72 }, 
});
