# 🔧 Solução para Erro no Expo Go

## ❌ Problema: Expo Go não abre / QR Code não funciona

### ✅ Solução 1: Usar Tunnel (RECOMENDADO)

O tunnel funciona mesmo em redes diferentes:

```bash
cd C:\wamp64\www\CarrinhoPraiaMobile
npx expo start --tunnel
```

**OU use o arquivo:** `INICIAR_EXPO.bat` (duplo clique)

### ✅ Solução 2: Verificar se está na mesma rede

1. **Celular e notebook devem estar na MESMA rede Wi-Fi**
2. Não use dados móveis no celular
3. Desative VPN se estiver usando

### ✅ Solução 3: Usar IP direto

1. Quando o Expo iniciar, ele mostrará algo como:
   ```
   Metro waiting on exp://192.168.1.100:8081
   ```

2. **Anote o IP** (ex: 192.168.1.100)

3. No Expo Go, toque em **"Enter URL manually"**

4. Digite:
   ```
   exp://192.168.1.100:8081
   ```

### ✅ Solução 4: Limpar Cache

```bash
cd C:\wamp64\www\CarrinhoPraiaMobile
npx expo start --clear
```

### ✅ Solução 5: Verificar Firewall

O Windows pode estar bloqueando a porta 8081:

1. **Painel de Controle** → **Firewall**
2. **Configurações Avançadas**
3. **Regras de Entrada** → **Nova Regra**
4. Tipo: **Porta**
5. Protocolo: **TCP**
6. Porta: **8081**
7. Ação: **Permitir**
8. Nome: **Expo Metro**

### ✅ Solução 6: Reinstalar Expo Go

1. Desinstale o Expo Go
2. Reinstale da Play Store/App Store
3. Tente novamente

---

## 🔍 Verificar se Expo está funcionando

### No Terminal, você deve ver:
```
Metro waiting on exp://...
```

### Se aparecer erro de porta:
```bash
# Matar processo na porta 8081
npx kill-port 8081

# Tentar novamente
npx expo start --tunnel
```

---

## 📱 Teste Alternativo: Usar Expo Web

Se o mobile não funcionar, teste no navegador:

```bash
npx expo start --web
```

Isso abrirá no navegador (funcionalidade limitada, mas útil para testar).

---

## 🚀 Comando Completo Recomendado

```bash
cd C:\wamp64\www\CarrinhoPraiaMobile
npx expo start --tunnel --clear
```

Isso:
- ✅ Usa tunnel (funciona em qualquer rede)
- ✅ Limpa cache (resolve problemas antigos)
- ✅ Mostra QR code atualizado


