import React, { useState, useEffect } from 'react';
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
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        setMensagemErro('Permissão de acesso à localização foi negada.');
        return;
      }

      const dadosLocalizacao = await Location.getCurrentPositionAsync({});
      
      setLocalizacao({
        latitude: dadosLocalizacao.coords.latitude,
        longitude: dadosLocalizacao.coords.longitude,
        latitudeDelta: 0.01, 
        longitudeDelta: 0.01,
      });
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
          {/* Exemplo de Marcador (Pin) fixo ou customizado no mapa */}
          <Marker
            coordinate={{
              latitude: localizacao.latitude,
              longitude: localizacao.longitude,
            }}
            title="Sua Posição"
            description="Você está aqui!"
          />
        </MapView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  mapa: {
    width: '100%',
    height: '100%',
  },
  containerCentralizado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  textoCarregando: {
    marginTop: 10,
    color: '#64748b',
    fontSize: 16,
  },
  textoErro: {
    color: '#ef4444',
    fontSize: 16,
    textAlign: 'center',
  },
});