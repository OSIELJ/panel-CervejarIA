# 🚀 Guia Completo: Configurar Projeto no Firebase

Este guia vai te ajudar a configurar TUDO no Firebase do zero até funcionar!

---

## 📋 Índice

1. [Criar Projeto Firebase](#1-criar-projeto-firebase)
2. [Habilitar Authentication](#2-habilitar-authentication)
3. [Criar Firestore Database](#3-criar-firestore-database)
4. [Habilitar Storage](#4-habilitar-storage)
5. [Configurar Regras de Segurança](#5-configurar-regras-de-segurança)
6. [Obter Credenciais](#6-obter-credenciais)
7. [Configurar no Código](#7-configurar-no-código)
8. [Criar Dados Iniciais](#8-criar-dados-iniciais)
9. [Criar Usuário Admin](#9-criar-usuário-admin)
10. [Testar](#10-testar)

---

## 1️⃣ Criar Projeto Firebase

### Passo a passo:

1. **Acesse:** https://console.firebase.google.com/
2. **Clique em:** "Adicionar projeto" ou "Add project"
3. **Digite um nome:** Ex: `cervejar-ia` ou `craft-beer-club`
4. **Clique em:** "Continuar" ou "Continue"
5. **Google Analytics:** 
   - Você pode desativar (não é obrigatório)
   - Ou ativar se quiser (opcional)
6. **Clique em:** "Criar projeto" ou "Create project"
7. **Aguarde** alguns segundos até criar
8. **Clique em:** "Continuar" ou "Continue"

✅ **Projeto criado!**

---

## 2️⃣ Habilitar Authentication

### Passo a passo:

1. No menu lateral esquerdo, clique em **"Authentication"**
2. Clique em **"Começar"** ou **"Get started"**
3. Vá na aba **"Sign-in method"** (Métodos de login)
4. Clique em **"Email/Password"**
5. **Ative** a primeira opção (Email/Password)
6. **Deixe desativado** a opção "Email link (passwordless sign-in)" (não precisa)
7. Clique em **"Salvar"** ou **"Save"**

✅ **Authentication habilitado!**

---

## 3️⃣ Criar Firestore Database

### Passo a passo:

1. No menu lateral, clique em **"Firestore Database"**
2. Clique em **"Criar banco de dados"** ou **"Create database"**
3. Escolha **"Começar no modo de teste"** (Start in test mode)
   - ⚠️ **Importante:** Vamos configurar as regras depois
4. Selecione uma **localização:**
   - Para Brasil: `southamerica-east1` (São Paulo)
   - Ou escolha a mais próxima de você
5. Clique em **"Ativar"** ou **"Enable"**
6. **Aguarde** alguns minutos até criar o banco

✅ **Firestore criado!**

---

## 4️⃣ Habilitar Storage

### Passo a passo:

1. No menu lateral, clique em **"Storage"**
2. Clique em **"Começar"** ou **"Get started"**
3. Leia e aceite os termos
4. Escolha a **localização** (mesma do Firestore)
5. Clique em **"Concluído"** ou **"Done"**

✅ **Storage habilitado!**

---

## 5️⃣ Configurar Regras de Segurança

### 5.1 Regras do Firestore

1. Vá em **Firestore Database** > **"Regras"** (Rules)
2. **Substitua** todo o conteúdo por:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // QR Codes - apenas usuários autenticados
    match /qr_codes/{document=**} {
      allow read, write: if request.auth != null;
    }
    
    // Níveis de Fidelidade
    // Android pode ler, Web pode escrever
    match /levels/{levelId} {
      allow read: if true; // Qualquer um pode ler
      allow write: if request.auth != null; // Apenas autenticados
    }
    
    // Imagens do Carrossel
    // Android pode ler, Web pode escrever
    match /carouselImages/{imageId} {
      allow read: if true; // Qualquer um pode ler
      allow write: if request.auth != null; // Apenas autenticados
    }
    
    // Usuários - apenas o próprio usuário
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. Clique em **"Publicar"** ou **"Publish"**

✅ **Regras do Firestore configuradas!**

### 5.2 Regras do Storage

1. Vá em **Storage** > **"Regras"** (Rules)
2. **Substitua** todo o conteúdo por:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Carrossel - Android pode ler, Web pode escrever
    match /carousel/{allPaths=**} {
      allow read: if true; // Qualquer um pode ler
      allow write: if request.auth != null; // Apenas autenticados
    }
    
    // Outros arquivos
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Clique em **"Publicar"** ou **"Publish"**

✅ **Regras do Storage configuradas!**

---

## 6️⃣ Obter Credenciais

### Passo a passo:

1. Clique no **ícone de engrenagem** ⚙️ (canto superior esquerdo)
2. Clique em **"Configurações do projeto"** ou **"Project settings"**
3. Role até a seção **"Seus aplicativos"** ou **"Your apps"**
4. Se **NÃO** tiver um app Web:
   - Clique no ícone **`</>`** (Web)
   - Nome do app: **"Admin Panel"** ou **"Painel Web"**
   - Clique em **"Registrar app"** ou **"Register app"**
5. **Copie** o objeto `firebaseConfig` que aparece

Você verá algo assim:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC1234567890abcdefghijklmnop",
  authDomain: "seu-projeto.firebaseapp.com",
  projectId: "seu-projeto-12345",
  storageBucket: "seu-projeto.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abc123def456ghi789"
};
```

📋 **ANOTE ESSES VALORES!** Você vai precisar deles no próximo passo.

✅ **Credenciais obtidas!**

---

## 7️⃣ Configurar no Código

### Passo a passo:

1. Abra o arquivo: `src/services/firebase.js`
2. **Substitua** as linhas 8-15 com os valores que você copiou:

**ANTES:**
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

**DEPOIS (com seus valores reais):**
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC1234567890abcdefghijklmnop",  // ← Cole aqui
  authDomain: "seu-projeto.firebaseapp.com",    // ← Cole aqui
  projectId: "seu-projeto-12345",                // ← Cole aqui
  storageBucket: "seu-projeto.appspot.com",     // ← Cole aqui
  messagingSenderId: "123456789012",             // ← Cole aqui
  appId: "1:123456789012:web:abc123def456ghi789" // ← Cole aqui
};
```

3. **Salve** o arquivo (Ctrl+S)

✅ **Código configurado!**

---

## 8️⃣ Criar Dados Iniciais (Opcional mas Recomendado)

Vamos criar os níveis de fidelidade iniciais no Firestore:

### Passo a passo:

1. No Firebase Console, vá em **Firestore Database** > **"Dados"** (Data)
2. Clique em **"Iniciar coleção"** ou **"Start collection"**
3. **Nome da coleção:** `levels`
4. Clique em **"Próximo"** ou **"Next"**

### Criar documento "bronze":

1. **ID do documento:** Digite `bronze` (exatamente assim, minúsculo)
2. Clique em **"Adicionar campo"** ou **"Add field"**:

   **Campo 1:**
   - Nome: `title`
   - Tipo: `string`
   - Valor: `Bronze`
   
   **Campo 2:**
   - Nome: `range`
   - Tipo: `string`
   - Valor: `0 - 100 pontos`
   
   **Campo 3:**
   - Nome: `perks`
   - Tipo: `array`
   - Valor: Clique em "Adicionar item" e adicione:
     - `10% de desconto em produtos`
     - `Acesso antecipado a eventos`

3. Clique em **"Salvar"** ou **"Save"**

### Criar documento "silver":

1. Clique em **"Adicionar documento"** ou **"Add document"**
2. **ID do documento:** Digite `silver`
3. Adicione os campos:

   - `title` (string): `Prata`
   - `range` (string): `101 - 500 pontos`
   - `perks` (array): 
     - `15% de desconto`
     - `Brinde mensal`

4. Clique em **"Salvar"**

### Criar documento "gold":

1. Clique em **"Adicionar documento"**
2. **ID do documento:** Digite `gold`
3. Adicione os campos:

   - `title` (string): `Ouro`
   - `range` (string): `501+ pontos`
   - `perks` (array):
     - `20% de desconto`
     - `Brinde exclusivo`
     - `Acesso VIP`

4. Clique em **"Salvar"**

✅ **Dados iniciais criados!**

---

## 9️⃣ Criar Usuário Admin

### Passo a passo:

1. No Firebase Console, vá em **Authentication** > **"Users"**
2. Clique em **"Adicionar usuário"** ou **"Add user"**
3. Preencha:
   - **Email:** Ex: `admin@cervejar.com` (use um email real)
   - **Senha:** Crie uma senha forte (mínimo 6 caracteres)
4. Clique em **"Adicionar usuário"** ou **"Add user"**

📝 **ANOTE ESSAS CREDENCIAIS!** Você vai usar para fazer login no painel.

✅ **Usuário admin criado!**

---

## 🔟 Testar

### Passo a passo:

1. **Inicie o projeto:**
   ```bash
   npm start
   ```

2. **Aguarde** o navegador abrir (pode levar alguns segundos)

3. **Faça login:**
   - Use o email e senha que você criou no passo 9
   - Clique em "Entrar" ou "Sign in"

4. **Teste as funcionalidades:**
   - ✅ Dashboard deve carregar
   - ✅ "Gerenciar Níveis" deve mostrar Bronze, Prata, Ouro
   - ✅ "Gerenciar Carrossel" deve permitir fazer upload
   - ✅ "Gerar QR Code" deve funcionar
   - ✅ "Lista de QR Codes" deve mostrar os QR codes gerados

5. **Verifique no Firebase Console:**
   - Firestore > Dados: Deve ver `qr_codes quando gerar QR codes
   - Storage: Deve ver imagens quando fizer upload no carrossel

✅ **Tudo funcionando!**

---

## 🎉 Pronto!

Seu projeto está configurado e funcionando no Firebase!

### O que você tem agora:

✅ Projeto Firebase criado  
✅ Authentication habilitado  
✅ Firestore Database criado  
✅ Storage habilitado  
✅ Regras de segurança configuradas  
✅ Credenciais configuradas no código  
✅ Dados iniciais criados  
✅ Usuário admin criado  
✅ Tudo testado e funcionando  

---

## 🐛 Problemas Comuns

### Erro: "Firebase: Error (auth/invalid-api-key)"
- **Solução:** Verifique se copiou todos os valores corretamente
- Não deixe espaços extras ou aspas erradas

### Erro: "Permission denied"
- **Solução:** Verifique se as regras do Firestore/Storage foram publicadas
- Verifique se você está autenticado (fez login)

### Níveis não aparecem
- **Solução:** Verifique se criou os documentos `bronze`, `silver`, `gold` na coleção `levels`
- Verifique se os nomes dos campos estão corretos (`title`, `range`, `perks`)

### Upload de imagens não funciona
- **Solução:** Verifique se o Storage está habilitado
- Verifique as regras do Storage
- Verifique se está autenticado

### Não consigo fazer login
- **Solução:** Verifique se o Authentication está habilitado
- Verifique se criou o usuário em Authentication > Users
- Verifique se o email/senha estão corretos

---

## 📞 Precisa de Ajuda?

Se algo não funcionar:
1. Verifique o console do navegador (F12) para ver erros
2. Verifique o Firebase Console para ver se os dados estão sendo salvos
3. Verifique se todas as etapas foram concluídas

---

**Boa sorte! 🚀**

