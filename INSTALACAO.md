# 📱 Guia de Instalação - Carrinho de Praia Mobile

## Pré-requisitos

1. **Node.js** (versão 14 ou superior)
   - Download: https://nodejs.org/

2. **Expo CLI** (instalado globalmente)
   ```bash
   npm install -g expo-cli
   ```

3. **Expo Go** (app no celular)
   - Android: Google Play Store
   - iOS: App Store

## 🚀 Instalação

### 1. Instalar Dependências

```bash
cd CarrinhoPraiaMobile
npm install
```

### 2. Configurar URL da API

Edite o arquivo `src/services/api.js` e altere a URL:

```javascript
// Para emulador Android
const API_BASE_URL = 'http://10.0.2.2/Proj_Carrinho_Praia/src/Controllers/actions.php';

// Para dispositivo físico (substitua pelo IP da sua máquina)
const API_BASE_URL = 'http://192.168.1.100/Proj_Carrinho_Praia/src/Controllers/actions.php';

// Para iOS Simulator
const API_BASE_URL = 'http://localhost/Proj_Carrinho_Praia/src/Controllers/actions.php';
```

**Como descobrir seu IP:**
- Windows: `ipconfig` no CMD
- Mac/Linux: `ifconfig` no Terminal
- Procure por "IPv4 Address" ou "inet"

### 3. Configurar CORS no Backend

Adicione no início do arquivo `Proj_Carrinho_Praia/src/Controllers/actions.php`:

```php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
```

### 4. Iniciar o Projeto

```bash
npm start
```

Isso abrirá o Expo Dev Tools no navegador.

### 5. Executar no Dispositivo

**Opção 1: QR Code**
- Abra o app Expo Go no celular
- Escaneie o QR code exibido no terminal/navegador

**Opção 2: Emulador**
- Android: Pressione `a` no terminal
- iOS: Pressione `i` no terminal (apenas no Mac)

## 🔧 Solução de Problemas

### Erro de Conexão com API

1. Verifique se o WAMP/XAMPP está rodando
2. Verifique se o IP está correto
3. Certifique-se de que o celular e computador estão na mesma rede Wi-Fi
4. Desative o firewall temporariamente para testar

### Erro ao Instalar Dependências

```bash
# Limpar cache do npm
npm cache clean --force

# Deletar node_modules e reinstalar
rm -rf node_modules
npm install
```

### App não Conecta com Backend

1. Verifique a URL no arquivo `api.js`
2. Teste a URL no navegador do celular
3. Verifique se o CORS está configurado
4. Verifique os logs do Expo: `expo start --clear`

## 📱 Build para Produção

### Criar Build Android

```bash
expo build:android
```

### Criar Build iOS

```bash
expo build:ios
```

## 🎯 Próximos Passos

1. Testar todas as funcionalidades
2. Adicionar tratamento de erros mais robusto
3. Implementar notificações push
4. Adicionar gráficos nos relatórios
5. Melhorar UI/UX

## 📞 Suporte

Em caso de problemas, verifique:
- Logs do Expo no terminal
- Console do navegador (F12)
- Logs do backend PHP


