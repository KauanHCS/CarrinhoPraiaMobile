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
import { produtosAPI, vendasAPI, fiadoAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function VendaRapidaScreen() {
  const { user } = useAuth();
  const [produtos, setProdutos] = useState([]);
  const [carrinho, setCarrinho] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  
  // Estados para múltiplos pagamentos
  const [pagamentos, setPagamentos] = useState([
    { forma: 'dinheiro', valor: '', ativo: true },
  ]);
  const [clientesFiado, setClientesFiado] = useState([]);
  const [clienteFiadoSelecionado, setClienteFiadoSelecionado] = useState(null);
  const [modalFiadoVisible, setModalFiadoVisible] = useState(false);

  useEffect(() => {
    loadProdutos();
    loadClientesFiado();
  }, []);

  const loadProdutos = async () => {
    try {
      const response = await produtosAPI.listar();
      if (response.success) {
        setProdutos(response.data || []);
      } else {
        Alert.alert('Erro', response.message || 'Erro ao carregar produtos');
      }
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      Alert.alert('Erro', 'Erro de conexão ao carregar produtos');
    } finally {
      setLoading(false);
    }
  };

  const loadClientesFiado = async () => {
    try {
      const response = await fiadoAPI.listarClientes();
      if (response.success) {
        setClientesFiado(response.data || []);
      }
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
    }
  };

  const adicionarAoCarrinho = (produto) => {
    if (produto.quantidade <= 0) {
      Alert.alert('Erro', 'Produto sem estoque');
      return;
    }

    const itemExistente = carrinho.find(item => item.id === produto.id);
    
    if (itemExistente) {
      if (itemExistente.quantidade >= produto.quantidade) {
        Alert.alert('Erro', 'Quantidade insuficiente em estoque');
        return;
      }
      setCarrinho(carrinho.map(item =>
        item.id === produto.id
          ? { ...item, quantidade: item.quantidade + 1 }
          : item
      ));
    } else {
      setCarrinho([...carrinho, {
        id: produto.id,
        nome: produto.nome,
        preco: parseFloat(produto.preco_venda || produto.preco),
        quantidade: 1,
      }]);
    }
  };

  const removerDoCarrinho = (id) => {
    setCarrinho(carrinho.filter(item => item.id !== id));
  };

  const ajustarQuantidade = (id, delta) => {
    setCarrinho(carrinho.map(item => {
      if (item.id === id) {
        const novaQuantidade = item.quantidade + delta;
        if (novaQuantidade <= 0) {
          return null;
        }
        return { ...item, quantidade: novaQuantidade };
      }
      return item;
    }).filter(Boolean));
  };

  const calcularTotal = () => {
    return carrinho.reduce((total, item) => total + (item.preco * item.quantidade), 0);
  };

  const adicionarFormaPagamento = () => {
    if (pagamentos.length >= 3) {
      Alert.alert('Limite', 'Máximo de 3 formas de pagamento');
      return;
    }
    setPagamentos([...pagamentos, { forma: 'dinheiro', valor: '', ativo: true }]);
  };

  const removerFormaPagamento = (index) => {
    if (pagamentos.length === 1) {
      Alert.alert('Erro', 'Precisa ter pelo menos 1 forma de pagamento');
      return;
    }
    setPagamentos(pagamentos.filter((_, i) => i !== index));
  };

  const atualizarPagamento = (index, campo, valor) => {
    const novosPagamentos = [...pagamentos];
    novosPagamentos[index][campo] = valor;
    setPagamentos(novosPagamentos);
  };

  const calcularTotalPagamentos = () => {
    return pagamentos.reduce((total, pag) => total + parseFloat(pag.valor || 0), 0);
  };

  const finalizarVenda = async () => {
    if (carrinho.length === 0) {
      Alert.alert('Erro', 'Adicione produtos ao carrinho');
      return;
    }

    const totalVenda = calcularTotal();
    const totalPago = calcularTotalPagamentos();

    if (Math.abs(totalVenda - totalPago) > 0.01) {
      Alert.alert('Erro', `Valor pago (R$ ${totalPago.toFixed(2)}) diferente do total (R$ ${totalVenda.toFixed(2)})`);
      return;
    }

    // Preparar dados de pagamento
    const dadosVenda = {
      carrinho: JSON.stringify(carrinho),
      forma_pagamento: pagamentos[0].forma,
      valor_pago: pagamentos[0].valor,
      nome_cliente: '',
      telefone_cliente: '',
      criar_pedido: '0',
    };

    // Adicionar pagamentos secundários e terciários
    if (pagamentos[1]) {
      dadosVenda.forma_pagamento_secundaria = pagamentos[1].forma;
      dadosVenda.valor_pago_secundario = pagamentos[1].valor;
    }

    if (pagamentos[2]) {
      dadosVenda.forma_pagamento_terciaria = pagamentos[2].forma;
      dadosVenda.valor_pago_terciario = pagamentos[2].valor;
    }

    // Se houver pagamento fiado, adicionar cliente
    const pagamentoFiado = pagamentos.find(p => p.forma === 'fiado');
    if (pagamentoFiado && clienteFiadoSelecionado) {
      dadosVenda.cliente_fiado_id = clienteFiadoSelecionado.id;
    }

    try {
      const response = await vendasAPI.finalizar(dadosVenda);

      if (response.success) {
        Alert.alert('Sucesso', 'Venda finalizada com sucesso!', [
          { text: 'OK', onPress: () => {
            setCarrinho([]);
            setModalVisible(false);
            setPagamentos([{ forma: 'dinheiro', valor: '', ativo: true }]);
            setClienteFiadoSelecionado(null);
            loadProdutos();
          }},
        ]);
      } else {
        Alert.alert('Erro', response.message || 'Erro ao finalizar venda');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro de conexão');
    }
  };

  const renderProduto = ({ item }) => (
    <TouchableOpacity
      style={styles.produtoCard}
      onPress={() => adicionarAoCarrinho(item)}
      disabled={item.quantidade <= 0}
    >
      <View style={styles.produtoInfo}>
        <Text style={styles.produtoNome}>{item.nome}</Text>
        <Text style={styles.produtoPreco}>
          {`R$ ${parseFloat(item.preco_venda || item.preco).toFixed(2)}`}
        </Text>
        <Text style={styles.produtoEstoque}>
          {`Estoque: ${item.quantidade}`}
        </Text>
      </View>
      {item.quantidade > 0 ? (
        <Ionicons name="add-circle" size={30} color="#0066cc" />
      ) : (
        <Ionicons name="close-circle" size={30} color="#dc3545" />
      )}
    </TouchableOpacity>
  );

  const renderCarrinhoItem = ({ item }) => (
    <View style={styles.carrinhoItem}>
      <View style={styles.carrinhoInfo}>
        <Text style={styles.carrinhoNome}>{item.nome}</Text>
        <Text style={styles.carrinhoPreco}>
          {`R$ ${(item.preco * item.quantidade).toFixed(2)}`}
        </Text>
      </View>
      <View style={styles.carrinhoControls}>
        <TouchableOpacity onPress={() => ajustarQuantidade(item.id, -1)}>
          <Ionicons name="remove-circle" size={24} color="#dc3545" />
        </TouchableOpacity>
        <Text style={styles.carrinhoQtd}>{item.quantidade}</Text>
        <TouchableOpacity onPress={() => ajustarQuantidade(item.id, 1)}>
          <Ionicons name="add-circle" size={24} color="#28a745" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => removerDoCarrinho(item.id)}>
          <Ionicons name="trash" size={24} color="#dc3545" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Lista de Produtos */}
      <View style={styles.produtosContainer}>
        <Text style={styles.sectionTitle}>Produtos Disponíveis</Text>
        <FlatList
          data={produtos}
          renderItem={renderProduto}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          contentContainerStyle={styles.produtosList}
        />
      </View>

      {/* Carrinho Flutuante */}
      {carrinho.length > 0 && (
        <View style={styles.carrinhoContainer}>
          <Text style={styles.carrinhoTitle}>{`Carrinho (${carrinho.length})`}</Text>
          <FlatList
            data={carrinho}
            renderItem={renderCarrinhoItem}
            keyExtractor={(item) => item.id.toString()}
            style={styles.carrinhoList}
          />
          <View style={styles.carrinhoTotal}>
            <Text style={styles.totalText}>
              {`Total: R$ ${calcularTotal().toFixed(2)}`}
            </Text>
            <TouchableOpacity
              style={styles.finalizarButton}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.finalizarText}>Finalizar Venda</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Modal de Pagamento Múltiplo */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>Formas de Pagamento</Text>
              
              <Text style={styles.totalVendaText}>
                {`Total da Venda: R$ ${calcularTotal().toFixed(2)}`}
              </Text>

              {/* Formas de Pagamento */}
              {pagamentos.map((pagamento, index) => (
                <View key={index} style={styles.pagamentoItem}>
                  <View style={styles.pagamentoHeader}>
                    <Text style={styles.pagamentoLabel}>{`Pagamento ${index + 1}`}</Text>
                    {pagamentos.length > 1 && (
                      <TouchableOpacity onPress={() => removerFormaPagamento(index)}>
                        <Ionicons name="close-circle" size={24} color="#dc3545" />
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={styles.pagamentoOptions}>
                    {['dinheiro', 'pix', 'cartao', 'fiado'].map((opcao) => (
                      <TouchableOpacity
                        key={opcao}
                        style={[
                          styles.pagamentoOption,
                          pagamento.forma === opcao && styles.pagamentoOptionSelected,
                        ]}
                        onPress={() => {
                          atualizarPagamento(index, 'forma', opcao);
                          if (opcao === 'fiado') {
                            setModalFiadoVisible(true);
                          }
                        }}
                      >
                        <Text style={styles.pagamentoText}>
                          {opcao.charAt(0).toUpperCase() + opcao.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <TextInput
                    style={styles.valorInput}
                    placeholder={`Valor (R$)`}
                    value={pagamento.valor}
                    onChangeText={(text) => atualizarPagamento(index, 'valor', text)}
                    keyboardType="numeric"
                  />

                  {pagamento.forma === 'fiado' && clienteFiadoSelecionado && (
                    <Text style={styles.clienteFiadoText}>
                      {`Cliente: ${clienteFiadoSelecionado.nome}`}
                    </Text>
                  )}

                  {pagamento.forma === 'dinheiro' && parseFloat(pagamento.valor) > 0 && (
                    calcularTotal() - calcularTotalPagamentos() < 0 && (
                      <Text style={styles.trocoText}>
                        {`Troco: R$ ${Math.abs(calcularTotal() - calcularTotalPagamentos()).toFixed(2)}`}
                      </Text>
                    )
                  )}
                </View>
              ))}

              {/* Botão Adicionar Forma de Pagamento */}
              {pagamentos.length < 3 && (
                <TouchableOpacity
                  style={styles.addPagamentoButton}
                  onPress={adicionarFormaPagamento}
                >
                  <Ionicons name="add-circle" size={20} color="#0066cc" />
                  <Text style={styles.addPagamentoText}>Adicionar Forma de Pagamento</Text>
                </TouchableOpacity>
              )}

              {/* Total Pago */}
              <View style={styles.totalPagoContainer}>
                <Text style={styles.totalPagoLabel}>Total Pago:</Text>
                <Text style={[
                  styles.totalPagoValue,
                  { color: Math.abs(calcularTotal() - calcularTotalPagamentos()) < 0.01 ? '#28a745' : '#dc3545' }
                ]}>
                  {`R$ ${calcularTotalPagamentos().toFixed(2)}`}
                </Text>
              </View>

              {/* Botões */}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={finalizarVenda}
                >
                  <Text style={styles.confirmButtonText}>Confirmar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal Selecionar Cliente Fiado */}
      <Modal
        visible={modalFiadoVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalFiadoVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecionar Cliente</Text>
            <ScrollView style={{maxHeight: 400}}>
              {clientesFiado.map((cliente) => (
                <TouchableOpacity
                  key={cliente.id}
                  style={styles.clienteItem}
                  onPress={() => {
                    setClienteFiadoSelecionado(cliente);
                    setModalFiadoVisible(false);
                  }}
                >
                  <Text style={styles.clienteNome}>{cliente.nome}</Text>
                  <Text style={styles.clienteSaldo}>
                    {`Saldo: R$ ${parseFloat(cliente.saldo_devedor || 0).toFixed(2)}`}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setModalFiadoVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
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
  produtosContainer: {
    flex: 1,
    padding: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  produtosList: {
    paddingBottom: 100,
  },
  produtoCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    margin: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
  },
  produtoInfo: {
    flex: 1,
  },
  produtoNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  produtoPreco: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0066cc',
    marginTop: 5,
  },
  produtoEstoque: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  carrinhoContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 15,
    maxHeight: '60%',
    elevation: 10,
  },
  carrinhoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  carrinhoList: {
    maxHeight: 200,
  },
  carrinhoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  carrinhoInfo: {
    flex: 1,
  },
  carrinhoNome: {
    fontSize: 16,
    fontWeight: '600',
  },
  carrinhoPreco: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  carrinhoControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  carrinhoQtd: {
    fontSize: 16,
    fontWeight: 'bold',
    minWidth: 30,
    textAlign: 'center',
    marginHorizontal: 10,
  },
  carrinhoTotal: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 2,
    borderTopColor: '#0066cc',
  },
  totalText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  finalizarButton: {
    backgroundColor: '#0066cc',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
  },
  finalizarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  totalVendaText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0066cc',
    marginBottom: 20,
    textAlign: 'center',
  },
  pagamentoItem: {
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  pagamentoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  pagamentoLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  pagamentoOptions: {
    flexDirection: 'row',
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  pagamentoOption: {
    flex: 1,
    minWidth: '45%',
    padding: 10,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
    marginHorizontal: 5,
    marginBottom: 5,
  },
  pagamentoOptionSelected: {
    borderColor: '#0066cc',
    backgroundColor: '#e6f2ff',
  },
  pagamentoText: {
    fontSize: 14,
    fontWeight: '600',
  },
  valorInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginTop: 10,
  },
  clienteFiadoText: {
    marginTop: 10,
    fontSize: 14,
    color: '#0066cc',
    fontWeight: '600',
  },
  trocoText: {
    marginTop: 10,
    fontSize: 14,
    color: '#28a745',
    fontWeight: '600',
  },
  addPagamentoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#0066cc',
    borderStyle: 'dashed',
    marginBottom: 15,
  },
  addPagamentoText: {
    marginLeft: 8,
    color: '#0066cc',
    fontWeight: '600',
  },
  totalPagoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    marginBottom: 15,
  },
  totalPagoLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  totalPagoValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalButtons: {
    flexDirection: 'row',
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
  confirmButton: {
    backgroundColor: '#0066cc',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  clienteItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  clienteNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  clienteSaldo: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
});
