# 🚀 INÍCIO RÁPIDO - COMO TESTAR O APP

## 📋 Pré-requisitos

1. **Criar projeto no Firebase:**

   - Acesse: https://console.firebase.google.com
   - Clique "Criar projeto"
   - Digite um nome (ex: "MovieRandom")
   - Finalize a criação

2. **Ativar métodos de autenticação:**

   - No Firebase Console → Autenticação → Métodos de Login
   - Ative:
     - ✅ Email/Senha
     - ✅ Google
     - ✅ Telefone (opcional)

3. **Copiar credenciais:**
   - No Firebase Console → Configurações do Projeto
   - Copie o objeto "firebaseConfig"

---

## 🔧 PASSO 1: Configurar Firebase

1. Abra: `www/js/firebase-config.js`

2. Substitua `YOUR_CONFIG` pela sua config do Firebase:

```javascript
const firebaseConfig = {
  apiKey: "sua_api_key_aqui",
  authDomain: "seu_projeto.firebaseapp.com",
  projectId: "seu_project_id",
  storageBucket: "seu_projeto.appspot.com",
  messagingSenderId: "seu_messaging_sender_id",
  appId: "seu_app_id",
};
```

3. Salve o arquivo

---

## 🌐 PASSO 2: Iniciar Servidor Local

Abra o **PowerShell** e execute:

```powershell
# Navegar para a pasta www
cd "c:\Users\user\Desktop\ESDRAS\app\MovieRandom\www"

# Iniciar servidor Python
python -m http.server 8000
```

Você deve ver:

```
Serving HTTP on 0.0.0.0 port 8000 (http://0.0.0.0:8000/) ...
```

---

## 🌍 PASSO 3: Abrir no Navegador

1. Abra seu navegador (Chrome, Firefox, etc)
2. Digite: `http://localhost:8000`
3. Você deve ver a página de **LOGIN**

---

## ✅ TESTES RÁPIDOS

### ✔️ Teste 1: Criar Conta com Email

1. Clique na aba **"Cadastro"**
2. Preencha:
   - Nome: "João Silva"
   - Email: "joao@example.com"
   - Senha: "Senha123"
   - Confirmar: "Senha123"
3. Clique **"Criar Conta"**
4. ✅ Deve aparecer "Conta criada com sucesso!"
5. ✅ Deve ir para a página **HOME**

---

### ✔️ Teste 2: Acessar Perfil

1. Clique no botão **"Perfil"** no header
2. Você deve ver:
   - ✅ Nome do usuário
   - ✅ Email cadastrado
   - ✅ Foto padrão
   - ✅ Botões "Editar", "Sair"

---

### ✔️ Teste 3: Editar Perfil

1. Na página de Perfil, clique **"Editar"**
2. Mude:
   - Nome para "João Silva Jr"
   - Idade para "25"
3. Clique **"Salvar"**
4. ✅ Dados devem ser atualizados no Firebase

---

### ✔️ Teste 4: Upload de Foto

1. Na página de Perfil, clique o ícone 📷
2. Selecione uma imagem do seu computador
3. ✅ A foto deve aparecer no perfil

---

### ✔️ Teste 5: Adicionar Filme à Lista

1. Volte para HOME clicando "Filmes"
2. Veja um filme
3. Clique em um dos botões:
   - ❤️ Gostei
   - 👎 Não Gostei
   - ✓ Assistido
   - ⏱️ Ver Depois
4. Vá para Perfil → aba correspondente
5. ✅ O filme deve aparecer lá

---

### ✔️ Teste 6: Logout

1. Na página de Perfil, clique **"Sair"**
2. ✅ Deve voltar para LOGIN
3. ✅ Seus dados devem estar salvos no Firebase

---

### ✔️ Teste 7: Fazer Login de Novo

1. Clique em **"Login"**
2. Digite seu email e senha
3. Clique **"Entrar"**
4. ✅ Deve ir para HOME
5. ✅ Dados devem estar atualizados

---

## 🐛 POSSÍVEIS ERROS

### ❌ "Firebase não inicializado"

- Verifique se preencheu a `firebaseConfig` em `firebase-config.js`
- Reinicie o servidor (Ctrl+C e execute novamente)

### ❌ "CORS Error"

- Use `python -m http.server` (não abra arquivo local)
- Não use `file://` (use `http://localhost:8000`)

### ❌ "Email já cadastrado"

- Este email já foi usado
- Crie uma conta com outro email

### ❌ "Senha fraca"

- Use uma senha com pelo menos 6 caracteres

---

## 📊 Acompanhar no Firebase

Enquanto testa, abra o Firebase Console para ver:

1. **Autenticação:**

   - Firebase Console → Autenticação → Usuários
   - Veja usuários cadastrados

2. **Banco de Dados:**

   - Firebase Console → Realtime Database
   - Veja estrutura:
     ```
     users/
       └── uid_do_usuario/
           ├── nome
           ├── email
           ├── foto
           ├── idade
           ├── liked: [...]
           ├── disliked: [...]
           ├── watched: [...]
           └── watchLater: [...]
     ```

3. **Storage (Fotos):**
   - Firebase Console → Storage
   - Veja fotos em: `perfis/uid_do_usuario/photo`

---

## 🎯 Fluxo Completo (10 minutos)

1. ✅ Parar em `firebase-config.js`
2. ✅ Iniciar servidor
3. ✅ Criar conta
4. ✅ Editar perfil + adicionar foto
5. ✅ Adicionar filmes às listas
6. ✅ Verificar no Firebase Console
7. ✅ Fazer logout
8. ✅ Fazer login de novo

---

## 💡 Dicas

- Use `F12` para abrir Developer Tools e ver erros
- Console mostra mensagens ✅/❌ de cada ação
- Local Storage guarda dados offline
- Firebase sincroniza quando volta online

---

**Dúvidas?** Verifique `FIREBASE_SETUP.md` para detalhes completos!
