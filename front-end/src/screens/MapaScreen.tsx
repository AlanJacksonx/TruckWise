import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';

interface Localizacao {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export function MapaScreen() {
  const [localizacao, setLocalizacao] = useState<Localizacao | null>(null);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  useEffect(() => {
    async function obterLocalizacaoAtual() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        
        if (status !== 'granted') {
          setMensagemErro('Permissão de acesso à localização foi negada.');
          return;
        }

        const dadosLocalizacao = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        
        setLocalizacao({
          latitude: dadosLocalizacao.coords.latitude,
          longitude: dadosLocalizacao.coords.longitude,
          latitudeDelta: 0.0122, 
          longitudeDelta: 0.0121,
        });
      } catch (error) {
        setMensagemErro('Não foi possível obter a localização atual.');
      }
    }

    obterLocalizacaoAtual();
  }, []);

  if (!localizacao && !mensagemErro) {
    return (
      <View style={styles.containerCentralizado}>
        <ActivityIndicator size="large" color="#0f766e" />
        <Text style={styles.textoCarregando}>Buscando localização...</Text>
      </View>
    );
  }

  if (mensagemErro) {
    return (
      <View style={styles.containerCentralizado}>
        <Text style={styles.textoErro}>{mensagemErro}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {localizacao && (
        <MapView
          provider={PROVIDER_DEFAULT} 
          style={styles.mapa}
          initialRegion={localizacao}
          showsUserLocation={true}
          showsMyLocationButton={true}
          >
          <Marker
            coordinate={{
              latitude: localizacao.latitude,
              longitude: localizacao.longitude,
            }}
            title="Sua Posição"
            description="Você está aqui!"
            pinColor="#0f766e" 
          />
        </MapView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  mapa: {
    width: '100%',
    height: '100%',
  },
  containerCentralizado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a', 
    padding: 20,
  },
  textoCarregando: {
    marginTop: 12,
    color: '#94a3b8',
    fontSize: 16,
    fontWeight: '500',
  },
  textoErro: {
    color: '#ef4444',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
});