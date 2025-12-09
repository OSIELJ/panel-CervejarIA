# 🔥 Regras do Firestore para Imagens

## Regras Necessárias

Adicione estas regras no Firebase Console > Firestore Database > Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // QR Codes - apenas usuários autenticados
    match /qr_codes/{document=**} {
      allow read, write: if request.auth != null;
    }
    
    // Níveis de Fidelidade
    match /levels/{levelId} {
      allow read: if true; // Android pode ler
      allow write: if request.auth != null; // Apenas autenticados podem escrever
    }
    
    // Imagens do Carrossel
    match /carouselImages/{imageId} {
      allow read: if true; // Android pode ler
      allow write: if request.auth != null; // Apenas autenticados podem escrever
    }
    
    // Imagens do Clube
    match /clubImages/{imageId} {
      allow read: if true; // Android pode ler
      allow write: if request.auth != null; // Apenas autenticados podem escrever
    }
    
    // Imagens do Cardápio
    match /menuImages/{imageId} {
      allow read: if true; // Android pode ler
      allow write: if request.auth != null; // Apenas autenticados podem escrever
    }
    
    // Configurações (Imagem do Cartão da Home)
    match /config/{configId} {
      allow read: if true; // Android pode ler
      allow write: if request.auth != null; // Apenas autenticados podem escrever
    }
    
    // Produtos (Cervejas)
    match /beers/{beerId} {
      allow read: if true; // Android pode ler
      allow write: if request.auth != null; // Apenas autenticados podem escrever
    }
    
    // Usuários
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Regras do Storage

Adicione estas regras no Firebase Console > Storage > Rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Carrossel - Android pode ler, Web pode escrever
    match /carousel/{allPaths=**} {
      allow read: if true; // Qualquer um pode ler
      allow write: if request.auth != null; // Apenas autenticados
    }
    
    // Imagem da Home - Android pode ler, Web pode escrever
    match /home/{allPaths=**} {
      allow read: if true; // Qualquer um pode ler
      allow write: if request.auth != null; // Apenas autenticados
    }
    
    // Imagens do Clube - Android pode ler, Web pode escrever
    match /club/{allPaths=**} {
      allow read: if true; // Qualquer um pode ler
      allow write: if request.auth != null; // Apenas autenticados
    }
    
    // Imagens do Cardápio - Android pode ler, Web pode escrever
    match /menu/{allPaths=**} {
      allow read: if true; // Qualquer um pode ler
      allow write: if request.auth != null; // Apenas autenticados
    }
    
    // Produtos - Android pode ler, Web pode escrever
    match /products/{allPaths=**} {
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

## Estrutura de Dados

### Firestore Collections:

1. **config/homeCard** - Documento único com:
   ```json
   {
     "imageUrl": "https://...",
     "updatedAt": 1234567890
   }
   ```

2. **clubImages** - Coleção com documentos:
   ```json
   {
     "imageUrl": "https://...",
     "order": 0
   }
   ```

3. **menuImages** - Coleção com documentos:
   ```json
   {
     "imageUrl": "https://...",
     "order": 0
   }
   ```

### Storage Paths:

- `home/card-image_*` - Imagem do cartão da home
- `club/*` - Imagens do clube
- `menu/*` - Imagens do cardápio

---

**Importante:** Publique as regras após configurá-las!

