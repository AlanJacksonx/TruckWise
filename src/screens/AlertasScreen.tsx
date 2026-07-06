import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { styles } from '../styles';
import { Alerta, PrioridadeAlerta } from '../database/types'; 

export function AlertasScreen() {
  const [alertas, setAlertas] = useState<Alerta[]>([
  ]);

  const obterCorPrioridade = (prioridade: PrioridadeAlerta): string => {
    switch (prioridade) {
      case 'alta': return '#ef4444';  // Vermelho
      case 'media': return '#f59e0b'; // Amarelo/Laranja
      case 'baixa': return '#3b82f6'; // Azul
      default: return '#64748b';
    }
  };

  const renderItem = ({ item }: { item: Alerta }) => (
    <TouchableOpacity 
      style={[styles.cardAlerta, { borderLeftColor: obterCorPrioridade(item.prioridade) }]}
      activeOpacity={0.7}
    >
      <View style={styles.topoCard}>
        <Text style={styles.tituloAlerta} numberOfLines={1}>{item.titulo}</Text>
        <Text style={styles.horario}>{item.horario}</Text>
      </View>
      <Text style={styles.descricao} numberOfLines={2}>
        {item.descricao}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={alertas}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={
          <View style={styles.containerVazio}>
            <Ionicons name="notifications-off-outline" size={48} color="#64748b" />
            <Text style={styles.textoVazio}>Nenhum alerta no momento.</Text>
          </View>
        }
      />
    </View>
  );
}