import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { fiadoAPI } from '../services/api';

export default function FiadoScreen() {
  const [dashboard, setDashboard] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalClienteVisible, setModalClienteVisible] = useState(false);
  const [modalPagamentoVisible, setModalPagamentoVisible] = useState(false);
  const [clienteSelecionado, setClienteSelecionado] = useState(null);
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    cpf: '',
    endereco: '',
    limite_credito: '500',
  });
  const [pagamentoData, setPagamentoData] = useState({
    valor: '',
    forma_pagamento: 'Dinheiro',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dashboardRes, clientesRes] = await Promise.all([
        fiadoAPI.getDashboard(),
        fiadoAPI.listarClientes(),
      ]);

      if (dashboardRes.success) {
        setDashboard(dashboardRes.data);
      }
      if (clientesRes.success) {
        setClientes(clientesRes.data || []);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const cadastrarCliente = async () => {
    if (!formData.nome) {
      Alert.alert('Erro', 'Nome é obrigatório');
      return;
    }

    try {
      const response = await fiadoAPI.cadastrarCliente(formData);
      if (response.success) {
        Alert.alert('Sucesso', 'Cliente cadastrado!');
        setModalClienteVisible(false);
        setFormData({
          nome: '',
          telefone: '',
          cpf: '',
          endereco: '',
          limite_credito: '500',
        });
        loadData();
      } else {
        Alert.alert('Erro', response.message);
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro de conexão');
    }
  };

  const abrirModalPagamento = (cliente) => {
    setClienteSelecionado(cliente);
    setPagamentoData({ valor: '', forma_pagamento: 'Dinheiro' });
    setModalPagamentoVisible(true);
  };

  const registrarPagamento = async () => {
    if (!pagamentoData.valor || parseFloat(pagamentoData.valor) <= 0) {
      Alert.alert('Erro', 'Digite um valor válido');
      return;
    }

    if (parseFloat(pagamentoData.valor) > clienteSelecionado.saldo_devedor) {
      Alert.alert('Erro', 'Valor maior que o saldo devedor');
      return;
    }

    try {
      const response = await fiadoAPI.registrarPagamento({
        cliente_id: clienteSelecionado.id,
        valor: pagamentoData.valor,
        forma_pagamento: pagamentoData.forma_pagamento,
      });

      if (response.success) {
        Alert.alert('Sucesso', 'Pagamento registrado!');
        setModalPagamentoVisible(false);
        loadData();
      } else {
        Alert.alert('Erro', response.message);
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro de conexão');
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value || 0);
  };

  const renderCliente = ({ item }) => (
    <View style={styles.clienteCard}>
      <View style={styles.clienteInfo}>
        <Text style={styles.clienteNome}>{item.nome}</Text>
        {item.telefone && (
          <Text style={styles.clienteTelefone}>{item.telefone}</Text>
        )}
        <View style={styles.saldoContainer}>
          <Text style={styles.saldoLabel}>Saldo Devedor:</Text>
          <Text style={[
            styles.saldoValor,
            { color: item.saldo_devedor > 0 ? '#dc3545' : '#28a745' }
          ]}>
            {formatCurrency(item.saldo_devedor)}
          </Text>
        </View>
      </View>
      {item.saldo_devedor > 0 && (
        <TouchableOpacity
          style={styles.pagarButton}
          onPress={() => abrirModalPagamento(item)}
        >
          <Ionicons name="cash-outline" size={20} color="#fff" />
          <Text style={styles.pagarText}>Pagar</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Dashboard */}
      {dashboard && (
        <View style={styles.dashboardContainer}>
          <View style={styles.kpiCard}>
            <LinearGradient
              colors={['#0066cc', '#0099ff']}
              style={styles.kpiGradient}
            >
              <Ionicons name="cash" size={30} color="#fff" />
              <Text style={styles.kpiLabel}>Total a Receber</Text>
              <Text style={styles.kpiValue}>
                {formatCurrency(dashboard.total_receber)}
              </Text>
            </LinearGradient>
          </View>

          <View style={styles.kpiCard}>
            <LinearGradient
              colors={['#28a745', '#20c997']}
              style={styles.kpiGradient}
            >
              <Ionicons name="people" size={30} color="#fff" />
              <Text style={styles.kpiLabel}>Clientes com Dívida</Text>
              <Text style={styles.kpiValue}>{dashboard.qtd_clientes}</Text>
            </LinearGradient>
          </View>
        </View>
      )}

      {/* Botão Adicionar Cliente */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setModalClienteVisible(true)}
      >
        <Ionicons name="person-add" size={24} color="#fff" />
        <Text style={styles.addButtonText}>Novo Cliente</Text>
      </TouchableOpacity>

      {/* Lista de Clientes */}
      <FlatList
        data={clientes}
        renderItem={renderCliente}
        keyExtractor={(item) => item.id.toString()}
        scrollEnabled={false}
        contentContainerStyle={styles.list}
      />

      {/* Modal Cadastro Cliente */}
      <Modal
        visible={modalClienteVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalClienteVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Novo Cliente</Text>
            <ScrollView>
              <TextInput
                style={styles.input}
                placeholder="Nome *"
                value={formData.nome}
                onChangeText={(text) => setFormData({ ...formData, nome: text })}
              />
              <TextInput
                style={styles.input}
                placeholder="Telefone"
                value={formData.telefone}
                onChangeText={(text) => setFormData({ ...formData, telefone: text })}
                keyboardType="phone-pad"
              />
              <TextInput
                style={styles.input}
                placeholder="CPF"
                value={formData.cpf}
                onChangeText={(text) => setFormData({ ...formData, cpf: text })}
              />
              <TextInput
                style={styles.input}
                placeholder="Endereço"
                value={formData.endereco}
                onChangeText={(text) => setFormData({ ...formData, endereco: text })}
                multiline
              />
              <TextInput
                style={styles.input}
                placeholder="Limite de Crédito"
                value={formData.limite_credito}
                onChangeText={(text) => setFormData({ ...formData, limite_credito: text })}
                keyboardType="numeric"
              />
            </ScrollView>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalClienteVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={cadastrarCliente}
              >
                <Text style={styles.saveButtonText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Pagamento */}
      <Modal
        visible={modalPagamentoVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalPagamentoVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Registrar Pagamento</Text>
            <Text style={styles.clienteNomeModal}>
              {clienteSelecionado?.nome}
            </Text>
            <Text style={styles.saldoDevedor}>
              {`Saldo devedor: ${formatCurrency(clienteSelecionado?.saldo_devedor)}`}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Valor do pagamento"
              value={pagamentoData.valor}
              onChangeText={(text) => setPagamentoData({ ...pagamentoData, valor: text })}
              keyboardType="numeric"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalPagamentoVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={registrarPagamento}
              >
                <Text style={styles.confirmButtonText}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  dashboardContainer: {
    flexDirection: 'row',
    padding: 15,
  },
  kpiCard: {
    flex: 1,
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 3,
    marginHorizontal: 5,
  },
  kpiGradient: {
    padding: 15,
    alignItems: 'center',
  },
  kpiLabel: {
    color: '#fff',
    fontSize: 12,
    marginTop: 5,
    opacity: 0.9,
  },
  kpiValue: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 5,
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: '#0066cc',
    margin: 15,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  list: {
    padding: 15,
  },
  clienteCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
  },
  clienteInfo: {
    flex: 1,
  },
  clienteNome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  clienteTelefone: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  saldoContainer: {
    flexDirection: 'row',
    marginTop: 10,
  },
  saldoLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 10,
  },
  saldoValor: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  pagarButton: {
    flexDirection: 'row',
    backgroundColor: '#28a745',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  pagarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 5,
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
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  clienteNomeModal: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  saldoDevedor: {
    fontSize: 16,
    color: '#dc3545',
    fontWeight: '600',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#0066cc',
  },
  confirmButton: {
    backgroundColor: '#28a745',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});


