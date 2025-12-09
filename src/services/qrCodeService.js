import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc,
  doc, 
  query, 
  orderBy,
  where 
} from 'firebase/firestore';
import { db } from './firebase';

const QR_CODES_COLLECTION = 'qr_codes';
const LOCAL_STORAGE_KEY = 'qr_codes_local';
const DELETED_TOKENS_KEY = 'qr_codes_deleted_tokens';

/**
 * Salva QR code no localStorage
 * @param {Object} qrCodeData - Dados do QR code
 * @returns {void}
 */
const saveToLocalStorage = (qrCodeData) => {
  try {
    const localData = localStorage.getItem(LOCAL_STORAGE_KEY);
    const qrCodes = localData ? JSON.parse(localData) : [];
    
    // Adiciona um ID local se não tiver
    if (!qrCodeData.id) {
      qrCodeData.id = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    
    qrCodes.push(qrCodeData);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(qrCodes));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

/**
 * Obtém QR codes do localStorage
 * @returns {Array}
 */
const getFromLocalStorage = () => {
  try {
    const localData = localStorage.getItem(LOCAL_STORAGE_KEY);
    return localData ? JSON.parse(localData) : [];
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
};

/**
 * Obtém lista de tokens excluídos
 * @returns {Set<string>}
 */
const getDeletedTokens = () => {
  try {
    const deletedData = localStorage.getItem(DELETED_TOKENS_KEY);
    return deletedData ? new Set(JSON.parse(deletedData)) : new Set();
  } catch (error) {
    console.error('Error reading deleted tokens:', error);
    return new Set();
  }
};

/**
 * Adiciona token à lista de excluídos
 * @param {string} token - Token do QR code excluído
 * @returns {void}
 */
const addToDeletedTokens = (token) => {
  try {
    const deletedTokens = getDeletedTokens();
    deletedTokens.add(token);
    localStorage.setItem(DELETED_TOKENS_KEY, JSON.stringify(Array.from(deletedTokens)));
  } catch (error) {
    console.error('Error saving deleted token:', error);
  }
};

/**
 * Create a new QR code entry in Firestore and localStorage
 * @param {Object} data - QR code data
 * @param {number} data.points - Points value
 * @param {string} data.token - Unique token (UUID)
 * @param {string} data.mode - "fixed" or "per_real"
 * @param {number|null} data.pointsPerReal - Points per real (null if fixed mode)
 * @param {number|null} data.amountReais - Amount in reais (null if fixed mode)
 * @returns {Promise<string>} Document ID
 */
export const createQrCodeEntry = async ({ 
  points, 
  token, 
  mode, 
  pointsPerReal = null, 
  amountReais = null 
}) => {
  const qrCodeData = {
    points,
    token,
    mode,
    pointsPerReal,
    amountReais,
    createdAt: Date.now(),
    used: false
  };

  // Sempre salva localmente primeiro
  saveToLocalStorage(qrCodeData);

  // Tenta salvar no Firestore, mas não falha se der erro
  try {
    if (db) {
      const docRef = await addDoc(collection(db, QR_CODES_COLLECTION), qrCodeData);
      qrCodeData.id = docRef.id;
      qrCodeData.firestoreId = docRef.id;
      
      // Atualiza no localStorage com o ID do Firestore
      const localData = getFromLocalStorage();
      const index = localData.findIndex(qr => qr.token === token);
      if (index !== -1) {
        localData[index] = qrCodeData;
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localData));
      }
      
      return docRef.id;
    }
  } catch (error) {
    console.warn('Error saving to Firestore (saved locally instead):', error);
    // Retorna um ID local
    return qrCodeData.id || `local_${Date.now()}`;
  }

  // Retorna ID local se Firestore não funcionar
  return qrCodeData.id || `local_${Date.now()}`;
};

/**
 * Mark a QR code as used (both Firestore and localStorage)
 * @param {string} docId - Document ID or token
 * @returns {Promise<void>}
 */
export const markAsUsed = async (docId) => {
  // Atualiza no localStorage primeiro
  try {
    const localData = getFromLocalStorage();
    const index = localData.findIndex(qr => qr.id === docId || qr.token === docId);
    if (index !== -1) {
      localData[index].used = true;
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localData));
    }
  } catch (error) {
    console.error('Error updating localStorage:', error);
  }
  
  // Tenta atualizar no Firestore
  try {
    if (db) {
      // First, try to find by document ID
      const docRef = doc(db, QR_CODES_COLLECTION, docId);
      
      try {
        await updateDoc(docRef, { used: true });
      } catch (error) {
        // If update fails, try to find by token
        const q = query(
          collection(db, QR_CODES_COLLECTION),
          where('token', '==', docId)
        );
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const finalDocRef = doc(db, QR_CODES_COLLECTION, querySnapshot.docs[0].id);
          await updateDoc(finalDocRef, { used: true });
        }
      }
    }
  } catch (error) {
    console.warn('Error updating Firestore (updated locally):', error);
    // Não lança erro, já atualizou localmente
  }
};

/**
 * List all QR codes from Firestore and localStorage
 * @returns {Promise<Array>} Array of QR code documents
 */
export const listQrCodes = async () => {
  // Obtém lista de tokens excluídos
  const deletedTokens = getDeletedTokens();
  
  // Busca do localStorage primeiro (sempre funciona)
  const localQrCodes = getFromLocalStorage();
  
  // Filtra QR codes excluídos do localStorage
  const filteredLocal = localQrCodes.filter(qr => !deletedTokens.has(qr.token));
  
  // Tenta buscar do Firestore e combina
  try {
    if (db) {
      const q = query(
        collection(db, QR_CODES_COLLECTION),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const firestoreQrCodes = [];
      
      querySnapshot.forEach((doc) => {
        const qrData = {
          id: doc.id,
          ...doc.data()
        };
        // Filtra QR codes excluídos do Firestore
        if (!deletedTokens.has(qrData.token)) {
          firestoreQrCodes.push(qrData);
        }
      });
      
      // Combina os resultados, evitando duplicatas por token
      const tokenMap = new Map();
      
      // Adiciona do localStorage primeiro
      filteredLocal.forEach(qr => {
        tokenMap.set(qr.token, qr);
      });
      
      // Adiciona do Firestore (sobrescreve se existir no local)
      firestoreQrCodes.forEach(qr => {
        tokenMap.set(qr.token, qr);
      });
      
      // Converte de volta para array e ordena por data
      const combined = Array.from(tokenMap.values());
      combined.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      
      return combined;
    }
  } catch (error) {
    console.warn('Error listing from Firestore (using local data):', error);
    // Se der erro no Firestore, retorna só os locais filtrados
    filteredLocal.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return filteredLocal;
  }
  
  // Retorna os locais filtrados e ordenados
  filteredLocal.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return filteredLocal;
};

/**
 * Delete a QR code (both from Firestore and localStorage)
 * @param {string} docId - Document ID or token
 * @param {string} token - Token do QR code (opcional, para busca mais precisa)
 * @returns {Promise<void>}
 */
export const deleteQrCode = async (docId, token = null) => {
  let deleted = false;
  let deletedToken = null;
  
  // Remove do localStorage primeiro
  try {
    const localData = getFromLocalStorage();
    const initialLength = localData.length;
    
    // Encontra o token antes de remover
    const qrToDelete = localData.find(qr => {
      return qr.id === docId || 
             (token && qr.token === token) || 
             (!token && qr.token === docId) ||
             qr.firestoreId === docId;
    });
    
    if (qrToDelete) {
      deletedToken = qrToDelete.token;
    }
    
    // Filtra removendo por ID ou token
    const filtered = localData.filter(qr => {
      // Remove se o ID corresponder
      if (qr.id === docId) return false;
      // Remove se o token corresponder (se fornecido)
      if (token && qr.token === token) return false;
      // Remove se o docId for um token e corresponder
      if (!token && qr.token === docId) return false;
      // Remove se o docId for o firestoreId
      if (qr.firestoreId === docId) return false;
      return true;
    });
    
    if (filtered.length < initialLength) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filtered));
      deleted = true;
      
      // Adiciona o token à lista de excluídos
      if (deletedToken) {
        addToDeletedTokens(deletedToken);
      }
      
      console.log('QR code removido do localStorage, token:', deletedToken);
    }
  } catch (error) {
    console.error('Error deleting from localStorage:', error);
  }
  
  // Tenta remover do Firestore
  try {
    if (db) {
      // First, try to delete by document ID
      try {
        // Verifica se docId não começa com "local_" (ID local)
        if (!docId.startsWith('local_')) {
          const docRef = doc(db, QR_CODES_COLLECTION, docId);
          await deleteDoc(docRef);
          console.log('QR code removido do Firestore por ID');
        }
      } catch (error) {
        // If delete fails, try to find by token
        const searchToken = token || deletedToken || docId;
        if (searchToken) {
          const q = query(
            collection(db, QR_CODES_COLLECTION),
            where('token', '==', searchToken)
          );
          const querySnapshot = await getDocs(q);
          
          if (!querySnapshot.empty) {
            for (const docSnap of querySnapshot.docs) {
              const docRef = doc(db, QR_CODES_COLLECTION, docSnap.id);
              await deleteDoc(docRef);
              console.log('QR code removido do Firestore por token');
            }
          }
        }
      }
    }
  } catch (error) {
    console.warn('Error deleting from Firestore (deleted locally):', error);
    // Não lança erro, já deletou localmente
  }
  
  // Se não encontrou no local, tenta buscar pelo token no Firestore para adicionar à lista de excluídos
  if (!deleted && token) {
    addToDeletedTokens(token);
    deleted = true;
    console.log('Token adicionado à lista de excluídos:', token);
  }
  
  if (!deleted) {
    throw new Error('QR code não encontrado para exclusão');
  }
};

/**
 * Get QR code by token
 * @param {string} token - QR code token
 * @returns {Promise<Object|null>} QR code document or null
 */
export const getQrCodeByToken = async (token) => {
  try {
    const q = query(
      collection(db, QR_CODES_COLLECTION),
      where('token', '==', token)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const doc = querySnapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data()
    };
  } catch (error) {
    console.error('Error getting QR code by token:', error);
    throw error;
  }
};

