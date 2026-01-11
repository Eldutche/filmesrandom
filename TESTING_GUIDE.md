# 🧪 GUIA DE TESTE - AUTENTICAÇÃO FIREBASE

## ⚡ Teste Rápido (5 minutos)

### 1. Preparar Firebase Config

```javascript
// Abra: www/js/firebase-config.js
// Cole sua config do Firebase Console

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-app.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef",
};
```

### 2. Iniciar Servidor

```bash
# Terminal na pasta www/
python -m http.server 8000
# Ou: python3 -m http.server 8000
```

### 3. Abrir no Navegador

```
http://localhost:8000
```

---

## ✅ CHECKLIST DE TESTE

### 🔐 Login

- [ ] **Email/Senha - Signup**

  1. Clique em "Cadastro"
  2. Preencha: Nome, Email, Senha, Confirmar Senha
  3. Clique "Criar Conta"
  4. Deve redirecionar para Home
  5. Clique em "Perfil" para ver dados salvos

- [ ] **Email/Senha - Login**

  1. Logout (clique "Sair")
  2. Volte para login (URL muda para #login)
  3. Clique em "Login"
  4. Preencha email e senha
  5. Clique "Entrar"
  6. Deve carregar Home e perfil

- [ ] **Google OAuth**

  1. Clique "Entrar com Google"
  2. Popup de Google deve abrir
  3. Faça login com sua conta Google
  4. Deve fechar popup e ir para Home
  5. Perfil deve ter nome e foto do Google

- [ ] **Telefone (se habilitado)**
  1. Clique "Entrar com Telefone"
  2. Insira: +55 11 999999999 (seu real)
  3. Clique "Enviar SMS"
  4. Receba SMS com código (6 dígitos)
  5. Cole código e clique "Verificar"
  6. Deve autenticar

### 👤 Perfil

- [ ] **Carregar dados**

  1. Faça login
  2. Clique "Perfil" no header
  3. Deve mostrar:
     - Foto (ou default)
     - Nome que cadastrou
     - Email
     - Data de criação
     - 4 abas de listas (vazias inicialmente)

- [ ] **Editar dados**

  1. Na página perfil, clique "✏️ Editar"
  2. Campos devem ficar edináveis
  3. Mude Nome e/ou Idade
  4. Clique "💾 Salvar"
  5. Deve salvar no Firebase
  6. Campos voltam desabilitados

- [ ] **Upload de foto**
  1. Na página perfil, clique no ícone 📷
  2. Selecione uma imagem do computador
  3. Deve mostrar preview
  4. Salvar automaticamente no Firebase Storage
  5. Foto deve aparecer após reload

### 📚 Listas

- [ ] **Adicionar item**

  1. Na Home, clique em um filme/série
  2. Abra a pop-up
  3. Clique "❤️ Gostei" (ou outro botão)
  4. Deve salvar no Firebase
  5. Vá para Perfil > "Gostei"
  6. Item deve aparecer na lista

- [ ] **Ver listas**

  1. Na página Perfil, clique nas abas:
     - ❤️ Gostei
     - 👎 Não Gostei
     - ✓ Assistido
     - ⏱️ Ver Depois
  2. Deve mostrar itens salvos
  3. Cards devem exibir poster e título

- [ ] **Remover item**
  1. Na aba de lista, clique "Remover" em um item
  2. Deve desaparecer da lista
  3. Confirmar no Firebase Console

### 🔄 Sincronização

- [ ] **Real-time sync**

  1. Abra app em 2 abas do navegador
  2. Faça login na aba 1
  3. Na aba 2, faça login também
  4. Adicione item na aba 1
  5. Na aba 2, atualize o perfil
  6. Item deve aparecer

- [ ] **Offline mode**
  1. Com DevTools aberto (F12)
  2. Abra Network
  3. Marque "Offline"
  4. Tente adicionar item à lista
  5. Deve salvar em localStorage
  6. Desmarque "Offline"
  7. Dados devem sincronizar com Firebase

### 🚪 Logout

- [ ] **Sair**
  1. Clique "Sair" na página perfil
  2. Confirme a ação
  3. Deve redirecionar para login
  4. Tente ir para #home
  5. Deve redirecionar de volta para login

---

## 🐛 DEBUG

### Console Logs

Abra DevTools (F12) > Console para ver logs:

```
✅ Usuário autenticado: user@email.com
✅ Perfil carregado
✅ Item adicionado a liked
❌ Erro ao atualizar perfil: ...
```

### Erros Comuns

**❌ "Firebase is not defined"**

- Verificar se scripts Firebase estão carregados
- Ordem: `firebase-app.js` → `firebase-auth.js` etc.

**❌ "auth is undefined"**

- Verificar se `firebase-config.js` tem config válida
- Console.log(window.auth) deve exibir objeto

**❌ "Cannot read property 'ref' of undefined"**

- Database não inicializado
- Verificar `window.database` em firebase-config.js

**❌ SMS não chega**

- Verificar plano Firebase (Blaze needed)
- Telefone deve estar no formato internacional: +55 11 999999999

**❌ Foto não carrega**

- Verificar Cloud Storage ativado
- Checar permissões no Firebase Console

---

## 📊 VERIFICAÇÕES FIREBASE

### Authentication

- Vá para **Authentication > Users**
- Deve aparecer contas criadas
- Mostrar: email, data criação, último acesso

### Realtime Database

- Vá para **Realtime Database**
- Estrutura esperada:
  ```
  users/
  ├── {uid1}/
  │   ├── nome: "João"
  │   ├── email: "joao@email.com"
  │   ├── foto: "https://..."
  │   ├── idade: 25
  │   ├── liked/
  │   │   └── {itemId}: {...}
  │   ├── disliked/
  │   ├── watched/
  │   └── watchLater/
  └── {uid2}/
  ```

### Storage

- Vá para **Storage > Files**
- Estrutura:
  ```
  perfis/
  └── {uid}/
      └── photo
  ```

---

## 🎯 CENÁRIOS AVANÇADOS

### Teste 1: Múltiplos Usuários

1. Abra 2 abas incógnito
2. Cadastre usuário A
3. Cadastre usuário B
4. Cada um adiciona itens
5. Dados devem estar isolados

### Teste 2: Sincronização em Tempo Real

1. Abra 2 abas com mesmo usuário
2. Na aba 1, adicione item
3. Na aba 2, liste deve atualizar automaticamente

### Teste 3: Offline + Online

1. Modo offline
2. Adicione 3 itens
3. Volte online
4. Itens devem sincronizar para Firebase

### Teste 4: Troca de Dispositivo

1. Faça login no celular (ou emulador)
2. Adicione item
3. Abra no navegador
4. Dados devem ser os mesmos

---

## 📝 REPORT DE TESTE

Ao completar os testes, documente:

```
DATA: [DD/MM/YYYY]
NAVEGADOR: [Chrome/Firefox/Safari]
VERSÃO APP: 1.0.0

TESTES PASSADOS:
✅ Login Email/Senha
✅ Google OAuth
❌ SMS Telefone (Não testado - sem plano Blaze)

BUGS ENCONTRADOS:
- Foto leva 3s para aparecer
- Notificação desaparece rápido

RECOMENDAÇÕES:
- Adicionar loading spinner
- Melhorar mensagens de erro
```

---

## 📞 CONTATO & SUPORTE

Se encontrar problemas:

1. **Console do Firebase**

   - Authentication > Usuários
   - Realtime Database > Dados
   - Storage > Arquivos
   - Logs > Functions (se usar)

2. **DevTools do Navegador**

   - F12 > Console > Procure por erros
   - F12 > Network > Verifique requisições

3. **Documentação**
   - [Firebase Auth](https://firebase.google.com/docs/auth)
   - [Realtime Database](https://firebase.google.com/docs/database)
   - [Cloud Storage](https://firebase.google.com/docs/storage)

---

**Bom teste! 🎉**
