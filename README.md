# Carrinho de Praia - Mobile App

Aplicativo mobile React Native para gestão de vendas em carrinhos de praia.

> ⚠️ **IMPORTANTE:** Este app foi recentemente corrigido e está totalmente integrado com a API PHP. Veja `CORRECOES_IMPLEMENTADAS.md` para detalhes.

## 🚀 Tecnologias

- **React Native** com **Expo SDK 54**
- **React Navigation** (Navegação)
- **Axios** (Requisições HTTP)
- **AsyncStorage** (Armazenamento local)
- **Expo Linear Gradient** (Gradientes)
- **React Native Vector Icons** (Ícones)

## 📱 Funcionalidades

- ✅ Login/Cadastro de usuários
- ✅ Dashboard com KPIs em tempo real
- ✅ Venda Rápida (carrinho de compras)
- ✅ Gestão de Produtos
- ✅ Controle de Estoque
- ✅ Sistema de Fiado/Caderneta
- ✅ Relatórios (em desenvolvimento)
- ✅ Perfil do usuário

## 🛠️ Instalação

### 1. Instale as dependências
```bash
npm install
```

### 2. Configure a URL da API

Edite o arquivo `src/services/api.js` e ajuste o IP:

```javascript
// Para dispositivo físico (use o IP da sua máquina)
const API_BASE_URL = 'http://192.168.1.100/Proj_Carrinho_Praia/src/Controllers/actions.php';

// Para emulador Android
const API_BASE_URL = 'http://10.0.2.2/Proj_Carrinho_Praia/src/Controllers/actions.php';

// Para iOS Simulator
const API_BASE_URL = 'http://localhost/Proj_Carrinho_Praia/src/Controllers/actions.php';
```

### 3. Teste a API

Antes de iniciar o app, teste se a API está acessível:

```bash
# Windows
TESTAR_API.bat

# Ou manualmente
curl http://SEU_IP/Proj_Carrinho_Praia/src/Controllers/actions.php
```

### 4. Inicie o projeto

```bash
npm start
```

### 5. Escaneie o QR code

Use o app **Expo Go** (Android/iOS) para escanear o QR code

## 📝 Estrutura do Projeto

```
CarrinhoPraiaMobile/
├── src/
│   ├── context/          # Context API (AuthContext)
│   ├── services/         # Serviços de API
│   └── screens/          # Telas do aplicativo
│       ├── LoginScreen.js
│       ├── DashboardScreen.js
│       ├── VendaRapidaScreen.js
│       ├── ProdutosScreen.js
│       ├── EstoqueScreen.js
│       ├── FiadoScreen.js
│       ├── RelatoriosScreen.js
│       └── PerfilScreen.js
├── App.js                # Componente principal
├── package.json
└── app.json
```

## 🔗 Integração com Backend

O app se conecta com a API PHP do projeto principal (`Proj_Carrinho_Praia`).

**Requisitos:**

1. ✅ O servidor PHP está rodando (WAMP/XAMPP)
2. ✅ O banco de dados `sistema_carrinho` está criado
3. ✅ O CORS está configurado no `actions.php` (já configurado)
4. ✅ O IP do servidor está correto no `api.js`

**Funcionalidades Integradas:**

- ✅ Autenticação (Login/Cadastro)
- ✅ Dashboard com métricas em tempo real
- ✅ Gestão de Produtos (CRUD completo)
- ✅ Controle de Estoque
- ✅ Venda Rápida com carrinho
- ✅ Sistema de Fiado/Caderneta
- ⚠️ Relatórios (em desenvolvimento)

**Login Demo:**
- Email: `demo@carrinho.com`
- Senha: `123456`

## 📱 Build para Produção

### Android
```bash
expo build:android
```

### iOS
```bash
expo build:ios
```

## 🎨 Design

- Cores principais: #0066cc (azul)
- Design moderno e responsivo
- Navegação por abas inferior
- Modais para ações rápidas

## 📄 Licença

Este projeto faz parte do sistema Carrinho de Praia.


