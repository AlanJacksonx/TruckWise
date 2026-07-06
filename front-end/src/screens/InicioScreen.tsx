import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { RootTabParamList } from '../navigation/AppTabs';
import { styles } from '../styles'; 
type Props = BottomTabScreenProps<RootTabParamList, 'Inicio'>;

export function InicioScreen({ navigation }: Props) {
  // Simulando dados que viriam do seu sistema futuramente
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
        <Text style={styles.statusSubinfo}>Carga: Componentes LogiTruck Trio</Text>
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