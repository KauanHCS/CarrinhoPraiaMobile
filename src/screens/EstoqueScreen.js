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
import { produtosAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function EstoqueScreen() {
  const { user } = useAuth();
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [quantidade, setQuantidade] = useState('');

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
      Alert.alert('Erro', 'Erro de conexão');
    } finally {
      setLoading(false);
    }
  };

  const abrirModalReabastecer = (produto) => {
    setProdutoSelecionado(produto);
    setQuantidade('');
    setModalVisible(true);
  };

  const reabastecer = async () => {
    if (!quantidade || parseInt(quantidade) <= 0) {
      Alert.alert('Erro', 'Digite uma quantidade válida');
      return;
    }

    try {
      const response = await produtosAPI.reabastecer(
        produtoSelecionado.id,
        parseInt(quantidade)
      );

      if (response.success) {
        Alert.alert('Sucesso', 'Estoque reabastecido!');
        setModalVisible(false);
        loadProdutos();
      } else {
        Alert.alert('Erro', response.message);
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro de conexão');
    }
  };

  const getEstoqueStatus = (quantidade, limiteMinimo) => {
    if (quantidade <= 0) return { color: '#dc3545', text: 'Sem estoque' };
    if (quantidade <= limiteMinimo) return { color: '#ffc107', text: 'Estoque baixo' };
    return { color: '#28a745', text: 'Normal' };
  };

  const renderProduto = ({ item }) => {
    const status = getEstoqueStatus(item.quantidade, item.limite_minimo || 5);
    
    return (
      <View style={styles.produtoCard}>
        <View style={styles.produtoInfo}>
          <Text style={styles.produtoNome}>{item.nome}</Text>
          <View style={styles.estoqueInfo}>
            <Text style={styles.estoqueLabel}>Estoque atual:</Text>
            <Text style={[styles.estoqueValor, { color: status.color }]}>
              {`${item.quantidade} unidades`}
            </Text>
          </View>
          <View style={styles.estoqueInfo}>
            <Text style={styles.estoqueLabel}>Limite mínimo:</Text>
            <Text style={styles.estoqueValor}>{`${item.limite_minimo || 5} unidades`}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: status.color + '20' }]}>
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.text}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.reabastecerButton}
          onPress={() => abrirModalReabastecer(item)}
        >
          <Ionicons name="add-circle" size={24} color="#0066cc" />
          <Text style={styles.reabastecerText}>Reabastecer</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={produtos}
        renderItem={renderProduto}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
      />

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Reabastecer Estoque</Text>
            <Text style={styles.produtoNomeModal}>{produtoSelecionado?.nome}</Text>
            <Text style={styles.estoqueAtual}>
              {`Estoque atual: ${produtoSelecionado?.quantidade} unidades`}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Quantidade a adicionar"
              value={quantidade}
              onChangeText={setQuantidade}
              keyboardType="numeric"
            />

            {quantidade && (
              <Text style={styles.novoEstoque}>
                {`Novo estoque: ${parseInt(produtoSelecionado?.quantidade || 0) + parseInt(quantidade || 0)} unidades`}
              </Text>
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
                onPress={reabastecer}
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
  list: {
    padding: 15,
  },
  produtoCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
  },
  produtoInfo: {
    marginBottom: 15,
  },
  produtoNome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  estoqueInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  estoqueLabel: {
    fontSize: 14,
    color: '#666',
  },
  estoqueValor: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    marginTop: 10,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  reabastecerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e6f2ff',
    padding: 10,
    borderRadius: 8,
  },
  reabastecerText: {
    color: '#0066cc',
    fontSize: 16,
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
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  produtoNomeModal: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  estoqueAtual: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 10,
  },
  novoEstoque: {
    fontSize: 14,
    color: '#28a745',
    fontWeight: '600',
    marginBottom: 20,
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


