import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  PanResponder,
  Animated,
  Dimensions,
} from 'react-native';
import MapView, { Marker, Polyline } from '../../components/MapComponent';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getGPSMapStyles } from '../../styles/driver/GPSMapStyles';
import { useTrip } from '../../contexts/TripContext';
import { apiFetch } from '../../services/api';
import {
  MapPinOff,
  PackageCheck,
  Package,
  Clock,
  MapPin,
  Crosshair,
  Navigation,
  ChevronUp,
  ChevronDown,
  Radio,
} from 'lucide-react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const FALLBACK_COORDS = {
  latitude: -6.2605,
  longitude: -36.5164,
};

export default function GPSMapScreen() {
  const { isTripActive, currentTrip } = useTrip();
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [telemetryStatus, setTelemetryStatus] = useState<string | null>(null);
  const [isSendingTelemetry, setIsSendingTelemetry] = useState(false);
  const insets = useSafeAreaInsets();
  const { preferences } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getGPSMapStyles(theme);

  const [isFollowing, setIsFollowing] = useState(true);
  const [isExpanded, setIsExpanded] = useState(true);
  const mapRef = useRef<any>(null);

  const EXPANDED_Y = SCREEN_HEIGHT * 0.45;
  const COLLAPSED_Y = SCREEN_HEIGHT - 140;

  const translateY = useRef(new Animated.Value(EXPANDED_Y)).current;
  const lastY = useRef(EXPANDED_Y);

  const expandSheet = () => {
    Animated.spring(translateY, {
      toValue: EXPANDED_Y,
      useNativeDriver: false,
      friction: 9,
      tension: 65,
    }).start(() => {
      lastY.current = EXPANDED_Y;
      setIsExpanded(true);
    });
  };

  const collapseSheet = () => {
    Animated.spring(translateY, {
      toValue: COLLAPSED_Y,
      useNativeDriver: false,
      friction: 9,
      tension: 65,
    }).start(() => {
      lastY.current = COLLAPSED_Y;
      setIsExpanded(false);
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dy) > 5,
      onPanResponderGrant: () => {
        translateY.setOffset(lastY.current);
        translateY.setValue(0);
      },
      onPanResponderMove: (_, gestureState) => {
        let newY = lastY.current + gestureState.dy;
        if (newY < EXPANDED_Y) newY = EXPANDED_Y;
        if (newY > COLLAPSED_Y) newY = COLLAPSED_Y;
        translateY.setValue(newY - lastY.current);
      },
      onPanResponderRelease: (_, gestureState) => {
        translateY.flattenOffset();
        if (gestureState.dy > 50 || gestureState.vy > 0.5) {
          collapseSheet();
        } else if (gestureState.dy < -50 || gestureState.vy < -0.5) {
          expandSheet();
        } else {
          const currentY = lastY.current + gestureState.dy;
          const middle = (EXPANDED_Y + COLLAPSED_Y) / 2;
          if (currentY > middle) collapseSheet();
          else expandSheet();
        }
      },
    }),
  ).current;

  const sendTelemetry = useCallback(
    async (lat: number, lng: number) => {
      if (!currentTrip?.id) return;
      setIsSendingTelemetry(true);
      try {
        await apiFetch('/locations', {
          method: 'POST',
          body: JSON.stringify({
            latitude: lat,
            longitude: lng,
            tripId: currentTrip.id,
          }),
        });
        setTelemetryStatus(`Telemetria enviada (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })})`);
      } catch {
        setTelemetryStatus('Falha ao enviar telemetria.');
      } finally {
        setIsSendingTelemetry(false);
      }
    },
    [currentTrip?.id],
  );

  useEffect(() => {
    if (!isTripActive) return;
    let mounted = true;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const currentLocation = await Location.getCurrentPositionAsync({});
          if (mounted) {
            const c = {
              latitude: currentLocation.coords.latitude,
              longitude: currentLocation.coords.longitude,
            };
            setCoords(c);
            sendTelemetry(c.latitude, c.longitude);
            return;
          }
        }
      } catch {
        // Fallback em navegador sem HTTPS ou permissão negada
      }

      if (mounted) {
        setCoords(FALLBACK_COORDS);
        sendTelemetry(FALLBACK_COORDS.latitude, FALLBACK_COORDS.longitude);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [isTripActive, sendTelemetry]);

  const centerMap = () => {
    if (coords && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: coords.latitude,
          longitude: coords.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        800,
      );
      setIsFollowing(true);
    }
  };

  if (!isTripActive) {
    return (
      <View style={[styles.emptyContainer, { paddingTop: insets.top }]}>
        <MapPinOff color={theme.textMuted} size={64} />
        <Text style={styles.emptyTitle}>Sem viagem ativa</Text>
      </View>
    );
  }

  if (!coords) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const lat = coords.latitude;
  const lon = coords.longitude;
  const stops = [
    { id: 1, lat: lat + 0.002, lon: lon + 0.002, title: 'Ponto de Controle BR-226' },
    { id: 2, lat: lat + 0.005, lon: lon + 0.001, title: currentTrip?.destination || 'Destino' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.mapContainerFull}>
        <MapView
          ref={mapRef}
          style={styles.map}
          showsUserLocation={true}
          followsUserLocation={isFollowing}
          onPanDrag={() => setIsFollowing(false)}
          initialRegion={{ latitude: lat, longitude: lon, latitudeDelta: 0.02, longitudeDelta: 0.02 }}
        >
          {stops.map((stop, i) => (
            <Marker
              key={stop.id}
              coordinate={{ latitude: stop.lat, longitude: stop.lon }}
              title={stop.title}
              pinColor={i === 0 ? theme.status.warning : theme.status.danger}
            />
          ))}
          <Polyline
            coordinates={[{ latitude: lat, longitude: lon }, ...stops.map((s) => ({ latitude: s.lat, longitude: s.lon }))]}
            strokeColor={theme.primary}
            strokeWidth={5}
          />
        </MapView>
      </View>

      <Animated.View
        style={[
          styles.mapControls,
          {
            top: insets.top + 16,
            opacity: translateY.interpolate({
              inputRange: [EXPANDED_Y, COLLAPSED_Y],
              outputRange: [0, 1],
              extrapolate: 'clamp',
            }),
          },
        ]}
      >
        <TouchableOpacity style={styles.controlBtn} onPress={centerMap} activeOpacity={0.8}>
          <Crosshair color={theme.text} size={24} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.controlBtn, isFollowing && styles.controlBtnActive]}
          onPress={() => setIsFollowing(!isFollowing)}
          activeOpacity={0.8}
        >
          <Navigation color={isFollowing ? theme.background : theme.textMuted} size={24} />
        </TouchableOpacity>
      </Animated.View>

      <Animated.View style={[styles.bottomSheet, { transform: [{ translateY: translateY }] }]}>
        <View {...panResponder.panHandlers} style={styles.dragArea}>
          <View style={styles.dragHandle} />
          {!isExpanded ? (
            <View style={styles.collapsedHeaderRow}>
              <Text style={styles.expandedSubtitle}>{currentTrip?.destination || 'Em rota'}</Text>
              <ChevronUp color={theme.textMuted} size={20} />
            </View>
          ) : (
            <View style={styles.expandedHeaderRow}>
              <Text style={styles.expandedSubtitle}>Detalhes da Rota & Telemetria</Text>
              <ChevronDown color={theme.textMuted} size={20} />
            </View>
          )}
        </View>

        <ScrollView
          style={{ marginBottom: EXPANDED_Y }}
          showsVerticalScrollIndicator={false}
          scrollEnabled={isExpanded}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          <TouchableOpacity
            onPress={() => sendTelemetry(lat + (Math.random() - 0.5) * 0.002, lon + (Math.random() - 0.5) * 0.002)}
            disabled={isSendingTelemetry}
            style={{
              backgroundColor: theme.primary,
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              marginBottom: 14,
            }}
          >
            <Radio color={theme.background} size={18} />
            <Text style={{ color: theme.background, fontWeight: 'bold', fontSize: 14 }}>
              {isSendingTelemetry ? 'Enviando Telemetria...' : 'Enviar Telemetria GPS Agora'}
            </Text>
          </TouchableOpacity>

          {telemetryStatus && (
            <Text style={{ color: theme.primary, fontSize: 12, textAlign: 'center', marginBottom: 12 }}>
              {telemetryStatus}
            </Text>
          )}

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Clock color={theme.status.warning} size={20} />
              <Text style={styles.statValue}>1h 45m</Text>
              <Text style={styles.statLabel}>Tempo Est.</Text>
            </View>
            <View style={styles.statBox}>
              <Package color={theme.primary} size={20} />
              <Text style={styles.statValue}>{currentTrip?.packagesRemaining ?? 1}</Text>
              <Text style={styles.statLabel}>Pacotes</Text>
            </View>
            <View style={styles.statBox}>
              <MapPin color={theme.textMuted} size={20} />
              <Text style={styles.statValue}>172 km</Text>
              <Text style={styles.statLabel}>Distância</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Roteiro da Viagem</Text>

          <View style={[styles.deliveryCard, { opacity: 0.7 }]}>
            <PackageCheck color={theme.status.success} size={24} />
            <View style={styles.deliveryInfo}>
              <Text style={[styles.deliveryTitle, { textDecorationLine: 'line-through' }]}>
                {currentTrip?.origin || 'Origem'}
              </Text>
              <Text style={styles.deliverySubtitle}>
                Partida: {new Date(currentTrip?.startedAt || currentTrip?.createdAt || Date.now()).toLocaleTimeString()}
              </Text>
            </View>
          </View>

          <View style={[styles.deliveryCard, { borderColor: theme.status.warning, borderWidth: 1 }]}>
            <MapPin color={theme.status.warning} size={24} />
            <View style={styles.deliveryInfo}>
              <Text style={[styles.deliveryTitle, { color: theme.status.warning }]}>
                {currentTrip?.destination || 'Destino'}
              </Text>
              <Text style={styles.deliverySubtitle}>A caminho (Monitorado por IA)</Text>
            </View>
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}
