import { db, storage } from './firebase';
import { 
  collection, 
  getDocs, 
  getDoc,
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc, 
  query, 
  orderBy
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';

/**
 * Interface para dados de produto (cerveja)
 * @typedef {Object} Product
 * @property {string} id - ID do documento
 * @property {string} style - Estilo da cerveja (IPA, Stout, etc.)
 * @property {string} name - Nome da cerveja
 * @property {number} abv - Teor alcoólico (ABV)
 * @property {string} volume - Volume (ex: "440ml", "330ml")
 * @property {boolean} available - Se está disponível
 * @property {string} imageUrl - URL da imagem
 */

/**
 * Lista todos os produtos ordenados por nome
 * @returns {Promise<Product[]>}
 */
export const listProducts = async () => {
  try {
    const productsRef = collection(db, 'beers');
    const q = query(productsRef, orderBy('name', 'asc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Erro ao listar produtos:', error);
    throw error;
  }
};

/**
 * Obtém um produto por ID
 * @param {string} id - ID do documento
 * @returns {Promise<Product | null>}
 */
export const getProduct = async (id) => {
  try {
    const productRef = doc(db, 'beers', id);
    const productSnap = await getDoc(productRef);
    
    if (productSnap.exists()) {
      return {
        id: productSnap.id,
        ...productSnap.data()
      };
    }
    return null;
  } catch (error) {
    console.error('Erro ao buscar produto:', error);
    throw error;
  }
};

/**
 * Adiciona um novo produto
 * @param {Object} productData - Dados do produto
 * @param {string} productData.style
 * @param {string} productData.name
 * @param {number} productData.abv
 * @param {string} productData.volume
 * @param {boolean} productData.available
 * @param {string} productData.imageUrl
 * @returns {Promise<string>} - ID do documento criado
 */
export const addProduct = async (productData) => {
  try {
    const productsRef = collection(db, 'beers');
    const docRef = await addDoc(productsRef, {
      style: productData.style,
      name: productData.name,
      abv: productData.abv,
      volume: productData.volume,
      available: productData.available ?? true,
      imageUrl: productData.imageUrl || '',
      createdAt: Date.now()
    });
    return docRef.id;
  } catch (error) {
    console.error('Erro ao adicionar produto:', error);
    throw error;
  }
};

/**
 * Atualiza um produto existente
 * @param {string} id - ID do documento
 * @param {Object} productData - Dados atualizados
 * @returns {Promise<void>}
 */
export const updateProduct = async (id, productData) => {
  try {
    const productRef = doc(db, 'beers', id);
    await updateDoc(productRef, {
      style: productData.style,
      name: productData.name,
      abv: productData.abv,
      volume: productData.volume,
      available: productData.available ?? true,
      imageUrl: productData.imageUrl || '',
      updatedAt: Date.now()
    });
  } catch (error) {
    console.error('Erro ao atualizar produto:', error);
    throw error;
  }
};

/**
 * Exclui um produto
 * @param {string} id - ID do documento
 * @param {string} imageUrl - URL da imagem (para deletar do Storage)
 * @returns {Promise<void>}
 */
export const deleteProduct = async (id, imageUrl) => {
  try {
    // Remove do Firestore
    const productRef = doc(db, 'beers', id);
    await deleteDoc(productRef);
    
    // Tenta remover do Storage se houver URL
    if (imageUrl && imageUrl.includes('firebasestorage.googleapis.com')) {
      try {
        const urlObj = new URL(imageUrl);
        const pathMatch = urlObj.pathname.match(/\/o\/(.+)\?/);
        if (pathMatch) {
          const filePath = decodeURIComponent(pathMatch[1]);
          const imageRefStorage = ref(storage, filePath);
          await deleteObject(imageRefStorage);
        }
      } catch (storageError) {
        console.warn('Não foi possível deletar do Storage:', storageError);
      }
    }
  } catch (error) {
    console.error('Erro ao excluir produto:', error);
    throw error;
  }
};

/**
 * Faz upload de uma imagem para o Firebase Storage
 * @param {File} file - Arquivo de imagem
 * @param {Function} onProgress - Callback de progresso (opcional)
 * @returns {Promise<string>} - URL da imagem
 */
export const uploadProductImage = async (file, onProgress) => {
  try {
    const storageRef = ref(storage, `products/${Date.now()}_${file.name}`);
    
    const uploadTask = uploadBytesResumable(storageRef, file);
    
    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          if (onProgress) {
            onProgress(progress);
          }
        },
        (error) => {
          console.error('Erro no upload:', error);
          reject(error);
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadURL);
          } catch (error) {
            reject(error);
          }
        }
      );
    });
  } catch (error) {
    console.error('Erro ao fazer upload da imagem:', error);
    throw error;
  }
};

