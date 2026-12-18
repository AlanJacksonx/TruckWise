import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { useTrip } from '../../contexts/TripContext';
import * as Location from 'expo-location';
import {
  Camera as CameraIcon,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Upload,
  Cpu,
} from 'lucide-react-native';
import { apiFetch, API_URL } from '../../services/api';

// Pequena imagem PNG 1x1 válida em base64 para demonstração rápida quando o ESP32 físico não está conectado
const DEMO_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAADklEQVQI12Ng+M+ACgABUgEB/8e2zAAAAABJRU5ErkJggg==';

function base64ToBlob(base64: string, mime = 'image/png'): Blob {
  const byteChars = atob(base64);
  const byteNumbers = new Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  return new Blob([new Uint8Array(byteNumbers)], { type: mime });
}

export default function CameraScreen({ navigation }: any) {
  const { preferences } = useAuth();
  const theme = themes[preferences.theme];
  const insets = useSafeAreaInsets();

  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    ok: boolean;
    hasCargo?: boolean;
    occupancy?: number;
    confidence?: number;
    engine?: string;
    message: string;
  } | null>(null);

  const [cargoHistory, setCargoHistory] = useState<any[]>([]);
  const { currentTrip } = useTrip();
  const webFileInputRef = useRef<any>(null);

  const fetchHistory = async () => {
    if (currentTrip?.id) {
      try {
        const data = await apiFetch(`/cargo/${currentTrip.id}`);
        setCargoHistory(Array.isArray(data) ? data : []);
      } catch (e) {
        console.log('Erro ao buscar histórico de carga', e);
      }
    }
  };

  useEffect(() => {
    if (currentTrip?.id) {
      fetchHistory();
    } else {
      setCargoHistory([]);
    }
  }, [currentTrip?.id]);

  const getCoordinates = async () => {
    let latitude = '-6.2605';
    let longitude = '-36.5164';
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        latitude = loc.coords.latitude.toString();
        longitude = loc.coords.longitude.toString();
      }
    } catch {
      // Usa coordenadas padrão Currais Novos / RN
    }
    return { latitude, longitude };
  };

  const sendImageToAI = async (fileBlobOrUri: Blob | File | string, fileName = 'cargo-capture.png') => {
    if (!currentTrip?.id) {
      setAnalysisResult({ ok: false, message: 'Nenhuma viagem ativa para associar a análise.' });
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const { latitude, longitude } = await getCoordinates();
      const formData = new FormData();

      if (Platform.OS === 'web') {
        if (fileBlobOrUri instanceof Blob) {
          formData.append('file', fileBlobOrUri, fileName);
        } else {
          formData.append('file', base64ToBlob(DEMO_PNG_BASE64), fileName);
        }
      } else {
        formData.append('file', {
          uri: typeof fileBlobOrUri === 'string' ? fileBlobOrUri : `data:image/png;base64,${DEMO_PNG_BASE64}`,
          name: fileName,
          type: 'image/png',
        } as any);
      }

      formData.append('tripId', currentTrip.id);
      formData.append('latitude', latitude);
      formData.append('longitude', longitude);

      const res = await fetch(`${API_URL}/cargo/scan`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || data?.error || `Erro HTTP ${res.status}`);
      }

      const status = data?.record?.cargoStatus || data?.record || {};
      const hasCargo = Boolean(status.hasCargo);
      const occupancy = Number(status.occupancyPercentage ?? 0);
      const confidence = Math.round(Number(status.confidence ?? 0.9) * 100);
      const engine = data?.record?.aiMetadata?.engine || 'ai-service';

      setAnalysisResult({
        ok: true,
        hasCargo,
        occupancy,
        confidence,
        engine,
        message: hasCargo
          ? `Carga confirmada: ${occupancy}% de ocupação (${confidence}% confiança)`
          : `Nenhuma carga identificada na caçamba (${confidence}% confiança)`,
      });

      fetchHistory();
    } catch (e: any) {
      setAnalysisResult({
        ok: false,
        message: `Erro na análise: ${e?.message || 'Falha na conexão com o backend.'}`,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSimulatedCapture = async () => {
    const dataUrl = `data:image/png;base64,${DEMO_PNG_BASE64}`;
    setPreviewUri(dataUrl);
    await sendImageToAI(base64ToBlob(DEMO_PNG_BASE64), `esp32-capture-${Date.now()}.png`);
  };

  const handleWebFileChange = async (event: any) => {
    const file: File | undefined = event?.target?.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setPreviewUri(objectUrl);
    await sendImageToAI(file, file.name);
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, marginBottom: 20 },
    backButton: { marginRight: 16, padding: 8, marginLeft: -8, borderRadius: 20, backgroundColor: theme.surfaceHighlight },
    title: { fontSize: 22, fontWeight: 'bold', color: theme.text },
    content: { flex: 1, paddingHorizontal: 24 },
    cameraContainer: {
      width: '100%',
      aspectRatio: 16 / 10,
      backgroundColor: theme.surface,
      borderRadius: 16,
      overflow: 'hidden',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 20,
      position: 'relative',
    },
    image: { width: '100%', height: '100%', resizeMode: 'cover' },
    placeholderText: { color: theme.textMuted, marginTop: 10, fontSize: 14, textAlign: 'center', paddingHorizontal: 20 },
    liveBadge: {
      position: 'absolute',
      top: 12,
      left: 12,
      backgroundColor: 'rgba(0, 219, 153, 0.2)',
      borderWidth: 1,
      borderColor: theme.primary,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    liveText: { color: theme.primary, fontWeight: 'bold', fontSize: 11 },
    button: {
      backgroundColor: theme.primary,
      paddingVertical: 15,
      borderRadius: 12,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
      gap: 8,
    },
    secondaryButton: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 14,
      borderRadius: 12,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
      gap: 8,
    },
    buttonText: { color: theme.background, fontSize: 15, fontWeight: 'bold' },
    secondaryButtonText: { color: theme.text, fontSize: 15, fontWeight: '600' },
    resultContainer: {
      padding: 16,
      backgroundColor: theme.surface,
      borderRadius: 14,
      borderWidth: 1,
      marginBottom: 20,
    },
    historyTitle: { fontSize: 17, fontWeight: 'bold', color: theme.text, marginBottom: 12, marginTop: 4 },
    historyCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 14,
      borderRadius: 12,
      marginBottom: 10,
    },
    historyHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    historyStatus: { fontWeight: 'bold', fontSize: 14 },
    historyDate: { color: theme.textMuted, fontSize: 12 },
    historyDetail: { color: theme.textMuted, fontSize: 13 },
  });

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ChevronLeft color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.title}>Inspeção de Carga (IA)</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.cameraContainer}>
          {previewUri ? (
            <Image source={{ uri: previewUri }} style={styles.image} />
          ) : (
            <View style={{ alignItems: 'center' }}>
              <Cpu color={theme.primary} size={38} />
              <Text style={styles.placeholderText}>
                Pronto para capturar imagem da caçamba ou enviar foto para o motor de IA
              </Text>
            </View>
          )}
          <View style={styles.liveBadge}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: theme.primary }} />
            <Text style={styles.liveText}>IA ATIVA</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, isAnalyzing && { opacity: 0.7 }]}
          onPress={handleSimulatedCapture}
          disabled={isAnalyzing}
        >
          {isAnalyzing ? (
            <ActivityIndicator color={theme.background} />
          ) : (
            <CameraIcon color={theme.background} size={20} />
          )}
          <Text style={styles.buttonText}>
            {isAnalyzing ? 'Analisando Carga com IA...' : 'Capturar & Analisar Caçamba (IA)'}
          </Text>
        </TouchableOpacity>

        {Platform.OS === 'web' && (
          <>
            <input
              ref={webFileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleWebFileChange}
            />
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => webFileInputRef.current?.click()}
              disabled={isAnalyzing}
            >
              <Upload color={theme.primary} size={18} />
              <Text style={styles.secondaryButtonText}>Enviar Foto do Computador para IA</Text>
            </TouchableOpacity>
          </>
        )}

        {analysisResult && (
          <View
            style={[
              styles.resultContainer,
              {
                borderColor: !analysisResult.ok
                  ? theme.status.danger
                  : analysisResult.hasCargo
                  ? theme.status.success
                  : theme.status.warning,
              },
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {analysisResult.ok ? (
                <CheckCircle2 color={theme.status.success} size={22} />
              ) : (
                <AlertTriangle color={theme.status.danger} size={22} />
              )}
              <Text style={{ color: theme.text, fontWeight: 'bold', fontSize: 14, flex: 1 }}>
                {analysisResult.message}
              </Text>
            </View>
            {analysisResult.ok && analysisResult.occupancy !== undefined && (
              <View style={{ marginTop: 12 }}>
                <View style={{ height: 8, backgroundColor: theme.surfaceHighlight, borderRadius: 4, overflow: 'hidden' }}>
                  <View
                    style={{
                      width: `${Math.min(100, Math.max(0, analysisResult.occupancy))}%`,
                      height: '100%',
                      backgroundColor: theme.primary,
                    }}
                  />
                </View>
                <Text style={{ color: theme.textMuted, fontSize: 11, marginTop: 6 }}>
                  Motor: {analysisResult.engine === 'ai-service' ? 'Visão Computacional (FastAPI)' : 'Simulador Inteligente TruckWise'}
                </Text>
              </View>
            )}
          </View>
        )}

        <Text style={styles.historyTitle}>Histórico da Viagem Atual ({cargoHistory.length})</Text>
        {cargoHistory.length === 0 ? (
          <Text style={{ color: theme.textMuted, fontSize: 13 }}>Nenhuma inspeção registrada nesta viagem.</Text>
        ) : (
          cargoHistory.map((item, idx) => (
            <View key={item.id || idx} style={styles.historyCard}>
              <View style={styles.historyHeader}>
                <Text
                  style={[
                    styles.historyStatus,
                    { color: item.hasCargo ? theme.status.success : theme.status.danger },
                  ]}
                >
                  {item.hasCargo ? `Carga Detectada (${item.occupancyPercentage}%)` : 'Nenhuma Carga'}
                </Text>
                <Text style={styles.historyDate}>{new Date(item.createdAt).toLocaleTimeString()}</Text>
              </View>
              <Text style={styles.historyDetail}>
                Confiança: {Math.round((item.confidence || 0) * 100)}% • ID: {item.transactionId}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
