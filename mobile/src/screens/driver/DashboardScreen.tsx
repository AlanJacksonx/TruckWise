import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { useTrip } from '../../contexts/TripContext';
import { Truck, Navigation, MapPin, Camera, Loader2, AlertTriangle, Activity } from 'lucide-react-native';
import { apiFetch } from '../../services/api';
import { getDashboardStyles } from '../../styles/driver/DashboardStyles';

export default function DashboardScreen({ navigation }: any) {
  const { isTripActive, startTrip, endTrip, currentTrip, pastTrips, isLoading } = useTrip();
  const { preferences, user } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getDashboardStyles(theme);
  const insets = useSafeAreaInsets();

  const [lastCargo, setLastCargo] = useState<any>(null);
  const [recentAlerts, setRecentAlerts] = useState<any[]>([]);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        if (currentTrip?.id) {
          const cargos = await apiFetch(`/cargo/${currentTrip.id}`);
          if (Array.isArray(cargos) && cargos.length > 0) {
            setLastCargo(cargos[0]);
          }
        }
        const alerts = await apiFetch('/alerts');
        if (Array.isArray(alerts)) {
          setRecentAlerts(alerts.slice(0, 3));
        }
      } catch {
        // Silencioso
      }
    };
    loadSummary();
  }, [currentTrip?.id]);

  const handleStartTrip = async () => {
    await startTrip();
    navigation.navigate('GPS');
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Loader2 color={theme.primary} size={32} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerArea}>
        <Text style={styles.header}>
          Olá, {user?.name?.split(' ')[0] || currentTrip?.driver?.name?.split(' ')[0] || 'Motorista'}
        </Text>
        <Text style={styles.subtitle}>
          Motorista Titular • {user?.trucks?.[0]?.plate || currentTrip?.truck?.plate || 'TruckWise'}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Viagem Atual</Text>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconCircle}>
            <Truck color={theme.primary} size={20} />
          </View>
          <View>
            <Text style={styles.cardTitle}>
              {isTripActive ? 'Em andamento' : currentTrip ? 'Aguardando Início' : 'Sem Rota Ativa'}
            </Text>
            <Text style={styles.cardSubtitle}>
              {isTripActive
                ? `Monitoramento IA Ativo • ${currentTrip?.packagesRemaining ?? 0} pacotes`
                : currentTrip
                ? 'Próxima rota programada'
                : 'Aguardando despacho da central'}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {currentTrip ? (
          <View style={styles.routeInfo}>
            <MapPin color={theme.primary} size={16} style={{ marginRight: 8 }} />
            <Text style={styles.routeText}>
              {currentTrip.origin.split(',')[0]} → {currentTrip.destination.split(',')[0]}
            </Text>
          </View>
        ) : (
          <View
            style={{
              marginBottom: 16,
              padding: 12,
              backgroundColor: 'rgba(247, 90, 104, 0.1)',
              borderRadius: 8,
              borderWidth: 1,
              borderColor: 'rgba(247, 90, 104, 0.3)',
            }}
          >
            <Text style={{ color: theme.status.danger, fontSize: 13, fontWeight: '500', textAlign: 'center' }}>
              Você não possui uma rota autorizada no momento. Aguarde a central.
            </Text>
          </View>
        )}

        {isTripActive ? (
          <TouchableOpacity style={[styles.button, styles.endButton]} onPress={endTrip} activeOpacity={0.8}>
            <Text style={styles.buttonTextEnd}>Finalizar Viagem</Text>
          </TouchableOpacity>
        ) : currentTrip ? (
          <TouchableOpacity style={styles.button} onPress={handleStartTrip} activeOpacity={0.8}>
            <Navigation color={theme.background} size={18} style={{ marginRight: 8 }} />
            <Text style={styles.buttonText}>Iniciar Corrida</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Status da Carga via IA */}
      <Text style={styles.sectionTitle}>Visão Computacional & Câmera IoT</Text>
      <TouchableOpacity
        style={[styles.iotCard, { borderColor: theme.primary, borderWidth: 1 }]}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('Camera', { cameraId: user?.trucks?.[0]?.camera?.id || 'demo' })}
      >
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Camera color={theme.primary} size={20} />
              <Text style={styles.iotTitle}>Câmera da Caçamba (IA)</Text>
            </View>
            <Text style={{ color: theme.primary, fontWeight: 'bold', fontSize: 13 }}>
              {lastCargo ? `${lastCargo.occupancyPercentage}% ocupação` : 'Inspecionar →'}
            </Text>
          </View>
          {lastCargo && (
            <View style={{ marginTop: 10 }}>
              <View style={{ height: 6, backgroundColor: theme.surfaceHighlight, borderRadius: 4, overflow: 'hidden' }}>
                <View
                  style={{
                    width: `${Math.min(100, lastCargo.occupancyPercentage)}%`,
                    height: '100%',
                    backgroundColor: theme.primary,
                  }}
                />
              </View>
              <Text style={[styles.iotSubtitle, { marginTop: 6 }]}>
                Confiança: {Math.round(lastCargo.confidence * 100)}% • Toque para capturar nova foto
              </Text>
            </View>
          )}
          {!lastCargo && (
            <Text style={[styles.iotSubtitle, { marginTop: 6 }]}>
              Toque para abrir a inspeção de carga por IA em tempo real
            </Text>
          )}
        </View>
      </TouchableOpacity>

      {/* Últimos Alertas */}
      {recentAlerts.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Últimos Alertas</Text>
          <View style={styles.historyCard}>
            {recentAlerts.map((alert, idx) => (
              <React.Fragment key={alert.id || idx}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8 }}>
                  {alert.type === 'danger' ? (
                    <AlertTriangle color={theme.status.danger} size={18} />
                  ) : (
                    <Activity color={theme.primary} size={18} />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.text, fontWeight: 'bold', fontSize: 13 }}>{alert.title}</Text>
                    <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }} numberOfLines={2}>
                      {alert.message}
                    </Text>
                  </View>
                </View>
                {idx < recentAlerts.length - 1 && <View style={styles.divider} />}
              </React.Fragment>
            ))}
          </View>
        </>
      )}

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Últimas Viagens</Text>
      <View style={styles.historyCard}>
        {pastTrips.length === 0 ? (
          <View style={{ paddingVertical: 16 }}>
            <Text style={{ color: theme.textMuted }}>Nenhuma viagem concluída ainda.</Text>
          </View>
        ) : (
          pastTrips.slice(0, 4).map((trip, idx) => (
            <React.Fragment key={trip.id}>
              <View style={styles.historyRow}>
                <View>
                  <Text style={styles.historyDest}>
                    {trip.origin.split(',')[0]} → {trip.destination.split(',')[0]}
                  </Text>
                  <Text style={styles.historyDate}>
                    {new Date(trip.createdAt).toLocaleDateString()} • {trip.truck?.plate || 'S/N'}
                  </Text>
                </View>
                <Text style={trip.status === 'COMPLETED' ? styles.historyStatusOk : styles.historyStatusWarn}>
                  {trip.status === 'COMPLETED' ? 'Concluída' : trip.status}
                </Text>
              </View>
              {idx < Math.min(pastTrips.length, 4) - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))
        )}
      </View>
    </ScrollView>
  );
}
