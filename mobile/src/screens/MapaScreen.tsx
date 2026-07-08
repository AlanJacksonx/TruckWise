import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { styles } from '../styles';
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
