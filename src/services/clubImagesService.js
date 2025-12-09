import { db, storage } from './firebase';
import { 
  collection, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy,
  writeBatch
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';

const COLLECTION_NAME = 'clubImages';
const STORAGE_PATH = 'club';

/**
 * Lista todas as imagens do clube ordenadas por order
 * @returns {Promise<Array>}
 */
export const listClubImages = async () => {
  try {
    if (!db) return [];
    
    const clubRef = collection(db, COLLECTION_NAME);
    const q = query(clubRef, orderBy('order', 'asc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Erro ao listar imagens do clube:', error);
    return [];
  }
};

/**
 * Faz upload de uma imagem do clube
 * @param {File} file - Arquivo de imagem
 * @param {Function} onProgress - Callback de progresso (opcional)
 * @returns {Promise<string>} URL da imagem
 */
export const uploadClubImage = async (file, onProgress) => {
  try {
    const storageRef = ref(storage, `${STORAGE_PATH}/${Date.now()}_${file.name}`);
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
            
            // Obtém a maior ordem atual
            const images = await listClubImages();
            const maxOrder = images.length > 0 
              ? Math.max(...images.map(img => img.order || 0))
              : -1;
            
            // Cria documento no Firestore
            if (db) {
              await addDoc(collection(db, COLLECTION_NAME), {
                imageUrl: downloadURL,
                order: maxOrder + 1
              });
            }
            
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

/**
 * Exclui uma imagem do clube
 * @param {string} id - ID do documento
 * @param {string} imageUrl - URL da imagem
 * @returns {Promise<void>}
 */
export const deleteClubImage = async (id, imageUrl) => {
  try {
    // Remove do Firestore
    if (db) {
      const imageRef = doc(db, COLLECTION_NAME, id);
      await deleteDoc(imageRef);
    }
    
    // Tenta remover do Storage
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
    
    // Reordena as imagens restantes
    await reorderClubImages();
  } catch (error) {
    console.error('Erro ao excluir imagem:', error);
    throw error;
  }
};

/**
 * Reordena todas as imagens para garantir ordem sequencial
 * @returns {Promise<void>}
 */
const reorderClubImages = async () => {
  try {
    if (!db) return;
    
    const images = await listClubImages();
    const batch = writeBatch(db);
    
    images.forEach((image, index) => {
      const imageRef = doc(db, COLLECTION_NAME, image.id);
      batch.update(imageRef, { order: index });
    });
    
    await batch.commit();
  } catch (error) {
    console.error('Erro ao reordenar imagens:', error);
  }
};

/**
 * Move uma imagem para cima
 * @param {Array} images - Lista de imagens
 * @param {string} id - ID da imagem
 * @returns {Promise<void>}
 */
export const moveClubImageUp = async (images, id) => {
  try {
    if (!db) return;
    
    const currentIndex = images.findIndex(img => img.id === id);
    if (currentIndex <= 0) return;
    
    const currentImage = images[currentIndex];
    const previousImage = images[currentIndex - 1];
    
    const batch = writeBatch(db);
    
    batch.update(doc(db, COLLECTION_NAME, currentImage.id), {
      order: previousImage.order
    });
    
    batch.update(doc(db, COLLECTION_NAME, previousImage.id), {
      order: currentImage.order
    });
    
    await batch.commit();
  } catch (error) {
    console.error('Erro ao mover imagem para cima:', error);
    throw error;
  }
};

/**
 * Move uma imagem para baixo
 * @param {Array} images - Lista de imagens
 * @param {string} id - ID da imagem
 * @returns {Promise<void>}
 */
export const moveClubImageDown = async (images, id) => {
  try {
    if (!db) return;
    
    const currentIndex = images.findIndex(img => img.id === id);
    if (currentIndex >= images.length - 1) return;
    
    const currentImage = images[currentIndex];
    const nextImage = images[currentIndex + 1];
    
    const batch = writeBatch(db);
    
    batch.update(doc(db, COLLECTION_NAME, currentImage.id), {
      order: nextImage.order
    });
    
    batch.update(doc(db, COLLECTION_NAME, nextImage.id), {
      order: currentImage.order
    });
    
    await batch.commit();
  } catch (error) {
    console.error('Erro ao mover imagem para baixo:', error);
    throw error;
  }
};

