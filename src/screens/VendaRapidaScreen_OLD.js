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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { produtosAPI, vendasAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function VendaRapidaScreen() {
  const { user } = useAuth();
  const [produtos, setProdutos] = useState([]);
  const [carrinho, setCarrinho] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [formaPagamento, setFormaPagamento] = useState('dinheiro');
  const [valorPago, setValorPago] = useState('');

  useEffect(() => {
    loadProdutos();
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

  const finalizarVenda = async () => {
    if (carrinho.length === 0) {
      Alert.alert('Erro', 'Adicione produtos ao carrinho');
      return;
    }

    if (formaPagamento === 'dinheiro' && (!valorPago || parseFloat(valorPago) < calcularTotal())) {
      Alert.alert('Erro', 'Valor pago insuficiente');
      return;
    }

    try {
      const response = await vendasAPI.finalizar({
        carrinho: JSON.stringify(carrinho),
        forma_pagamento: formaPagamento,
        valor_pago: formaPagamento === 'dinheiro' ? valorPago : calcularTotal().toString(),
        nome_cliente: '',
        telefone_cliente: '',
        criar_pedido: '0',
      });

      if (response.success) {
        Alert.alert('Sucesso', 'Venda finalizada com sucesso!', [
          { text: 'OK', onPress: () => {
            setCarrinho([]);
            setModalVisible(false);
            setValorPago('');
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

      {/* Modal de Pagamento */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Forma de Pagamento</Text>
            
            <View style={styles.pagamentoOptions}>
              {['dinheiro', 'pix', 'cartao'].map((opcao) => (
                <TouchableOpacity
                  key={opcao}
                  style={[
                    styles.pagamentoOption,
                    formaPagamento === opcao && styles.pagamentoOptionSelected,
                  ]}
                  onPress={() => setFormaPagamento(opcao)}
                >
                  <Text style={styles.pagamentoText}>
                    {opcao.charAt(0).toUpperCase() + opcao.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {formaPagamento === 'dinheiro' && (
              <View style={styles.valorContainer}>
                <Text style={styles.valorLabel}>Valor Pago:</Text>
                <TextInput
                  style={styles.valorInput}
                  placeholder="0.00"
                  value={valorPago}
                  onChangeText={setValorPago}
                  keyboardType="numeric"
                />
                {valorPago && parseFloat(valorPago) > calcularTotal() && (
                  <Text style={styles.trocoText}>
                    {`Troco: R$ ${(parseFloat(valorPago) - calcularTotal()).toFixed(2)}`}
                  </Text>
                )}
              </View>
            )}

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
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  pagamentoOptions: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  pagamentoOption: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
    marginHorizontal: 5,
  },
  pagamentoOptionSelected: {
    borderColor: '#0066cc',
    backgroundColor: '#e6f2ff',
  },
  pagamentoText: {
    fontSize: 16,
    fontWeight: '600',
  },
  valorContainer: {
    marginBottom: 20,
  },
  valorLabel: {
    fontSize: 16,
    marginBottom: 10,
  },
  valorInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    fontSize: 18,
  },
  trocoText: {
    marginTop: 10,
    fontSize: 16,
    color: '#28a745',
    fontWeight: '600',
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
});


