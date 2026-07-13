import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getReportsStyles } from '../../styles/admin/ReportsStyles';
import { ChevronLeft, BarChart3, TrendingUp, AlertTriangle } from 'lucide-react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { apiFetch } from '../../services/api';

export default function ReportsScreen({ navigation, route }: any) {
  const insets = useSafeAreaInsets();
  const type = route?.params?.type || 'desempenho';
  const [completedTrips, setCompletedTrips] = React.useState(0);
  const [alertsCount, setAlertsCount] = React.useState(0);
  const [tripsData, setTripsData] = React.useState<any[]>([]);
  const { preferences } = useAuth();
  const theme = themes[preferences.theme];
  const styles = getReportsStyles(theme);

  React.useEffect(() => {
    const loadStats = async () => {
      try {
        const [trips, alerts] = await Promise.all([
          apiFetch('/trips'),
          apiFetch('/alerts')
        ]);
        if (trips) {
          setTripsData(trips);
          setCompletedTrips(trips.filter((t: any) => t.status === 'COMPLETED').length);
        }
        if (alerts) {
          setAlertsCount(alerts.length);
        }
      } catch (e) {}
    };
    loadStats();
  }, []);

  const screenWidth = Dimensions.get('window').width - 48;

  // Gerar dados reais agrupando as viagens pelo dia da semana
  const generateWeeklyData = () => {
    if (tripsData.length === 0) return [0, 0, 0, 0, 0, 0, 0];
    
    // Inicializa o array para Seg, Ter, Qua, Qui, Sex, Sáb, Dom
    const counts = [0, 0, 0, 0, 0, 0, 0];
    
    tripsData.forEach((trip) => {
      const date = new Date(trip.createdAt);
      // getDay() retorna 0 para Domingo, 1 para Segunda, etc.
      let dayIndex = date.getDay() - 1; 
      if (dayIndex === -1) dayIndex = 6; // Domingo vai para o final do array (índice 6)
      
      counts[dayIndex]++;
    });

    return counts;
  };

  const chartData = {
    labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
    datasets: [
      {
        data: generateWeeklyData(),
        color: (opacity = 1) => `rgba(0, 219, 153, ${opacity})`, // primary
        strokeWidth: 2
      }
    ],
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 16, 32) }]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color={theme.text} size={28} />
        </TouchableOpacity>
        <Text style={styles.header}>Relatórios Gerenciais</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>{type === 'motoristas' ? 'Viagens por Motorista' : 'Volume de Entregas (Semanal)'}</Text>
          <LineChart
            data={chartData}
            width={screenWidth - 32}
            height={220}
            chartConfig={{
              backgroundColor: theme.surface,
              backgroundGradientFrom: theme.surface,
              backgroundGradientTo: theme.surface,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(0, 219, 153, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(168, 168, 179, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: { r: '4', strokeWidth: '2', stroke: theme.primary }
            }}
            bezier
            style={{ marginVertical: 8, borderRadius: 16 }}
          />
        </View>

        <Text style={styles.sectionTitle}>Estatísticas do Mês</Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <View style={styles.statHeader}>
              <TrendingUp color={theme.status.success} size={16} />
              <Text style={[styles.trendText, { color: theme.status.success }]}>+12%</Text>
            </View>
            <Text style={styles.statValue}>{completedTrips}</Text>
            <Text style={styles.statLabel}>Entregas Realizadas</Text>
          </View>
          
          <View style={styles.statBox}>
            <View style={styles.statHeader}>
              <AlertTriangle color={theme.status.danger} size={16} />
              <Text style={[styles.trendText, { color: theme.status.danger }]}>IA</Text>
            </View>
            <Text style={styles.statValue}>{alertsCount}</Text>
            <Text style={styles.statLabel}>Alertas Críticos Gerados</Text>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

