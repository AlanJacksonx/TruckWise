import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity, PanResponder, Animated, Dimensions } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { useTrip } from '../../contexts/TripContext';
import { MapPinOff, PackageCheck, Package, Clock, MapPin, Crosshair, Navigation, ChevronUp, ChevronDown } from 'lucide-react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function GPSMapScreen() {
  const { isTripActive } = useTrip();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const insets = useSafeAreaInsets();

  const [isFollowing, setIsFollowing] = useState(true);
  const [isExpanded, setIsExpanded] = useState(true);
  const mapRef = useRef<MapView>(null);

  const EXPANDED_Y = SCREEN_HEIGHT * 0.45;

  const COLLAPSED_Y = SCREEN_HEIGHT - 140;

  const translateY = useRef(new Animated.Value(EXPANDED_Y)).current;
  const lastY = useRef(EXPANDED_Y);

  const expandSheet = () => {
    Animated.spring(translateY, {
      toValue: EXPANDED_Y,
      useNativeDriver: true,
      friction: 9,
      tension: 65
    }).start(() => {
      lastY.current = EXPANDED_Y;
      setIsExpanded(true);
    });
  };

  const collapseSheet = () => {
    Animated.spring(translateY, {
      toValue: COLLAPSED_Y,
      useNativeDriver: true,
      friction: 9,
      tension: 65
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
    })
  ).current;

  useEffect(() => {
    if (!isTripActive) return;
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permissão negada.');
        return;
      }
      let currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
    })();
  }, [isTripActive]);

  const centerMap = () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }, 800);
      setIsFollowing(true);
    }
  };

  if (!isTripActive) {
    return (
      <View style={[styles.emptyContainer, { paddingTop: insets.top }]}>
        <MapPinOff color={colors.textMuted} size={64} />
        <Text style={styles.emptyTitle}>Sem viagem ativa</Text>
      </View>
    );
  }

  if (!location) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const lat = location.coords.latitude;
  const lon = location.coords.longitude;
  const stops = [
    { id: 1, lat: lat + 0.002, lon: lon + 0.002, title: 'Loja Centro' },
    { id: 2, lat: lat + 0.005, lon: lon + 0.001, title: 'Cliente Av. Brasil' },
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
            <Marker key={stop.id} coordinate={{ latitude: stop.lat, longitude: stop.lon }} title={stop.title} pinColor={i === 0 ? colors.status.warning : colors.status.danger} />
          ))}
          <Polyline coordinates={[{ latitude: lat, longitude: lon }, ...stops.map(s => ({ latitude: s.lat, longitude: s.lon }))]} strokeColor={colors.primary} strokeWidth={5} />
        </MapView>
      </View>

      <Animated.View style={[
        styles.mapControls,
        {
          top: insets.top + 16,
          opacity: translateY.interpolate({
            inputRange: [EXPANDED_Y, COLLAPSED_Y],
            outputRange: [0, 1],
            extrapolate: 'clamp'
          })
        }
      ]}>
        <TouchableOpacity style={styles.controlBtn} onPress={centerMap} activeOpacity={0.8}>
          <Crosshair color="#000000" size={24} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.controlBtn, isFollowing && styles.controlBtnActive]} onPress={() => setIsFollowing(!isFollowing)} activeOpacity={0.8}>
          <Navigation color={isFollowing ? "#000000" : "#A0A0A0"} size={24} />
        </TouchableOpacity>
      </Animated.View>

      <Animated.View
        style={[
          styles.bottomSheet,
          { transform: [{ translateY: translateY }] }
        ]}
      >
        <View {...panResponder.panHandlers} style={styles.dragArea}>
          <View style={styles.dragHandle} />
          {!isExpanded && (
            <View style={styles.collapsedHeaderRow}>
              {/* Agora usando EXATAMENTE o mesmo estilo do "Detalhes da Rota" */}
              <Text style={styles.expandedSubtitle}>15 min • Loja Centro</Text>
              <ChevronUp color={colors.textMuted} size={20} />
            </View>
          )}
          {isExpanded && (
            <View style={styles.expandedHeaderRow}>
              <Text style={styles.expandedSubtitle}>Detalhes da Rota</Text>
              <ChevronDown color={colors.textMuted} size={20} />
            </View>
          )}
        </View>

        <ScrollView
          style={{ marginBottom: EXPANDED_Y }}
          showsVerticalScrollIndicator={false}
          scrollEnabled={isExpanded}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          <View style={styles.statsRow}>
            <View style={styles.statBox}><Clock color={colors.status.warning} size={20} /><Text style={styles.statValue}>15 min</Text><Text style={styles.statLabel}>Próxima Parada</Text></View>
            <View style={styles.statBox}><Package color={colors.primary} size={20} /><Text style={styles.statValue}>4</Text><Text style={styles.statLabel}>Pacotes</Text></View>
            <View style={styles.statBox}><MapPin color={colors.textMuted} size={20} /><Text style={styles.statValue}>1h 20m</Text><Text style={styles.statLabel}>Tempo Total</Text></View>
          </View>

          <Text style={styles.sectionTitle}>Roteiro de Entregas</Text>
          <View style={[styles.deliveryCard, { opacity: 0.6 }]}><PackageCheck color={colors.status.success} size={24} /><View style={styles.deliveryInfo}><Text style={[styles.deliveryTitle, { textDecorationLine: 'line-through' }]}>Supermercado Extra (R. João Pessoa)</Text><Text style={styles.deliverySubtitle}>2 pacotes entregues • 09:45</Text></View></View>
          <View style={[styles.deliveryCard, { borderColor: colors.status.warning, borderWidth: 1 }]}><Package color={colors.status.warning} size={24} /><View style={styles.deliveryInfo}><Text style={[styles.deliveryTitle, { color: colors.status.warning }]}>Loja Centro (Av. Brasil, 1500)</Text><Text style={styles.deliverySubtitle}>1 pacote • A caminho (15 min)</Text></View></View>
          <View style={styles.deliveryCard}><Package color={colors.textMuted} size={24} /><View style={styles.deliveryInfo}><Text style={styles.deliveryTitle}>Cliente Físico (R. das Flores, 98)</Text><Text style={styles.deliverySubtitle}>3 pacotes • Previsto: 11:30</Text></View></View>
          <View style={styles.deliveryCard}><MapPin color={colors.status.danger} size={24} /><View style={styles.deliveryInfo}><Text style={styles.deliveryTitle}>Retorno ao CD (Destino Final)</Text><Text style={styles.deliverySubtitle}>Fim do expediente • Previsto: 12:15</Text></View></View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  mapContainerFull: { width: '100%', height: '100%', position: 'absolute' },
  map: { width: '100%', height: '100%' },

  mapControls: { position: 'absolute', right: 16, gap: 12, alignItems: 'center', zIndex: 10 },
  controlBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 5 },
  controlBtnActive: { backgroundColor: colors.primary },

  bottomSheet: {
    position: 'absolute',
    top: 0,
    // Usando left 0 e right 0 SEM width fixa para forçar preenchimento TOTAL da tela (Anula 1px borders e margins)
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 24,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 10, shadowOffset: { width: 0, height: -5 },
  },

  dragArea: { paddingTop: 12, paddingBottom: 16, backgroundColor: 'transparent' },
  dragHandle: { width: 48, height: 5, backgroundColor: '#3A3A40', borderRadius: 3, alignSelf: 'center', marginBottom: 12 },

  collapsedHeaderRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  expandedHeaderRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 8 },

  // Agora ambos (encolhido e expandido) usam a mesma tipografia exata, com fonte +3px maior.
  expandedSubtitle: { color: colors.textMuted, fontSize: 17, fontWeight: '600' },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32, gap: 12, marginTop: 16 },
  statBox: { flex: 1, backgroundColor: '#1A1A1E', padding: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#29292E' },
  statValue: { color: '#FFFFFF', fontSize: 18, fontWeight: '900', marginTop: 8 },
  statLabel: { color: colors.textMuted, fontSize: 11, marginTop: 4, textAlign: 'center', fontWeight: '500' },

  sectionTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginBottom: 16 },

  deliveryCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1E', padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#29292E' },
  deliveryInfo: { marginLeft: 16, flex: 1 },
  deliveryTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
  deliverySubtitle: { color: colors.textMuted, fontSize: 13, fontWeight: '500' },

  emptyContainer: { flex: 1, backgroundColor: '#000000', justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyTitle: { color: '#FFFFFF', fontSize: 28, fontWeight: '900', marginTop: 24, marginBottom: 8, letterSpacing: -1 },
  loadingContainer: { flex: 1, backgroundColor: '#000000', justifyContent: 'center', alignItems: 'center', padding: 32 },
});
