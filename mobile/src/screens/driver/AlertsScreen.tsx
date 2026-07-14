import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getAlertsStyles } from '../../styles/driver/AlertsStyles';
import { AlertTriangle, Info, ShieldCheck, Activity } from 'lucide-react-native';
import { apiFetch } from '../../services/api';
import { useTrip } from '../../contexts/TripContext';
import { useFocusEffect } from '@react-navigation/native';

const formatTime = (isoString?: string) => {
  if (!isoString) return 'Agora mesmo';
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  if (isNaN(diffMs)) return 'Agora mesmo';
  
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);

  if (diffMins < 1) return 'Agora mesmo';
  if (diffMins < 60) return `Há ${diffMins} min`;
  if (diffHours < 24) return `Há ${diffHours}h`;
  return 'Há ' + Math.floor(diffHours / 24) + ' dias';
};

export default function AlertsScreen() {
  const insets = useSafeAreaInsets();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const { preferences } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getAlertsStyles(theme);

  const { currentTrip, pastTrips } = useTrip();

  const fetchAlerts = async () => {
    try {
      const data = await apiFetch('/alerts');
      if (data) {
        // Apenas a viagem atual + últimas 3 viagens
        const recentPastTrips = pastTrips.slice(0, 3);
        const driverTripIds = [currentTrip?.id, ...recentPastTrips.map((t: any) => t.id)].filter(Boolean);
        
        let filteredAlerts = data.filter((alert: any) => driverTripIds.includes(alert.tripId));

        // Deduplicação Inteligente: agrupar por título na mesma viagem
        const deduplicated = [];
        const seen = new Map();

        // Como a API retorna orderBy createdAt DESC, os primeiros são os mais recentes
        for (const alert of filteredAlerts) {
          const key = `${alert.tripId}-${alert.title}`;
          if (!seen.has(key)) {
            seen.set(key, { ...alert, count: 1 });
            deduplicated.push(seen.get(key));
          } else {
            seen.get(key).count += 1;
          }
        }

        setAlerts(deduplicated);

        // Mark unread alerts as read
        const unreadIds = filteredAlerts.filter((a: any) => !a.isRead).map((a: any) => a.id);
        for (const id of unreadIds) {
          apiFetch(`/alerts/${id}/read`, { method: 'PUT' }).catch(() => {});
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAlerts();
    setRefreshing(false);
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchAlerts();
    }, [currentTrip, pastTrips])
  );

  const getIcon = (type: string) => {
    if (type === 'danger') return <AlertTriangle color={theme.status.danger} size={24} />;
    if (type === 'warning') return <AlertTriangle color={theme.status.warning} size={24} />;
    if (type === 'success') return <ShieldCheck color={theme.status.success} size={24} />;
    return <Info color={theme.primary} size={24} />;
  };

  const getCardStyle = (type: string) => {
    if (type === 'danger') return { borderColor: theme.status.danger, backgroundColor: theme.surface };
    if (type === 'warning') return { borderColor: theme.status.warning, backgroundColor: theme.surface };
    if (type === 'success') return { borderColor: theme.status.success, backgroundColor: theme.surface };
    return { borderColor: theme.border, backgroundColor: theme.surface };
  };

  const getIconContainerStyle = (type: string) => {
    if (type === 'danger') return { backgroundColor: 'rgba(247, 90, 104, 0.1)' };
    if (type === 'warning') return { backgroundColor: 'rgba(251, 169, 76, 0.1)' };
    if (type === 'success') return { backgroundColor: 'rgba(0, 179, 126, 0.1)' };
    return { backgroundColor: 'rgba(225, 225, 230, 0.1)' };
  };

  return (
      <ScrollView 
        style={styles.container}
        contentContainerStyle={{ paddingTop: Math.max(insets.top + 16, 32), paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
      >
        <View style={styles.headerArea}>
          <Text style={styles.header}>Notificações</Text>
          <Text style={styles.subtitle}>Alertas e comunicados da central</Text>
        </View>
        
        <Text style={styles.sectionTitle}>Recentes</Text>

        {alerts.length === 0 ? (
          <Text style={{ color: theme.textMuted, marginTop: 24, textAlign: 'center' }}>Nenhuma notificação no momento.</Text>
        ) : (
          alerts.map(alert => (
            <View key={alert.id} style={[styles.alertCard, getCardStyle(alert.type)]}>
              <View style={[styles.iconContainer, getIconContainerStyle(alert.type)]}>
                {getIcon(alert.type)}
              </View>
              <View style={styles.alertContent}>
                <View style={styles.titleRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <Text style={[styles.alertTitle, { flexShrink: 1 }]} numberOfLines={1}>{alert.title}</Text>
                    {alert.count > 1 && (
                      <View style={{ backgroundColor: theme.primary, borderRadius: 12, paddingHorizontal: 6, paddingVertical: 2, marginLeft: 8 }}>
                        <Text style={{ color: theme.background, fontSize: 10, fontWeight: 'bold' }}>{alert.count}x</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.timeText}>{formatTime(alert.createdAt)}</Text>
                </View>
                <Text style={styles.alertText}>{alert.message}</Text>
              </View>
            </View>
          ))
        )}
        
      </ScrollView>
  );
}

