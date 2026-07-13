import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getPreferencesStyles } from '../../styles/driver/PreferencesStyles';
import { ChevronLeft, Bell, Moon, Map, Shield } from 'lucide-react-native';
export default function PreferencesScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { preferences, updatePreferences } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getPreferencesStyles(theme);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color={theme.text} size={28} />
        </TouchableOpacity>
        <Text style={styles.header}>Preferências</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

        <Text style={styles.sectionTitle}>Geral</Text>
        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuItem} onPress={() => updatePreferences({ theme: preferences.theme === 'dark' ? 'light' : 'dark' })} activeOpacity={0.8}>
            <View style={styles.iconWrapper}>
              <Moon color={theme.textMuted} size={20} />
            </View>
            <View style={styles.textWrapper}>
              <Text style={styles.menuText}>Modo Escuro</Text>
              <Text style={styles.menuSubText}>Forçar tema escuro sempre</Text>
            </View>
            <Switch
              value={preferences.theme === 'dark'}
              onValueChange={(val) => updatePreferences({ theme: val ? 'dark' : 'light' })}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.menuItem} onPress={() => updatePreferences({ pushNotifications: !preferences.pushNotifications })} activeOpacity={0.8}>
            <View style={styles.iconWrapper}>
              <Bell color={theme.textMuted} size={20} />
            </View>
            <View style={styles.textWrapper}>
              <Text style={styles.menuText}>Notificações Push</Text>
              <Text style={styles.menuSubText}>Alertas de trânsito e base</Text>
            </View>
            <Switch
              value={preferences.pushNotifications}
              onValueChange={(val) => updatePreferences({ pushNotifications: val })}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Navegação</Text>
        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuItem} onPress={() => updatePreferences({ autoNavigation: !preferences.autoNavigation })} activeOpacity={0.8}>
            <View style={styles.iconWrapper}>
              <Map color={theme.textMuted} size={20} />
            </View>
            <View style={styles.textWrapper}>
              <Text style={styles.menuText}>Auto-Navegação</Text>
              <Text style={styles.menuSubText}>Abrir GPS ao iniciar viagem</Text>
            </View>
            <Switch
              value={preferences.autoNavigation}
              onValueChange={(val) => updatePreferences({ autoNavigation: val })}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </TouchableOpacity>
        </View>



      </ScrollView>
    </View>
  );
}

