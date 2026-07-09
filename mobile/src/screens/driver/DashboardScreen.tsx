import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { useTrip } from '../../contexts/TripContext';
import { Truck, CheckCircle2, Navigation, MapPin, Camera, Loader2 } from 'lucide-react-native';

export default function DashboardScreen({ navigation }: any) {
  const { isTripActive, startTrip, endTrip } = useTrip();
  const insets = useSafeAreaInsets();
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [analysisResult, setAnalysisResult] = React.useState<string | null>(null);

  const simulateCameraAnalysis = () => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setTimeout(() => {
      setIsAnalyzing(false);
      setAnalysisResult('Carga 100% segura!');
      setTimeout(() => setAnalysisResult(null), 3000);
    }, 2000);
  };

  const handleStartTrip = () => {
    startTrip();
    // Navega automaticamente para a aba do mapa!
    navigation.navigate('GPS');
  };

  return (
    <ScrollView 
      style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]} 
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerArea}>
        <Text style={styles.header}>Olá, João</Text>
        <Text style={styles.subtitle}>Motorista Titular</Text>
      </View>
      
      {/* Card Principal - Mais compacto e elegante */}
      <Text style={styles.sectionTitle}>Viagem Atual</Text>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconCircle}>
            <Truck color={colors.primary} size={20} />
          </View>
          <View>
            <Text style={styles.cardTitle}>{isTripActive ? 'Em andamento' : 'Aguardando Início'}</Text>
            <Text style={styles.cardSubtitle}>{isTripActive ? 'Monitoramento IA Ativo' : 'Próxima rota programada'}</Text>
          </View>
        </View>
        
        <View style={styles.divider} />
        
        <View style={styles.routeInfo}>
          <MapPin color={colors.textMuted} size={16} style={{ marginRight: 8 }} />
          <Text style={styles.routeText}>SP (Origem)  →  RJ (Destino)</Text>
        </View>

        {isTripActive ? (
          <TouchableOpacity style={[styles.button, styles.endButton]} onPress={endTrip} activeOpacity={0.8}>
            <Text style={styles.buttonTextEnd}>Finalizar Viagem</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleStartTrip} activeOpacity={0.8}>
            <Navigation color="#000000" size={18} style={{ marginRight: 8 }} />
            <Text style={styles.buttonText}>Iniciar Corrida</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {/* IoT Card */}
      <Text style={styles.sectionTitle}>Status do Veículo</Text>
      <View style={[styles.iotCard, analysisResult ? { borderColor: colors.status.success } : {}]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <CheckCircle2 color={colors.status.success} size={20} />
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
              <Camera color="#FFFFFF" size={16} />
              <Text style={styles.iotButtonText}>Testar</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Histórico Recente para preencher a tela com informações ricas */}
      <Text style={[styles.sectionTitle, { marginTop: 32 }]}>Últimas Viagens</Text>
      <View style={styles.historyCard}>
        <View style={styles.historyRow}>
          <View>
            <Text style={styles.historyDest}>São Paulo → Campinas</Text>
            <Text style={styles.historyDate}>Ontem, 14:30</Text>
          </View>
          <Text style={styles.historyStatusOk}>Concluída</Text>
        </View>
        
        <View style={styles.divider} />
        
        <View style={styles.historyRow}>
          <View>
            <Text style={styles.historyDest}>Belo Horizonte → SP</Text>
            <Text style={styles.historyDate}>10 Jul, 08:00</Text>
          </View>
          <Text style={styles.historyStatusOk}>Concluída</Text>
        </View>
        
        <View style={styles.divider} />
        
        <View style={styles.historyRow}>
          <View>
            <Text style={styles.historyDest}>Curitiba → São Paulo</Text>
            <Text style={styles.historyDate}>05 Jul, 18:45</Text>
          </View>
          <Text style={styles.historyStatusWarn}>Com atraso</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', paddingHorizontal: 24 },
  headerArea: { marginBottom: 24 },
  header: { color: '#FFFFFF', fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 2 },
  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 12, marginTop: 16 },
  
  card: { backgroundColor: '#121214', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#29292E' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0, 179, 126, 0.1)', justifyContent: 'center', alignItems: 'center' },
  cardTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  cardSubtitle: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  divider: { height: 1, backgroundColor: '#29292E', marginVertical: 16 },
  routeInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  routeText: { color: '#E1E1E6', fontSize: 14, fontWeight: '500' },
  
  button: { flexDirection: 'row', backgroundColor: colors.primary, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  endButton: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.status.danger },
  buttonText: { color: '#000000', fontSize: 16, fontWeight: 'bold' },
  buttonTextEnd: { color: colors.status.danger, fontSize: 16, fontWeight: 'bold' },
  
  iotCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#121214', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#29292E' },
  iotTextContainer: { marginLeft: 12, flex: 1 },
  iotTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  iotSubtitle: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  iotButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#29292E', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, gap: 6 },
  iotButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold' },
  
  historyCard: { backgroundColor: '#121214', borderRadius: 12, borderWidth: 1, borderColor: '#29292E', paddingHorizontal: 16 },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16 },
  historyDest: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  historyDate: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
  historyStatusOk: { color: colors.status.success, fontSize: 12, fontWeight: 'bold' },
  historyStatusWarn: { color: colors.status.warning, fontSize: 12, fontWeight: 'bold' },
});
