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

export default function ProdutosScreen() {
  const { user } = useAuth();
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [produtoEditando, setProdutoEditando] = useState(null);
  const [formData, setFormData] = useState({
    nome: '',
    categoria: 'outros',
    preco_compra: '',
    preco_venda: '',
    quantidade: '',
    limite_minimo: '5',
  });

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

  const abrirModal = (produto = null) => {
    if (produto) {
      setProdutoEditando(produto);
      setFormData({
        nome: produto.nome,
        categoria: produto.categoria,
        preco_compra: produto.preco_compra?.toString() || '',
        preco_venda: produto.preco_venda?.toString() || produto.preco?.toString() || '',
        quantidade: produto.quantidade?.toString() || '',
        limite_minimo: produto.limite_minimo?.toString() || '5',
      });
    } else {
      setProdutoEditando(null);
      setFormData({
        nome: '',
        categoria: 'outros',
        preco_compra: '',
        preco_venda: '',
        quantidade: '',
        limite_minimo: '5',
      });
    }
    setModalVisible(true);
  };

  const salvarProduto = async () => {
    if (!formData.nome || !formData.preco_venda) {
      Alert.alert('Erro', 'Preencha todos os campos obrigatórios');
      return;
    }

    try {
      const data = {
        nome: formData.nome,
        categoria: formData.categoria,
        preco_compra: parseFloat(formData.preco_compra) || 0,
        preco_venda: parseFloat(formData.preco_venda),
        quantidade: parseInt(formData.quantidade) || 0,
        limite_minimo: parseInt(formData.limite_minimo) || 5,
      };

      if (produtoEditando) {
        data.id = produtoEditando.id;
        const response = await produtosAPI.atualizar(data);
        if (response.success) {
          Alert.alert('Sucesso', 'Produto atualizado!');
          setModalVisible(false);
          loadProdutos();
        } else {
          Alert.alert('Erro', response.message);
        }
      } else {
        const response = await produtosAPI.salvar(data);
        if (response.success) {
          Alert.alert('Sucesso', 'Produto cadastrado!');
          setModalVisible(false);
          loadProdutos();
        } else {
          Alert.alert('Erro', response.message);
        }
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro de conexão');
    }
  };

  const excluirProduto = (produto) => {
    Alert.alert(
      'Confirmar',
      `Deseja excluir o produto ${produto.nome}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await produtosAPI.excluir(produto.id);
              if (response.success) {
                Alert.alert('Sucesso', 'Produto excluído!');
                loadProdutos();
              } else {
                Alert.alert('Erro', response.message);
              }
            } catch (error) {
              Alert.alert('Erro', 'Erro de conexão');
            }
          },
        },
      ]
    );
  };

  const renderProduto = ({ item }) => (
    <View style={styles.produtoCard}>
      <View style={styles.produtoInfo}>
        <Text style={styles.produtoNome}>{item.nome}</Text>
        <Text style={styles.produtoCategoria}>{item.categoria}</Text>
        <Text style={styles.produtoPreco}>
          {`R$ ${parseFloat(item.preco_venda || item.preco).toFixed(2)}`}
        </Text>
        <Text style={styles.produtoEstoque}>
          {`Estoque: ${item.quantidade} (Mín: ${item.limite_minimo || 5})`}
        </Text>
      </View>
      <View style={styles.produtoActions}>
        <TouchableOpacity onPress={() => abrirModal(item)} style={{marginRight: 15}}>
          <Ionicons name="create-outline" size={24} color="#0066cc" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => excluirProduto(item)}>
          <Ionicons name="trash-outline" size={24} color="#dc3545" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => abrirModal()}
      >
        <Ionicons name="add-circle" size={30} color="#fff" />
        <Text style={styles.addButtonText}>Novo Produto</Text>
      </TouchableOpacity>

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
            <Text style={styles.modalTitle}>
              {produtoEditando ? 'Editar Produto' : 'Novo Produto'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Nome do produto"
              value={formData.nome}
              onChangeText={(text) => setFormData({ ...formData, nome: text })}
            />

            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Preço de compra"
                value={formData.preco_compra}
                onChangeText={(text) => setFormData({ ...formData, preco_compra: text })}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Preço de venda *"
                value={formData.preco_venda}
                onChangeText={(text) => setFormData({ ...formData, preco_venda: text })}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Quantidade"
                value={formData.quantidade}
                onChangeText={(text) => setFormData({ ...formData, quantidade: text })}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Limite mínimo"
                value={formData.limite_minimo}
                onChangeText={(text) => setFormData({ ...formData, limite_minimo: text })}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={salvarProduto}
              >
                <Text style={styles.saveButtonText}>Salvar</Text>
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
  produtoCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    elevation: 2,
  },
  produtoInfo: {
    flex: 1,
  },
  produtoNome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  produtoCategoria: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  produtoPreco: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0066cc',
    marginTop: 5,
  },
  produtoEstoque: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  produtoActions: {
    flexDirection: 'row',
    alignItems: 'center',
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
  row: {
    flexDirection: 'row',
  },
  halfInput: {
    flex: 1,
    marginHorizontal: 5,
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
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});


