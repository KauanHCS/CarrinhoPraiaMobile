import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { vendasAPI, produtosAPI, fiadoAPI } from '../services/api';

const screenWidth = Dimensions.get('window').width;

export default function RelatoriosScreen() {
  const [tipoRelatorio, setTipoRelatorio] = useState('vendas');
  const [periodo, setPeriodo] = useState('hoje');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  
  // Dados dos relatórios
  const [dadosVendas, setDadosVendas] = useState(null);
  const [dadosProdutos, setDadosProdutos] = useState(null);
  const [dadosFinanceiro, setDadosFinanceiro] = useState(null);

  useEffect(() => {
    carregarRelatorio();
  }, [tipoRelatorio, periodo]);

  const carregarRelatorio = async () => {
    setLoading(true);
    try {
      if (tipoRelatorio === 'vendas') {
        await carregarRelatorioVendas();
      } else if (tipoRelatorio === 'produtos') {
        await carregarRelatorioProdutos();
      } else if (tipoRelatorio === 'financeiro') {
        await carregarRelatorioFinanceiro();
      }
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const carregarRelatorioVendas = async () => {
    try {
      const response = await vendasAPI.listar({ periodo });
      if (response.success) {
        // Processar dados para o relatório
        setDadosVendas({
          total: response.data?.length || 0,
          valorTotal: response.data?.reduce((acc, v) => acc + parseFloat(v.total || 0), 0) || 0,
          ticketMedio: response.data?.length > 0 
            ? (response.data.reduce((acc, v) => acc + parseFloat(v.total || 0), 0) / response.data.length)
            : 0,
          vendas: response.data || [],
        });
      }
    } catch (error) {
      console.error('Erro ao carregar vendas:', error);
    }
  };

  const carregarRelatorioProdutos = async () => {
    try {
      const response = await produtosAPI.listar();
      if (response.success) {
        const produtos = response.data || [];
        setDadosProdutos({
          total: produtos.length,
          emEstoque: produtos.filter(p => p.quantidade > 0).length,
          semEstoque: produtos.filter(p => p.quantidade === 0).length,
          estoqueBaixo: produtos.filter(p => p.quantidade > 0 && p.quantidade <= (p.limite_minimo || 5)).length,
          valorEstoque: produtos.reduce((acc, p) => acc + (p.quantidade * parseFloat(p.preco_compra || 0)), 0),
          produtos,
        });
      }
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
    }
  };

  const carregarRelatorioFinanceiro = async () => {
    try {
      const [vendasRes, fiadoRes] = await Promise.all([
        vendasAPI.listar({ periodo }),
        fiadoAPI.getDashboard(),
      ]);

      let totalReceber = 0;
      let totalVendas = 0;
      let formasPagamento = {};

      if (vendasRes.success && vendasRes.data) {
        totalVendas = vendasRes.data.reduce((acc, v) => acc + parseFloat(v.total || 0), 0);
        
        // Agrupar por forma de pagamento
        vendasRes.data.forEach(venda => {
          const forma = venda.forma_pagamento || 'Não informado';
          formasPagamento[forma] = (formasPagamento[forma] || 0) + parseFloat(venda.total || 0);
        });
      }

      if (fiadoRes.success && fiadoRes.data) {
        totalReceber = parseFloat(fiadoRes.data.total_receber || 0);
      }

      setDadosFinanceiro({
        totalVendas,
        totalReceber,
        formasPagamento,
        liquidoAReceber: totalVendas - totalReceber,
      });
    } catch (error) {
      console.error('Erro ao carregar financeiro:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    carregarRelatorio();
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value || 0);
  };

  const renderRelatorioVendas = () => {
    if (!dadosVendas) return null;

    return (
      <View>
        {/* KPIs de Vendas */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <LinearGradient colors={['#0066cc', '#0099ff']} style={styles.kpiGradient}>
              <Ionicons name="cart" size={30} color="#fff" />
              <Text style={styles.kpiLabel}>Total de Vendas</Text>
              <Text style={styles.kpiValue}>{dadosVendas.total}</Text>
            </LinearGradient>
          </View>

          <View style={styles.kpiCard}>
            <LinearGradient colors={['#28a745', '#20c997']} style={styles.kpiGradient}>
              <Ionicons name="cash" size={30} color="#fff" />
              <Text style={styles.kpiLabel}>Valor Total</Text>
              <Text style={styles.kpiValue}>{formatCurrency(dadosVendas.valorTotal)}</Text>
            </LinearGradient>
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <LinearGradient colors={['#17a2b8', '#138496']} style={styles.kpiGradient}>
              <Ionicons name="trending-up" size={30} color="#fff" />
              <Text style={styles.kpiLabel}>Ticket Médio</Text>
              <Text style={styles.kpiValue}>{formatCurrency(dadosVendas.ticketMedio)}</Text>
            </LinearGradient>
          </View>
        </View>

        {/* Lista de Vendas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Últimas Vendas</Text>
          {dadosVendas.vendas.slice(0, 10).map((venda, index) => (
            <View key={index} style={styles.vendaItem}>
              <View style={styles.vendaInfo}>
                <Text style={styles.vendaNome}>
                  {venda.nome_cliente || 'Cliente não informado'}
                </Text>
                <Text style={styles.vendaData}>
                  {new Date(venda.data).toLocaleDateString('pt-BR')}
                </Text>
              </View>
              <View style={styles.vendaValor}>
                <Text style={styles.vendaTotal}>{formatCurrency(venda.total)}</Text>
                <Text style={styles.vendaForma}>{venda.forma_pagamento}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderRelatorioProdutos = () => {
    if (!dadosProdutos) return null;

    const chartData = [
      {
        name: 'Em Estoque',
        population: dadosProdutos.emEstoque,
        color: '#28a745',
        legendFontColor: '#333',
      },
      {
        name: 'Estoque Baixo',
        population: dadosProdutos.estoqueBaixo,
        color: '#ffc107',
        legendFontColor: '#333',
      },
      {
        name: 'Sem Estoque',
        population: dadosProdutos.semEstoque,
        color: '#dc3545',
        legendFontColor: '#333',
      },
    ];

    return (
      <View>
        {/* KPIs de Produtos */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <LinearGradient colors={['#0066cc', '#0099ff']} style={styles.kpiGradient}>
              <Ionicons name="cube" size={30} color="#fff" />
              <Text style={styles.kpiLabel}>Total Produtos</Text>
              <Text style={styles.kpiValue}>{dadosProdutos.total}</Text>
            </LinearGradient>
          </View>

          <View style={styles.kpiCard}>
            <LinearGradient colors={['#28a745', '#20c997']} style={styles.kpiGradient}>
              <Ionicons name="cash" size={30} color="#fff" />
              <Text style={styles.kpiLabel}>Valor Estoque</Text>
              <Text style={styles.kpiValue}>{formatCurrency(dadosProdutos.valorEstoque)}</Text>
            </LinearGradient>
          </View>
        </View>

        {/* Gráfico de Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Status do Estoque</Text>
          <PieChart
            data={chartData}
            width={screenWidth - 40}
            height={220}
            chartConfig={{
              color: (opacity = 1) => `rgba(0, 102, 204, ${opacity})`,
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        </View>

        {/* Lista de Produtos com Estoque Baixo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Produtos com Estoque Baixo</Text>
          {dadosProdutos.produtos
            .filter(p => p.quantidade > 0 && p.quantidade <= (p.limite_minimo || 5))
            .map((produto, index) => (
              <View key={index} style={styles.produtoItem}>
                <View style={styles.produtoInfo}>
                  <Text style={styles.produtoNome}>{produto.nome}</Text>
                  <Text style={styles.produtoEstoque}>
                    {`Estoque: ${produto.quantidade} / Mínimo: ${produto.limite_minimo || 5}`}
                  </Text>
                </View>
                <Ionicons name="warning" size={24} color="#ffc107" />
              </View>
            ))}
        </View>
      </View>
    );
  };

  const renderRelatorioFinanceiro = () => {
    if (!dadosFinanceiro) return null;

    const formasPagamentoData = Object.entries(dadosFinanceiro.formasPagamento).map(([forma, valor], idx) => ({
      name: forma,
      population: valor,
      color: ['#0066cc', '#28a745', '#17a2b8', '#ffc107', '#dc3545'][idx % 5],
      legendFontColor: '#333',
      legendFontSize: 12,
    }));

    return (
      <View>
        {/* KPIs Financeiros */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <LinearGradient colors={['#28a745', '#20c997']} style={styles.kpiGradient}>
              <Ionicons name="trending-up" size={30} color="#fff" />
              <Text style={styles.kpiLabel}>Total Vendas</Text>
              <Text style={styles.kpiValue}>{formatCurrency(dadosFinanceiro.totalVendas)}</Text>
            </LinearGradient>
          </View>

          <View style={styles.kpiCard}>
            <LinearGradient colors={['#dc3545', '#c82333']} style={styles.kpiGradient}>
              <Ionicons name="document-text" size={30} color="#fff" />
              <Text style={styles.kpiLabel}>A Receber (Fiado)</Text>
              <Text style={styles.kpiValue}>{formatCurrency(dadosFinanceiro.totalReceber)}</Text>
            </LinearGradient>
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <LinearGradient colors={['#0066cc', '#0099ff']} style={styles.kpiGradient}>
              <Ionicons name="wallet" size={30} color="#fff" />
              <Text style={styles.kpiLabel}>Líquido</Text>
              <Text style={styles.kpiValue}>{formatCurrency(dadosFinanceiro.liquidoAReceber)}</Text>
            </LinearGradient>
          </View>
        </View>

        {/* Gráfico de Formas de Pagamento */}
        {formasPagamentoData.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Formas de Pagamento</Text>
            <PieChart
              data={formasPagamentoData}
              width={screenWidth - 40}
              height={220}
              chartConfig={{
                color: (opacity = 1) => `rgba(0, 102, 204, ${opacity})`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Relatórios</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <Ionicons name="options" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Filtros Rápidos */}
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[styles.filterChip, tipoRelatorio === 'vendas' && styles.filterChipActive]}
            onPress={() => setTipoRelatorio('vendas')}
          >
            <Ionicons name="cart" size={16} color={tipoRelatorio === 'vendas' ? '#fff' : '#0066cc'} />
            <Text style={[styles.filterChipText, tipoRelatorio === 'vendas' && styles.filterChipTextActive]}>
              Vendas
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, tipoRelatorio === 'produtos' && styles.filterChipActive]}
            onPress={() => setTipoRelatorio('produtos')}
          >
            <Ionicons name="cube" size={16} color={tipoRelatorio === 'produtos' ? '#fff' : '#0066cc'} />
            <Text style={[styles.filterChipText, tipoRelatorio === 'produtos' && styles.filterChipTextActive]}>
              Produtos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, tipoRelatorio === 'financeiro' && styles.filterChipActive]}
            onPress={() => setTipoRelatorio('financeiro')}
          >
            <Ionicons name="wallet" size={16} color={tipoRelatorio === 'financeiro' ? '#fff' : '#0066cc'} />
            <Text style={[styles.filterChipText, tipoRelatorio === 'financeiro' && styles.filterChipTextActive]}>
              Financeiro
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Período */}
      <View style={styles.periodoBar}>
        {['hoje', 'semana', 'mes'].map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.periodoButton, periodo === p && styles.periodoButtonActive]}
            onPress={() => setPeriodo(p)}
          >
            <Text style={[styles.periodoText, periodo === p && styles.periodoTextActive]}>
              {p === 'hoje' ? 'Hoje' : p === 'semana' ? 'Esta Semana' : 'Este Mês'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Conteúdo */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0066cc" />
          <Text style={styles.loadingText}>Carregando relatório...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {tipoRelatorio === 'vendas' && renderRelatorioVendas()}
          {tipoRelatorio === 'produtos' && renderRelatorioProdutos()}
          {tipoRelatorio === 'financeiro' && renderRelatorioFinanceiro()}
        </ScrollView>
      )}

      {/* Modal de Configurações */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Configurações do Relatório</Text>
            <Text style={styles.modalSubtitle}>Em breve: filtros avançados, exportação PDF, etc.</Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.modalButtonText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#0066cc',
    padding: 20,
    paddingTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  filterBar: {
    backgroundColor: '#fff',
    padding: 10,
    elevation: 2,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginHorizontal: 5,
  },
  filterChipActive: {
    backgroundColor: '#0066cc',
  },
  filterChipText: {
    marginLeft: 5,
    color: '#0066cc',
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  periodoBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 10,
    marginBottom: 10,
  },
  periodoButton: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 5,
    backgroundColor: '#f0f0f0',
  },
  periodoButtonActive: {
    backgroundColor: '#0066cc',
  },
  periodoText: {
    color: '#666',
    fontWeight: '600',
  },
  periodoTextActive: {
    color: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  content: {
    flex: 1,
    padding: 10,
  },
  kpiRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  kpiCard: {
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
  },
  kpiGradient: {
    padding: 15,
    alignItems: 'center',
  },
  kpiLabel: {
    color: '#fff',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },
  kpiValue: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 5,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  vendaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  vendaInfo: {
    flex: 1,
  },
  vendaNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  vendaData: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  vendaValor: {
    alignItems: 'flex-end',
  },
  vendaTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28a745',
  },
  vendaForma: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  produtoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  produtoInfo: {
    flex: 1,
  },
  produtoNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  produtoEstoque: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: '#0066cc',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});


