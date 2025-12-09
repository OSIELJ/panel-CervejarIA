import { db, storage } from './firebase';
import { 
  collection, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc, 
  query, 
  orderBy,
  writeBatch
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';

/**
 * Interface para dados de imagem do carrossel
 * @typedef {Object} CarouselImage
 * @property {string} id - ID do documento
 * @property {string} imageUrl - URL da imagem
 * @property {number} order - Ordem de exibição
 */

/**
 * Lista todas as imagens do carrossel ordenadas por order
 * @returns {Promise<CarouselImage[]>}
 */
export const listCarouselImages = async () => {
  try {
    const carouselRef = collection(db, 'carouselImages');
    const q = query(carouselRef, orderBy('order', 'asc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Erro ao listar imagens do carrossel:', error);
    throw error;
  }
};

/**
 * Faz upload de uma imagem para o Firebase Storage e cria documento
 * @param {File} file - Arquivo de imagem
 * @param {Function} onProgress - Callback de progresso (opcional)
 * @returns {Promise<string>} - URL da imagem
 */
export const uploadCarouselImage = async (file, onProgress) => {
  try {
    // Cria referência no Storage
    const storageRef = ref(storage, `carousel/${Date.now()}_${file.name}`);
    
    // Upload com progresso
    const uploadTask = uploadBytesResumable(storageRef, file);
    
    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          // Progresso do upload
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
          // Upload completo, obtém URL
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            
            // Obtém a maior ordem atual
            const images = await listCarouselImages();
            const maxOrder = images.length > 0 
              ? Math.max(...images.map(img => img.order || 0))
              : -1;
            
            // Cria documento no Firestore
            await addCarouselImage(downloadURL, maxOrder + 1);
            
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
 * Adiciona uma nova imagem ao carrossel no Firestore
 * @param {string} imageUrl - URL da imagem
 * @param {number} order - Ordem de exibição
 * @returns {Promise<string>} - ID do documento criado
 */
export const addCarouselImage = async (imageUrl, order) => {
  try {
    const carouselRef = collection(db, 'carouselImages');
    const docRef = await addDoc(carouselRef, {
      imageUrl,
      order
    });
    return docRef.id;
  } catch (error) {
    console.error('Erro ao adicionar imagem ao carrossel:', error);
    throw error;
  }
};

/**
 * Exclui uma imagem do carrossel (Firestore e Storage)
 * @param {string} id - ID do documento
 * @param {string} imageUrl - URL da imagem (para deletar do Storage)
 * @returns {Promise<void>}
 */
export const deleteCarouselImage = async (id, imageUrl) => {
  try {
    // Remove do Firestore
    const imageRef = doc(db, 'carouselImages', id);
    await deleteDoc(imageRef);
    
    // Tenta remover do Storage (se a URL for do Firebase Storage)
    if (imageUrl && imageUrl.includes('firebasestorage.googleapis.com')) {
      try {
        // Extrai o caminho do arquivo da URL
        // Formato: https://firebasestorage.googleapis.com/v0/b/BUCKET/o/PATH%2FTO%2FFILE?alt=media&token=...
        const urlObj = new URL(imageUrl);
        const pathMatch = urlObj.pathname.match(/\/o\/(.+)\?/);
        if (pathMatch) {
          const filePath = decodeURIComponent(pathMatch[1]);
          const imageRefStorage = ref(storage, filePath);
          await deleteObject(imageRefStorage);
        }
      } catch (storageError) {
        // Se falhar ao deletar do Storage, continua (não é crítico)
        console.warn('Não foi possível deletar do Storage:', storageError);
      }
    }
    
    // Reordena as imagens restantes
    await reorderCarouselImages();
  } catch (error) {
    console.error('Erro ao excluir imagem do carrossel:', error);
    throw error;
  }
};

/**
 * Atualiza a ordem de uma imagem
 * @param {string} id - ID do documento
 * @param {number} newOrder - Nova ordem
 * @returns {Promise<void>}
 */
export const updateImageOrder = async (id, newOrder) => {
  try {
    const imageRef = doc(db, 'carouselImages', id);
    await updateDoc(imageRef, {
      order: newOrder
    });
  } catch (error) {
    console.error('Erro ao atualizar ordem da imagem:', error);
    throw error;
  }
};

/**
 * Move uma imagem para cima (diminui order)
 * @param {CarouselImage[]} images - Lista de imagens
 * @param {string} id - ID da imagem a mover
 * @returns {Promise<void>}
 */
export const moveImageUp = async (images, id) => {
  try {
    const currentIndex = images.findIndex(img => img.id === id);
    if (currentIndex <= 0) return; // Já está no topo
    
    
    const currentImage = images[currentIndex];
    const previousImage = images[currentIndex - 1];
    
    // Troca as ordens
    const batch = writeBatch(db);
    
    batch.update(doc(db, 'carouselImages', currentImage.id), {
      order: previousImage.order
    });
    
    batch.update(doc(db, 'carouselImages', previousImage.id), {
      order: currentImage.order
    });
    
    await batch.commit();
  } catch (error) {
    console.error('Erro ao mover imagem para cima:', error);
    throw error;
  }
};

/**
 * Move uma imagem para baixo (aumenta order)
 * @param {CarouselImage[]} images - Lista de imagens
 * @param {string} id - ID da imagem a mover
 * @returns {Promise<void>}
 */
export const moveImageDown = async (images, id) => {
  try {
    const currentIndex = images.findIndex(img => img.id === id);
    if (currentIndex >= images.length - 1) return; // Já está no final
    
    const currentImage = images[currentIndex];
    const nextImage = images[currentIndex + 1];
    
    // Troca as ordens
    const batch = writeBatch(db);
    
    batch.update(doc(db, 'carouselImages', currentImage.id), {
      order: nextImage.order
    });
    
    batch.update(doc(db, 'carouselImages', nextImage.id), {
      order: currentImage.order
    });
    
    await batch.commit();
  } catch (error) {
    console.error('Erro ao mover imagem para baixo:', error);
    throw error;
  }
};

/**
 * Reordena todas as imagens para garantir ordem sequencial (0, 1, 2, ...)
 * @returns {Promise<void>}
 */
const reorderCarouselImages = async () => {
  try {
    const images = await listCarouselImages();
    const batch = writeBatch(db);
    
    images.forEach((image, index) => {
      const imageRef = doc(db, 'carouselImages', image.id);
      batch.update(imageRef, { order: index });
    });
    
    await batch.commit();
  } catch (error) {
    console.error('Erro ao reordenar imagens:', error);
    throw error;
  }
};

