import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { useTrip } from '../../contexts/TripContext';
import * as Location from 'expo-location';
import * as FileSystem from 'expo-file-system/legacy';
import { Camera as CameraIcon, AlertTriangle, CheckCircle2, ChevronLeft, Loader2, RefreshCw } from 'lucide-react-native';
import { apiFetch, API_URL } from '../../services/api';

export default function CameraScreen({ route, navigation }: any) {
  const { cameraId } = route.params || {};
  const { preferences, user } = useAuth();
  const theme = themes[preferences.theme];
  const insets = useSafeAreaInsets();
  
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [cameraIp, setCameraIp] = useState('10.218.170.31'); // IP atualizado do Hotspot do celular

  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [capturedBase64, setCapturedBase64] = useState<string | null>(null);
  const [step, setStep] = useState<'VIEWING' | 'CAPTURED'>('VIEWING');

  const [cargoHistory, setCargoHistory] = useState<any[]>([]);
  const { currentTrip } = useTrip();

  const fetchHistory = async () => {
    if (currentTrip) {
      try {
        const data = await apiFetch(`/cargo/${currentTrip.id}`);
        setCargoHistory(data || []);
      } catch (e) {
        console.log('Erro ao buscar histórico', e);
      }
    }
  };

  useEffect(() => {
    if (currentTrip) {
      fetchHistory();
    } else {
      setCargoHistory([]); // Limpa o histórico se não houver viagem ativa
    }
  }, [currentTrip]);

  // useEffect(() => {
  //   if (user?.trucks && user.trucks.length > 0 && user.trucks[0].camera) {
  //     if (user.trucks[0].camera.ipAddress) {
  //       setCameraIp(user.trucks[0].camera.ipAddress);
  //     }
  //   }
  // }, [user]);

  const analyzeBackground = async (url: string) => {
    if (!currentTrip) return;
    try {
      const fileUri = FileSystem.documentDirectory + 'bg_capture.jpg';
      const downloadRes = await FileSystem.downloadAsync(url, fileUri);
      if (downloadRes.status !== 200) return;

      let latitude = '-23.5505';
      let longitude = '-46.6333';
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({});
          latitude = loc.coords.latitude.toString();
          longitude = loc.coords.longitude.toString();
        }
      } catch (e) {}

      const uploadRes = await FileSystem.uploadAsync(
        `${API_URL}/cargo/scan`,
        fileUri,
        {
          httpMethod: 'POST',
          uploadType: FileSystem.FileSystemUploadType.MULTIPART,
          fieldName: 'file',
          parameters: {
            tripId: currentTrip.id,
            latitude: latitude,
            longitude: longitude,
          },
        }
      );
      
      if (uploadRes.status === 200 || uploadRes.status === 201) {
        fetchHistory(); // Atualiza a tela discretamente
      }
    } catch (e) {
      console.log('Background analysis error', e);
    }
  };

  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    let mounted = true;

    if (step === 'CAPTURED') return;

    const setCameraInterval = async (ms: number) => {
      try {
        await fetch(`http://${cameraIp}/config?ms=${ms}`);
      } catch (e) { }
    };

    const fetchImage = () => {
      if (!mounted) return;
      const newUrl = `http://${cameraIp}/photo.jpg?t=${Date.now()}`;
      setPhotoUrl(newUrl);
      analyzeBackground(newUrl); // Dispara a IA em background sem travar a tela
    };

    const setupCamera = async () => {
      await setCameraInterval(5000); 
      fetchImage(); 
      intervalId = setInterval(fetchImage, 5000);
    };

    setupCamera();

    return () => {
      mounted = false;
      if (intervalId) clearInterval(intervalId);
      setCameraInterval(30000);
    };
  }, [cameraIp, step, currentTrip]);

  const handleTestCamera = async () => {
    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      if (!currentTrip) throw new Error('Nenhuma viagem ativa.');

      // 1. Pega a foto da câmera local e salva no celular
      const imageUrl = `http://${cameraIp}/photo.jpg?t=${Date.now()}`;
      const fileUri = FileSystem.documentDirectory + 'capture.jpg';
      const downloadRes = await FileSystem.downloadAsync(imageUrl, fileUri);
      
      if (downloadRes.status !== 200) throw new Error('Falha ao capturar da câmera');

      // Mostra a foto congelada na tela usando o arquivo local
      setCapturedBase64(fileUri);
      setStep('CAPTURED');

      let latitude = '-23.5505';
      let longitude = '-46.6333';
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({});
          latitude = loc.coords.latitude.toString();
          longitude = loc.coords.longitude.toString();
        }
      } catch (e) {
        console.log("Usando coordenadas padrão (falha no GPS)");
      }

      // 2. Prepara e envia para a IA usando upload nativo do Expo
      const uploadRes = await FileSystem.uploadAsync(
        `${API_URL}/cargo/scan`,
        fileUri,
        {
          httpMethod: 'POST',
          uploadType: FileSystem.FileSystemUploadType.MULTIPART,
          fieldName: 'file',
          parameters: {
            tripId: currentTrip.id,
            latitude: latitude,
            longitude: longitude,
          },
        }
      );

      if (uploadRes.status === 200 || uploadRes.status === 201) {
        const responseData = JSON.parse(uploadRes.body);
        if (responseData && responseData.record) {
          const hasCargo = responseData.record.hasCargo;
          setAnalysisResult(hasCargo ? 'Carga detectada com sucesso!' : 'Nenhuma carga identificada.');
          fetchHistory();
        } else {
          throw new Error('Resposta inválida da IA.');
        }
      } else {
        throw new Error(`Erro do servidor: ${uploadRes.status}`);
      }
    } catch (e: any) {
      setAnalysisResult(`Erro: ${e.message || 'Falha na conexão com a IA.'}`);
    } finally {
      setIsAnalyzing(false);
      // Volta pro modo Live após 5 segundos
      setTimeout(() => {
        setStep('VIEWING');
        setCapturedBase64(null);
      }, 5000);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 24,
      marginBottom: 20,
    },
    backButton: {
      marginRight: 16,
      padding: 8,
      marginLeft: -8,
      borderRadius: 20,
      backgroundColor: theme.surfaceHighlight,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.text,
    },
    content: {
      flex: 1,
      paddingHorizontal: 24,
    },
    cameraContainer: {
      width: '100%',
      aspectRatio: 4 / 3,
      backgroundColor: theme.surface,
      borderRadius: 16,
      overflow: 'hidden',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 24,
      position: 'relative'
    },
    image: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    placeholder: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    placeholderText: {
      color: theme.textMuted,
      marginTop: 12,
      fontSize: 16,
    },
    liveBadge: {
      position: 'absolute',
      top: 12,
      left: 12,
      backgroundColor: 'rgba(244, 67, 54, 0.9)',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
    },
    liveText: {
      color: '#FFF',
      fontWeight: 'bold',
      fontSize: 12,
      marginLeft: 6,
    },
    button: {
      backgroundColor: theme.primary,
      paddingVertical: 16,
      borderRadius: 12,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    buttonText: {
      color: '#FFF',
      fontSize: 16,
      fontWeight: 'bold',
      marginLeft: 8,
    },
    resultContainer: {
      padding: 16,
      backgroundColor: theme.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: analysisResult?.includes('Erro') ? theme.status.danger : theme.status.success,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 24,
    },
    resultText: {
      color: theme.text,
      fontSize: 16,
      marginLeft: 12,
      flex: 1,
    },
    historyTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.text,
      marginBottom: 12,
      marginTop: 8,
    },
    historyCard: {
      backgroundColor: theme.surfaceHighlight,
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
    },
    historyHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    historyStatus: {
      fontWeight: 'bold',
      fontSize: 15,
    },
    historyDate: {
      color: theme.textMuted,
      fontSize: 12,
    },
    historyDetail: {
      color: theme.textMuted,
      fontSize: 14,
    }
  });

  if (!cameraId) {
    return (
      <View style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32), justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: theme.textMuted }}>Câmera não encontrada ou sem permissão.</Text>
        <TouchableOpacity style={[styles.button, { marginTop: 20, paddingHorizontal: 20 }]} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ChevronLeft color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.title}>Câmera IoT</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.cameraContainer}>
          {step === 'CAPTURED' && capturedBase64 ? (
            <Image 
              source={{ uri: capturedBase64 }} 
              style={styles.image} 
            />
          ) : photoUrl ? (
            <Image 
              source={{ uri: photoUrl }} 
              style={styles.image} 
              onLoadStart={() => setIsImageLoading(true)}
              onLoad={() => { setIsImageLoading(false); setImageError(false); }}
              onError={() => { setIsImageLoading(false); setImageError(true); }}
            />
          ) : null}
          
          {step === 'VIEWING' && (!photoUrl || isImageLoading || imageError) && (
            <View style={[styles.placeholder, { position: 'absolute', width: '100%', height: '100%', backgroundColor: theme.surface }]}>
              {imageError ? (
                <>
                  <AlertTriangle color={theme.status.danger} size={32} />
                  <Text style={[styles.placeholderText, { color: theme.status.danger }]}>Falha ao carregar a câmera</Text>
                </>
              ) : (
                <>
                  <ActivityIndicator color={theme.primary} size="large" />
                  <Text style={styles.placeholderText}>Conectando ao ESP32...</Text>
                </>
              )}
            </View>
          )}
          <View style={[styles.liveBadge, step === 'CAPTURED' && { backgroundColor: theme.status.warning }]}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFF' }} />
            <Text style={styles.liveText}>{step === 'CAPTURED' ? 'CONGELADO' : 'AO VIVO (5s)'}</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.button, isAnalyzing && { opacity: 0.7 }]} 
          onPress={handleTestCamera}
          disabled={isAnalyzing}
        >
          {isAnalyzing ? (
            <Loader2 color="#FFF" size={20} />
          ) : (
            <CameraIcon color="#FFF" size={20} />
          )}
          <Text style={styles.buttonText}>{isAnalyzing ? 'Analisando Carga pela IA...' : 'Testar e Analisar com IA'}</Text>
        </TouchableOpacity>

        {analysisResult && (
          <View style={styles.resultContainer}>
            {analysisResult.includes('Erro') ? (
              <AlertTriangle color={theme.status.danger} size={24} />
            ) : (
              <CheckCircle2 color={theme.status.success} size={24} />
            )}
            <Text style={styles.resultText}>{analysisResult}</Text>
          </View>
        )}

        {cargoHistory.length > 0 && (
          <>
            <Text style={styles.historyTitle}>Histórico da Viagem Atual</Text>
            {cargoHistory.map((item, idx) => (
              <View key={item.id || idx} style={styles.historyCard}>
                <View style={styles.historyHeader}>
                  <Text style={[styles.historyStatus, { color: item.hasCargo ? theme.status.success : theme.status.danger }]}>
                    {item.hasCargo ? 'Carga Detectada' : 'Nenhuma Carga'}
                  </Text>
                  <Text style={styles.historyDate}>{new Date(item.createdAt).toLocaleTimeString()}</Text>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}
