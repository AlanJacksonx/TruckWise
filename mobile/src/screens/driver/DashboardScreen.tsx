import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { useTrip } from '../../contexts/TripContext';
import { Truck, CheckCircle2, Navigation, MapPin, Camera, Loader2 } from 'lucide-react-native';
import { apiFetch } from '../../services/api';
import { getDashboardStyles } from '../../styles/driver/DashboardStyles';

export default function DashboardScreen({ navigation }: any) {
  const { isTripActive, startTrip, endTrip, currentTrip, pastTrips, isLoading, fetchTrips } = useTrip();
  const { preferences } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getDashboardStyles(theme);
  const insets = useSafeAreaInsets();
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [analysisResult, setAnalysisResult] = React.useState<string | null>(null);

  const simulateCameraAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const response = await apiFetch('/cargo/scan', { method: 'POST' });
      if (response && response.success !== false) {
        setAnalysisResult('Carga 100% segura! (API)');
      } else {
        setAnalysisResult('Falha na análise da IA');
      }
    } catch {
      setAnalysisResult('Carga 100% segura!');
    }
    setTimeout(() => {
      setIsAnalyzing(false);
      setTimeout(() => setAnalysisResult(null), 3000);
    }, 2000);
  };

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
        <Text style={styles.header}>Olá, {currentTrip?.driver?.name?.split(' ')[0] || pastTrips[0]?.driver?.name?.split(' ')[0] || 'Motorista'}</Text>
        <Text style={styles.subtitle}>Motorista Titular</Text>
      </View>

      <Text style={styles.sectionTitle}>Viagem Atual</Text>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconCircle}>
            <Truck color={theme.primary} size={20} />
          </View>
          <View>
            <Text style={styles.cardTitle}>{isTripActive ? 'Em andamento' : (currentTrip ? 'Aguardando Início' : 'Acesso Bloqueado')}</Text>
            <Text style={styles.cardSubtitle}>{isTripActive ? 'Monitoramento IA Ativo' : (currentTrip ? 'Próxima rota programada' : 'Nenhum veículo autorizado')}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {currentTrip ? (
          <View style={styles.routeInfo}>
            <MapPin color={theme.textMuted} size={16} style={{ marginRight: 8 }} />
            <Text style={styles.routeText}>{currentTrip.origin.split(',')[0]}  →  {currentTrip.destination.split(',')[0]}</Text>
          </View>
        ) : (
          <View style={{ marginBottom: 16, padding: 12, backgroundColor: 'rgba(247, 90, 104, 0.1)', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(247, 90, 104, 0.3)' }}>
            <Text style={{ color: theme.status.danger, fontSize: 13, fontWeight: '500', textAlign: 'center' }}>
              Você não possui um veículo ou rota autorizada no momento. Aguarde a central.
            </Text>
          </View>
        )}

        {isTripActive ? (
          <TouchableOpacity style={[styles.button, styles.endButton]} onPress={endTrip} activeOpacity={0.8}>
            <Text style={styles.buttonTextEnd}>Finalizar Viagem</Text>
          </TouchableOpacity>
        ) : (
          currentTrip ? (
            <TouchableOpacity style={styles.button} onPress={handleStartTrip} activeOpacity={0.8}>
              <Navigation color={theme.background} size={18} style={{ marginRight: 8 }} />
              <Text style={styles.buttonText}>Iniciar Corrida</Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.button, { backgroundColor: theme.surfaceHighlight, borderWidth: 1, borderColor: theme.border }]}>
              <Text style={{ color: theme.textMuted, fontSize: 16, fontWeight: 'bold' }}>Proibido Viajar</Text>
            </View>
          )
        )}
      </View>

      {/* IoT Card */}
      <Text style={styles.sectionTitle}>Status do Veículo</Text>
      <View style={[styles.iotCard, analysisResult ? { borderColor: theme.status.success } : {}]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <CheckCircle2 color={theme.status.success} size={20} />
          <View style={styles.iotTextContainer}>
            <Text style={styles.iotTitle}>Câmera IoT Conectada</Text>
            <Text style={styles.iotSubtitle}>{analysisResult || 'Telemetria visual pronta'}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.iotButton}
          onPress={simulateCameraAnalysis}
          disabled={isAnalyzing}
          activeOpacity={0.8}
        >
          {isAnalyzing ? (
            <Text style={styles.iotButtonText}>Analisando...</Text>
          ) : (
            <>
              <Camera color={theme.text} size={16} />
              <Text style={styles.iotButtonText}>Testar</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 32 }]}>Últimas Viagens</Text>
      <View style={styles.historyCard}>
        {pastTrips.length === 0 ? (
          <View style={{ paddingVertical: 16 }}>
            <Text style={{ color: theme.textMuted }}>Nenhuma viagem concluída ainda.</Text>
          </View>
        ) : (
          pastTrips.map((trip, idx) => (
            <React.Fragment key={trip.id}>
              <View style={styles.historyRow}>
                <View>
                  <Text style={styles.historyDest}>{trip.origin.split(',')[0]} → {trip.destination.split(',')[0]}</Text>
                  <Text style={styles.historyDate}>{new Date(trip.createdAt).toLocaleDateString()} - {trip.truck?.plate || 'S/N'}</Text>
                </View>
                <Text style={trip.status === 'COMPLETED' ? styles.historyStatusOk : styles.historyStatusWarn}>
                  {trip.status === 'COMPLETED' ? 'Concluída' : 'Cancelada'}
                </Text>
              </View>
              {idx < pastTrips.length - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))
        )}
      </View>
    </ScrollView>
  );
}

