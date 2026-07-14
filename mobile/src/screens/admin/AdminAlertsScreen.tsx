import React from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getAdminAlertsStyles } from '../../styles/admin/AdminAlertsStyles';
import { AlertTriangle, Info, ShieldCheck, MapPin } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiFetch } from '../../services/api';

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

export default function AdminAlertsScreen() {
  const insets = useSafeAreaInsets();
  const [alerts, setAlerts] = React.useState<any[]>([]);
  const [refreshing, setRefreshing] = React.useState(false);
  const { preferences, user } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getAdminAlertsStyles(theme);

  const fetchAlerts = async () => {
    try {
      const adminId = user?.id;
      if (!adminId) return;

      const [data, myDrivers] = await Promise.all([
        apiFetch('/alerts'),
        apiFetch(`/users/drivers/${adminId}`)
      ]);

      if (data && myDrivers) {
        const myDriverIds = myDrivers.map((d: any) => d.id);

        // Admin Filter: Only show critical alerts (danger, warning) that impact safety and revenue
        // AND belong to trips from drivers managed by this Admin
        const criticalAlerts = data.filter((a: any) => 
          (a.type === 'danger' || a.type === 'warning') &&
          a.trip && myDriverIds.includes(a.trip.driverId)
        );

        // Deduplicação Inteligente: agrupar por título e viagem
        const deduplicated = [];
        const seen = new Map();

        for (const alert of criticalAlerts) {
          const key = `${alert.tripId}-${alert.title}`;
          if (!seen.has(key)) {
            seen.set(key, { ...alert, count: 1 });
            deduplicated.push(seen.get(key));
          } else {
            seen.get(key).count += 1;
          }
        }

        setAlerts(deduplicated);
        
        // Mark unread critical alerts as read for the admin
        const unreadIds = criticalAlerts.filter((a: any) => !a.isRead).map((a: any) => a.id);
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
    }, [])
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
    if (type === 'success') return { backgroundColor: 'rgba(0, 219, 153, 0.1)' };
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
          <Text style={styles.header}>Alertas Globais</Text>
          <Text style={styles.subtitle}>Notificações críticas de toda a frota</Text>
        </View>

        <Text style={styles.sectionTitle}>Recentes</Text>

        {alerts.length === 0 ? (
          <Text style={{ color: theme.textMuted, marginTop: 24, textAlign: 'center' }}>Nenhum alerta crítico no momento.</Text>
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
                {alert.trip && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                    <MapPin color={theme.textMuted} size={12} style={{ marginRight: 4 }} />
                    <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                      {alert.trip.origin.split(',')[0]} → {alert.trip.destination.split(',')[0]}
                    </Text>
                  </View>
                )}
                <Text style={styles.alertText}>{alert.message}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
  );
}

