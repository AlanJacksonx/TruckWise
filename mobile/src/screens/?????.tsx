//isso era p estar no app.tsx, mas anao sei se era aí
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  RotaStatus,
  Rota,
  listarRotas,
  prepararDadosIniciais
} from '../database/rotasRepository';
import { styles } from '../styles';

const statusLabel: Record<Rota['status'], string> = {
  pendente: 'Pendente',
  em_transito: 'Em Trânsito',
  concluida: 'Concluido',
};


export default function App() {
  const [rotasIniciais, setRotas] = useState<
    RotaStatus[]
  >([]);
  const [pendente, setPendente] = useState(true);
  const [erro, setErro] = useState('');
  const [em_transito, setEmtransito] = useState('');
  const [concluida, setConcluida] = useState('');
  


  const listarRotas = useCallback(async () => {
    try {
      setErro('');
      setPendente(true);

      await prepararDadosIniciais();

      const lista = await listarRotas();
      setRotas(lista);
    } catch (error) {
      console.error(error);
      setErro(
        'Nao foi possivel carregar rotas.'
      );
    } finally {
      setPendente(false);
    }
  }, 
  []);

//CODIGO PARA NORTEAR - GITHUB
  useEffect(() => {
    listarRotas();
  }, [listarRotas]);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Inventario Local</Text>
      <Text style={styles.subtitulo}>
        Dados persistidos em SQLite no dispositivo
      </Text>

      {erro ? (
        <View style={styles.aviso}>
          <Text style={styles.avisoTexto}>{erro}</Text>
          <Pressable
            style={styles.botaoSecundario}
            onPress={listarRotas}
          >
            <Text style={styles.botaoSecundarioTexto}>
              Tentar novamente
            </Text>
          </Pressable>
        </View>
      ) : null}

      {pendente ? (
        <View style={styles.card}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.cardTexto}>
            pendente banco local...
          </Text>
        </View>
      ) : (
        <FlatList
          data={rotasIniciais}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.lista}
          ListEmptyComponent={
            <Text style={styles.listaVazia}>
              Nenhuma rota encontrada.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardCabecalho}>
                <Text style={styles.cardTitulo}>
                  {item.nome}
                </Text>
                <Text
                  style={[
                    styles.status,
                    item.status === 'pendente' &&
                      styles.statusPendente,
                    item.status === 'em_transito' &&
                      styles.statusEmTransito,
                    item.status === 'concluida' &&
                      styles.statusConcluido,
                  ]}
                >
                  {statusLabel[item.status]}
                </Text>
              </View>

              <Text style={styles.cardTexto}>
                Setor: {item.setor}
              </Text>
              <Text style={styles.cardData}>
                Criado em:{' '}
                {new Date(item.criadoEm).toLocaleString()}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 20,
    paddingTop: 64,
  },
  titulo: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
  },
  subtitulo: {
    marginTop: 6,
    fontSize: 15,
    color: '#475569',
  },
  aviso: {
    marginTop: 20,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  avisoTexto: {
    color: '#991b1b',
    marginBottom: 10,
  },
  botaoSecundario: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  botaoSecundarioTexto: {
    color: '#991b1b',
    fontWeight: '700',
  },
  carregando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  carregandoTexto: {
    color: '#475569',
  },
  lista: {
    paddingTop: 20,
    paddingBottom: 32,
    gap: 12,
  },
  listaVazia: {
    marginTop: 32,
    textAlign: 'center',
    color: '#64748b',
  },
  card: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  cardTitulo: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
  },
  status: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '700',
  },
  statusAtivo: {
    color: '#166534',
    backgroundColor: '#dcfce7',
  },
  statusManutencao: {
    color: '#92400e',
    backgroundColor: '#fef3c7',
  },
  statusInativo: {
    color: '#334155',
    backgroundColor: '#e2e8f0',
  },
  cardTexto: {
    marginTop: 10,
    color: '#334155',
  },
  cardData: {
    marginTop: 6,
    fontSize: 12,
    color: '#64748b',
  },
});




//isso aqui era pra estar no inicioscreen.tsx, mas está sendo corrigido

import { View, Text, ScrollView, Pressable } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import Ionicons from '@expo/vector-icons';
import type { RootTabParamList } from '../navigation/AppTabs';
import { styles } from '../styles'; 
type Props = BottomTabScreenProps<RootTabParamList, 'Inicio'>;

export function InicioScreen({ navigation }: Props) {
  // Simulando dados que viriam do sistema futuramente
  const nomeUsuario = "Motorista"; 
  const rotaAtual = "Natal/RN ➔ Currais Novos/RN";

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Cabeçalho de Boas-Vindas */}
      <View style={styles.cabecalho}>
        <Text style={styles.saudacao}>Olá, bem-vindo de volta!</Text>
        <Text style={styles.nomeUsuario}>{nomeUsuario}</Text>
      </View>

      {/* 2. Card de Status do Turno / Viagem Atual */}
      <View style={styles.cardStatus}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusTitulo}>Status do Turno</Text>
          <View style={styles.badgeStatus}>
            <Text style={styles.badgeTexto}>Em Rota</Text>
          </View>
        </View>
        <Text style={styles.statusInfo}>{rotaAtual}</Text>
        <Text style={styles.statusSubinfo}>Carga: Carga</Text>
      </View>

      {/* 3. Seção de Acesso Rápido */}
      <Text style={styles.secaoTitulo}>Acesso Rápido</Text>
      
      <View style={styles.gridAtalhos}>
        {/* Atalho para o Mapa */}
        <Pressable 
          style={styles.botaoAtalho}
          onPress={() => navigation.navigate('Mapa')}
        >
          <Ionicons name="map-outline" size={28} color="#0f766e" />
          <Text style={styles.atalhoTexto}>Ver Mapa</Text>
        </Pressable>

        {/* Atalho para Alertas */}
        <Pressable 
          style={styles.botaoAtalho}
          onPress={() => navigation.navigate('Alertas')}
        >
          <Ionicons name="notifications-outline" size={28} color="#ef4444" />
          <Text style={styles.atalhoTexto}>Alertas</Text>
        </Pressable>
      </View>

      <View style={styles.gridAtalhos}>
        {/* Atalho para o Painel/Dashboard */}
        <Pressable 
          style={styles.botaoAtalho}
          onPress={() => navigation.navigate('Dashboard')}
        >
          <Ionicons name="grid-outline" size={28} color="#3b82f6" />
          <Text style={styles.atalhoTexto}>Painel Geral</Text>
        </Pressable>

        {/* Espaço reservado para um futuro atalho (ex: Relatórios ou Perfil) */}
        <View style={[styles.botaoAtalho, { opacity: 0.4, borderStyle: 'dashed' }]}>
          <Ionicons name="add-circle-outline" size={28} color="#64748b" />
          <Text style={[styles.atalhoTexto, { color: '#64748b' }]}>Novo Atalho</Text>
        </View>
      </View>

    </ScrollView>
  );
}