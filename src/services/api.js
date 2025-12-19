import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configurar URL base da API
// Para dispositivo físico (use o IP da sua máquina)
const API_BASE_URL = 'http://172.22.48.23/Proj_Carrinho_Praia/src/Controllers/actions.php';

// Para emulador Android, use:
// const API_BASE_URL = 'http://10.0.2.2/Proj_Carrinho_Praia/src/Controllers/actions.php';

// Para iOS Simulator, use:
// const API_BASE_URL = 'http://localhost/Proj_Carrinho_Praia/src/Controllers/actions.php';

// Criar instância do axios
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
  },
  withCredentials: true, // Importante para manter sessões PHP
});

// Função para fazer requisições POST
export const postRequest = async (action, data = {}) => {
  try {
    // Obter dados do usuário do AsyncStorage
    const userData = await AsyncStorage.getItem('user');
    let userId = null;
    if (userData) {
      const user = JSON.parse(userData);
      userId = user.id;
    }

    const formData = new URLSearchParams();
    formData.append('action', action);
    
    // Adicionar usuario_id automaticamente se disponível
    if (userId && !data.usuario_id) {
      formData.append('usuario_id', userId);
    }
    
    Object.keys(data).forEach(key => {
      if (data[key] === null || data[key] === undefined) {
        return; // Não enviar valores null/undefined
      }
      if (typeof data[key] === 'object' && !(data[key] instanceof File)) {
        formData.append(key, JSON.stringify(data[key]));
      } else {
        formData.append(key, data[key]);
      }
    });

    const response = await api.post('', formData.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    return response.data;
  } catch (error) {
    console.error('Erro na requisição:', error);
    
    // Tratamento de erros mais detalhado
    if (error.response) {
      // Servidor respondeu com erro
      return {
        success: false,
        message: error.response.data?.message || `Erro ${error.response.status}: ${error.response.statusText}`,
        status: error.response.status,
      };
    } else if (error.request) {
      // Requisição foi feita mas não houve resposta
      return {
        success: false,
        message: 'Não foi possível conectar ao servidor. Verifique se o WAMP está rodando e se o IP está correto.',
      };
    } else {
      // Erro ao configurar a requisição
      return {
        success: false,
        message: error.message || 'Erro de conexão',
      };
    }
  }
};

// Função para fazer requisições GET
export const getRequest = async (action, params = {}) => {
  try {
    // Obter dados do usuário do AsyncStorage
    const userData = await AsyncStorage.getItem('user');
    let userId = null;
    if (userData) {
      const user = JSON.parse(userData);
      userId = user.id;
    }

    // Adicionar usuario_id automaticamente se disponível e não fornecido
    if (userId && !params.usuario_id) {
      params.usuario_id = userId;
    }

    const queryParams = new URLSearchParams({
      action,
      ...params,
    });

    const response = await api.get(`?${queryParams.toString()}`);
    return response.data;
  } catch (error) {
    console.error('Erro na requisição:', error);
    
    // Tratamento de erros mais detalhado
    if (error.response) {
      // Servidor respondeu com erro
      return {
        success: false,
        message: error.response.data?.message || `Erro ${error.response.status}: ${error.response.statusText}`,
        status: error.response.status,
      };
    } else if (error.request) {
      // Requisição foi feita mas não houve resposta
      return {
        success: false,
        message: 'Não foi possível conectar ao servidor. Verifique se o WAMP está rodando e se o IP está correto.',
      };
    } else {
      // Erro ao configurar a requisição
      return {
        success: false,
        message: error.message || 'Erro de conexão',
      };
    }
  }
};

// Funções específicas da API
export const authAPI = {
  login: (email, password) => postRequest('login', { email, password }),
  register: (data) => postRequest('register', data),
};

export const produtosAPI = {
  listar: () => getRequest('listar_produtos'),
  salvar: (data) => postRequest('salvar_produto', data),
  atualizar: (data) => postRequest('atualizar_produto', data),
  excluir: (id) => postRequest('excluir_produto', { id }),
  reabastecer: (produtoId, quantidade) => postRequest('reabastecer', { produto_id: produtoId, quantidade }),
};

export const vendasAPI = {
  finalizar: (data) => postRequest('finalizar_venda', data),
  listar: (filtros = {}) => getRequest('listar_vendas', filtros),
  obter: (vendaId) => getRequest('obter_venda', { venda_id: vendaId }),
};

export const fiadoAPI = {
  listarClientes: () => getRequest('listarClientesFiado'),
  cadastrarCliente: (data) => postRequest('cadastrarClienteFiado', data),
  registrarPagamento: (data) => postRequest('registrarPagamentoFiado', data),
  obterHistorico: (clienteId) => getRequest('obterHistoricoCliente', { cliente_id: clienteId }),
  getDashboard: () => getRequest('getDashboardFiado'),
};

export const dashboardAPI = {
  getMetrics: () => getRequest('getDashboardMetrics'),
};

export default api;

