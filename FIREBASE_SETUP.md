# MovieRandom - Sistema de Autenticação Firebase

## 🚀 Configuração do Firebase

Este app agora inclui autenticação completa com Firebase. Siga os passos abaixo para configurar:

### 1. Criar Projeto Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com)
2. Clique em "Criar projeto"
3. Nomeie o projeto "MovieRandom" (ou outro nome)
4. Conclua a criação

### 2. Adicionar App Web

1. No Dashboard, clique em "Adicionar app"
2. Selecione "</>" (Web)
3. Nomeie como "MovieRandom Web"
4. Copie a configuração fornecida

### 3. Atualizar firebase-config.js

Abra `www/js/firebase-config.js` e substitua a configuração:

```javascript
const firebaseConfig = {
  apiKey: "SEU_API_KEY",
  authDomain: "seu-projeto.firebaseapp.com",
  projectId: "seu-projeto-id",
  storageBucket: "seu-projeto.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456",
};
```

### 4. Habilitar Métodos de Autenticação

No Firebase Console, vá para **Build > Authentication > Sign-in method** e ative:

- ✅ Email/Password
- ✅ Google (configurar credenciais OAuth)
- ✅ Phone Number (requer plano Blaze)

### 5. Configurar Google OAuth (Opcional)

Se usar login com Google:

1. Vá para **APIs & Services > Credentials**
2. Crie uma **Web Application** OAuth 2.0 ID
3. Adicione `http://localhost` e `file://` como origens

### 6. Ativar Realtime Database

1. Vá para **Build > Realtime Database**
2. Clique em "Criar banco de dados"
3. Escolha modo `Test mode` (para desenvolvimento)
4. Selecione região: `us-central1` (padrão)

**Regras de Segurança (Test Mode):**

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

**Regras Recomendadas (Produção):**

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    }
  }
}
```

### 7. Ativar Cloud Storage

1. Vá para **Build > Storage**
2. Clique em "Começar"
3. Escolha modo `Test mode` para desenvolvimento

**Regras de Segurança (Test Mode):**

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

### 8. Teste Local

```bash
# Terminal
cd www
# Ou use um servidor local simples
python -m http.server 8000
```

Acesse `http://localhost:8000` no navegador

## 📱 Funcionalidades Implementadas

### Autenticação

- ✅ Login com Email/Senha
- ✅ Cadastro com Email/Senha
- ✅ Login com Google
- ✅ Login com Telefone (SMS)
- ✅ Logout com confirmação

### Perfil de Usuário

- ✅ Nome, idade, email
- ✅ Upload de foto de perfil
- ✅ Edição de dados pessoais
- ✅ Data de criação da conta

### Biblioteca de Filmes

- ✅ Lista "Gostei" ❤️
- ✅ Lista "Não Gostei" 👎
- ✅ Lista "Assistido" ✓
- ✅ Lista "Ver Depois" ⏱️
- ✅ Sincronização em tempo real
- ✅ Suporte offline (localStorage)

## 🔄 Fluxo de Login

1. **App Inicia** → Verifica se usuário está autenticado
2. **Sim** → Mostra Home (filmes/séries)
3. **Não** → Mostra página de Login
4. **Login/Cadastro** → Redireciona para Home se bem-sucedido
5. **Clica em Perfil** → Mostra dados do usuário + suas listas

## 📁 Arquivos Criados/Atualizados

```
www/
├── js/
│   ├── firebase-config.js       # ✅ Nova - Configuração Firebase
│   ├── firebase-auth.js         # ✅ Atualizado - Manager de auth
│   ├── firebase-init.js         # ✅ Nova - Inicialização
│   ├── login-ui.js              # ✅ Nova - Handlers de login
│   ├── profile.js               # ✅ Nova - Lógica de perfil
│   └── ...outros arquivos
├── css/
│   ├── login-styles.css         # ✅ Nova - Estilos de login
│   ├── profile-styles.css       # ✅ Nova - Estilos de perfil
│   └── ...outros CSS
├── index.html                    # ✅ Atualizado - Inclui novas páginas
└── perfil.html                   # ✅ Nova - Página de perfil
```

## 🐛 Troubleshooting

### Erro: "Firebase is not defined"

- Verifique se os scripts Firebase SDK estão carregados
- Ordem correta: `firebase-config.js` → `firebase-auth.js` → outros

### Erro: "auth is undefined"

- Verifique `firebase-config.js` tem configuração válida
- Certifique-se de que `window.auth` está definido

### Login não funciona

- Verifique se autenticação está habilitada no Firebase Console
- Teste no modo `Test mode` primeiro

### Fotos não salvam

- Ative Cloud Storage no Firebase
- Verifique permissões de escrita

### Dados não sincronizam

- Verifique Realtime Database está ativado
- Confirme URL do banco de dados em `firebase-config.js`

## 📞 Suporte

Para problemas com Firebase:

- [Documentação Firebase](https://firebase.google.com/docs)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/firebase)

---

**Versão:** 1.0.0  
**Data:** 2024  
**Status:** ✅ Funcional
