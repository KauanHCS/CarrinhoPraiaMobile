# 🔧 Como Corrigir Erros do QR Code e API

## ❌ Problema 1: Erro ao Escanear QR Code

### Soluções:

#### 1. Usar Tunnel do Expo (Recomendado)
```bash
cd C:\wamp64\www\CarrinhoPraiaMobile
npx expo start --tunnel
```

Isso cria um túnel que funciona mesmo em redes diferentes.

#### 2. Usar LAN (mesma rede)
```bash
npx expo start --lan
```

#### 3. Verificar se está na mesma rede Wi-Fi
- Celular e computador devem estar na **mesma rede Wi-Fi**
- Não use dados móveis no celular

#### 4. Limpar cache do Expo
```bash
npx expo start --clear
```

#### 5. Verificar se o Expo Go está atualizado
- Atualize o app **Expo Go** na Play Store/App Store

---

## ❌ Problema 2: API não tem permissão (403/404)

### Passo a Passo para Corrigir:

### 1. Verificar Apache do WAMP

1. **Clique no ícone WAMP** (bandeira verde)
2. Vá em **Apache** → **httpd.conf**
3. Procure (Ctrl+F) por: `Require all denied`
4. **Comente** essa linha adicionando `#` no início:
   ```apache
   # Require all denied
   ```
5. **Adicione** logo abaixo:
   ```apache
   Require all granted
   ```
6. **Salve** (Ctrl+S)
7. **Reinicie Apache**: WAMP → Apache → Service → Restart Service

### 2. Habilitar mod_headers

1. **WAMP** → **Apache** → **Apache modules**
2. Procure por **headers_module**
3. **Marque a caixa** ✓
4. **Reinicie Apache**

### 3. Testar API

**No navegador do celular** (mesma rede Wi-Fi):
```
http://10.148.252.23/Proj_Carrinho_Praia/public/test-api.php
```

**Deve retornar:**
```json
{
  "success": true,
  "message": "API está acessível!",
  ...
}
```

### 4. Se ainda não funcionar - Verificar Firewall

1. **Painel de Controle** → **Firewall do Windows**
2. **Configurações Avançadas**
3. **Regras de Entrada** → **Nova Regra**
4. Tipo: **Porta**
5. Protocolo: **TCP**
6. Porta: **80**
7. Ação: **Permitir conexão**
8. Aplicar a: **Todas as conexões**
9. Nome: **Apache HTTP**

### 5. Verificar IP

O IP pode mudar! Para descobrir:

```cmd
ipconfig
```

Procure por **IPv4 Address** e atualize no arquivo:
- `CarrinhoPraiaMobile/src/services/api.js` (linha 6)

---

## ✅ Teste Completo

### 1. Teste no Computador:
```
http://localhost/Proj_Carrinho_Praia/public/test-api.php
```
✅ Deve funcionar

### 2. Teste no Celular (mesma rede):
```
http://10.148.252.23/Proj_Carrinho_Praia/public/test-api.php
```
✅ Deve funcionar

### 3. Teste no App:
- Abra o Expo Go
- Escaneie o QR code
- Tente fazer login

---

## 🚀 Comandos Úteis

```bash
# Iniciar com tunnel (funciona em qualquer rede)
npx expo start --tunnel

# Iniciar com LAN (mesma rede Wi-Fi)
npx expo start --lan

# Limpar cache
npx expo start --clear

# Ver logs detalhados
npx expo start --verbose
```

---

## 📞 Se ainda não funcionar:

1. Verifique os **logs do Apache**: WAMP → Apache → Logs → error.log
2. Verifique se o **WAMP está verde** (todos os serviços rodando)
3. Tente **reiniciar o WAMP** completamente
4. Verifique se o **IP não mudou** (ipconfig)


