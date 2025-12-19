import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, PieChart } from 'react-native-chart-kit';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const screenWidth = Dimensions.get('window').width;

export default function DashboardScreen() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      const response = await dashboardAPI.getMetrics();
      if (response.success) {
        setMetrics(response.data);
      }
    } catch (error) {
      console.error('Erro ao carregar métricas:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadMetrics();
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value || 0);
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
        <Text style={styles.headerSubtitle}>Visão geral do seu negócio</Text>
      </View>

      {/* KPIs */}
      <View style={styles.kpiContainer}>
        {/* Faturamento */}
        <View style={styles.kpiCard}>
          <LinearGradient
            colors={['#0066cc', '#0099ff']}
            style={styles.kpiGradient}
          >
            <Ionicons name="cash" size={30} color="#fff" />
            <Text style={styles.kpiLabel}>Faturamento Hoje</Text>
            <Text style={styles.kpiValue}>
              {formatCurrency(metrics?.faturamento_hoje)}
            </Text>
            {metrics?.comparacao_ontem_faturamento && (
                <Text style={styles.kpiTrend}>
                  {`${metrics.comparacao_ontem_faturamento > 0 ? '+' : ''}${metrics.comparacao_ontem_faturamento.toFixed(1)}% vs ontem`}
                </Text>
            )}
          </LinearGradient>
        </View>

        {/* Ticket Médio */}
        <View style={styles.kpiCard}>
          <LinearGradient
            colors={['#28a745', '#20c997']}
            style={styles.kpiGradient}
          >
            <Ionicons name="receipt" size={30} color="#fff" />
            <Text style={styles.kpiLabel}>Ticket Médio</Text>
            <Text style={styles.kpiValue}>
              {formatCurrency(metrics?.ticket_medio)}
            </Text>
            {metrics?.comparacao_ontem_ticket && (
              <Text style={styles.kpiTrend}>
                {`${metrics.comparacao_ontem_ticket > 0 ? '+' : ''}${metrics.comparacao_ontem_ticket.toFixed(1)}% vs ontem`}
              </Text>
            )}
          </LinearGradient>
        </View>

        {/* Atendimentos */}
        <View style={styles.kpiCard}>
          <LinearGradient
            colors={['#17a2b8', '#138496']}
            style={styles.kpiGradient}
          >
            <Ionicons name="people" size={30} color="#fff" />
            <Text style={styles.kpiLabel}>Atendimentos</Text>
            <Text style={styles.kpiValue}>{metrics?.num_atendimentos || 0}</Text>
            {metrics?.comparacao_ontem_atendimentos !== undefined && (
              <Text style={styles.kpiTrend}>
                {`${metrics.comparacao_ontem_atendimentos > 0 ? '+' : ''}${metrics.comparacao_ontem_atendimentos} vs ontem`}
              </Text>
            )}
          </LinearGradient>
        </View>
      </View>

      {/* Informações Adicionais */}
      {metrics?.horario_pico && (
        <View style={styles.infoCard}>
          <Ionicons name="time-outline" size={24} color="#0066cc" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Horário de Pico</Text>
            <Text style={styles.infoText}>
              {`${metrics.horario_pico.hora}:00h - ${metrics.horario_pico.quantidade} vendas`}
            </Text>
          </View>
        </View>
      )}

      {/* Gráfico: Vendas por Hora */}
      {metrics?.vendas_por_hora && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vendas por Hora (Hoje)</Text>
          <LineChart
            data={{
              labels: metrics.vendas_por_hora.map(v => v.hora),
              datasets: [{ data: metrics.vendas_por_hora.map(v => parseFloat(v.total)) }],
            }}
            width={screenWidth - 30}
            height={220}
            yAxisLabel="R$ "
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        </View>
      )}

      {/* Formas de Pagamento */}
      {metrics?.formas_pagamento && metrics.formas_pagamento.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Formas de Pagamento (Hoje)</Text>
          <PieChart
            data={metrics.formas_pagamento.map((fp, idx) => ({
              name: fp.forma_pagamento,
              population: parseFloat(fp.total),
              color: pieColors[idx % pieColors.length],
              legendFontColor: '#333',
              legendFontSize: 12,
            }))}
            width={screenWidth - 30}
            height={220}
            chartConfig={chartConfig}
            accessor={'population'}
            backgroundColor={'transparent'}
            paddingLeft={'10'}
            absolute
          />
        </View>
      )}

      {/* Top Produtos */}
      {metrics?.top_produtos && metrics.top_produtos.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top 5 Produtos</Text>
          {metrics.top_produtos.map((produto, index) => (
            <View key={index} style={styles.produtoItem}>
              <View style={styles.produtoRank}>
                <Text style={styles.rankText}>{`${index + 1}º`}</Text>
              </View>
              <View style={styles.produtoInfo}>
                <Text style={styles.produtoNome}>{produto.nome}</Text>
                <Text style={styles.produtoQtd}>{`${produto.quantidade} unidades`}</Text>
              </View>
              <Text style={styles.produtoTotal}>
                {formatCurrency(produto.total)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const chartConfig = {
  backgroundGradientFrom: '#f5f5f5',
  backgroundGradientTo: '#f5f5f5',
  color: (opacity = 1) => `rgba(0, 102, 204, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(51, 51, 51, ${opacity})`,
  propsForDots: { r: '3', strokeWidth: '1', stroke: '#0066cc' },
};

const pieColors = ['#0066cc', '#20c997', '#17a2b8', '#ffc107', '#28a745', '#dc3545'];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#0066cc',
    padding: 20,
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 5,
  },
  kpiContainer: {
    padding: 15,
  },
  kpiCard: {
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: 15,
  },
  kpiGradient: {
    padding: 20,
    alignItems: 'center',
  },
  kpiLabel: {
    color: '#fff',
    fontSize: 14,
    marginTop: 10,
    opacity: 0.9,
  },
  kpiValue: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 5,
  },
  kpiTrend: {
    color: '#fff',
    fontSize: 12,
    marginTop: 5,
    opacity: 0.8,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 15,
    margin: 15,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2,
  },
  infoContent: {
    marginLeft: 15,
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  section: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 15,
    borderRadius: 10,
    elevation: 2,
    alignItems: 'center',
  },
  chart: {
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  produtoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  produtoRank: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0066cc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  rankText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  produtoInfo: {
    flex: 1,
  },
  produtoNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  produtoQtd: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  produtoTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28a745',
  },
});


