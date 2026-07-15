import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity, PanResponder, Animated, Dimensions } from 'react-native';
import MapView, { Marker, Polyline } from '../../components/MapComponent';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getGPSMapStyles } from '../../styles/driver/GPSMapStyles';
import { useTrip } from '../../contexts/TripContext';
import { MapPinOff, PackageCheck, Package, Clock, MapPin, Crosshair, Navigation, ChevronUp, ChevronDown } from 'lucide-react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function GPSMapScreen() {
  const { isTripActive, currentTrip } = useTrip();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const insets = useSafeAreaInsets();
  const { preferences } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getGPSMapStyles(theme);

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
        <MapPinOff color={theme.textMuted} size={64} />
        <Text style={styles.emptyTitle}>Sem viagem ativa</Text>
      </View>
    );
  }

  if (!location) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={theme.primary} />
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
            <Marker key={stop.id} coordinate={{ latitude: stop.lat, longitude: stop.lon }} title={stop.title} pinColor={i === 0 ? theme.status.warning : theme.status.danger} />
          ))}
          <Polyline coordinates={[{ latitude: lat, longitude: lon }, ...stops.map(s => ({ latitude: s.lat, longitude: s.lon }))]} strokeColor={theme.primary} strokeWidth={5} />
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
          <Crosshair color={theme.text} size={24} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.controlBtn, isFollowing && styles.controlBtnActive]} onPress={() => setIsFollowing(!isFollowing)} activeOpacity={0.8}>
          <Navigation color={isFollowing ? theme.background : theme.textMuted} size={24} />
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
              <ChevronUp color={theme.textMuted} size={20} />
            </View>
          )}
          {isExpanded && (
            <View style={styles.expandedHeaderRow}>
              <Text style={styles.expandedSubtitle}>Detalhes da Rota</Text>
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
          <View style={styles.statsRow}>
            <View style={styles.statBox}><Clock color={theme.status.warning} size={20} /><Text style={styles.statValue}>--</Text><Text style={styles.statLabel}>Tempo Est.</Text></View>
            <View style={styles.statBox}><Package color={theme.primary} size={20} /><Text style={styles.statValue}>1</Text><Text style={styles.statLabel}>Carga</Text></View>
            <View style={styles.statBox}><MapPin color={theme.textMuted} size={20} /><Text style={styles.statValue}>120km</Text><Text style={styles.statLabel}>Distância</Text></View>
          </View>

          <Text style={styles.sectionTitle}>Roteiro da Viagem</Text>
          
          <View style={[styles.deliveryCard, { opacity: 0.6 }]}>
            <PackageCheck color={theme.status.success} size={24} />
            <View style={styles.deliveryInfo}>
              <Text style={[styles.deliveryTitle, { textDecorationLine: 'line-through' }]}>{currentTrip?.origin || 'Origem'}</Text>
              <Text style={styles.deliverySubtitle}>Partida: {new Date(currentTrip?.createdAt || Date.now()).toLocaleTimeString()}</Text>
            </View>
          </View>

          <View style={[styles.deliveryCard, { borderColor: theme.status.warning, borderWidth: 1 }]}>
            <MapPin color={theme.status.warning} size={24} />
            <View style={styles.deliveryInfo}>
              <Text style={[styles.deliveryTitle, { color: theme.status.warning }]}>{currentTrip?.destination || 'Destino'}</Text>
              <Text style={styles.deliverySubtitle}>A caminho (Monitorado por IA)</Text>
            </View>
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

