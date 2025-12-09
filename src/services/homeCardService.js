import { db, storage } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';

const HOME_CARD_DOC = 'homeCard';
const STORAGE_PATH = 'home/card-image';

/**
 * Obtém a URL da imagem do cartão da home
 * @returns {Promise<string|null>} URL da imagem ou null
 */
export const getHomeCardImage = async () => {
  try {
    if (!db) return null;
    
    const docRef = doc(db, 'config', HOME_CARD_DOC);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data().imageUrl || null;
    }
    return null;
  } catch (error) {
    console.error('Erro ao buscar imagem do cartão da home:', error);
    return null;
  }
};

/**
 * Faz upload da imagem do cartão da home
 * @param {File} file - Arquivo de imagem
 * @param {Function} onProgress - Callback de progresso (opcional)
 * @returns {Promise<string>} URL da imagem
 */
export const uploadHomeCardImage = async (file, onProgress) => {
  try {
    // Deleta a imagem anterior se existir
    try {
      const currentImage = await getHomeCardImage();
      if (currentImage && currentImage.includes('firebasestorage.googleapis.com')) {
        const urlObj = new URL(currentImage);
        const pathMatch = urlObj.pathname.match(/\/o\/(.+)\?/);
        if (pathMatch) {
          const filePath = decodeURIComponent(pathMatch[1]);
          const oldImageRef = ref(storage, filePath);
          await deleteObject(oldImageRef);
        }
      }
    } catch (error) {
      console.warn('Erro ao deletar imagem anterior:', error);
    }

    // Faz upload da nova imagem
    const storageRef = ref(storage, `${STORAGE_PATH}_${Date.now()}_${file.name}`);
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
            
            // Salva a URL no Firestore
            if (db) {
              const docRef = doc(db, 'config', HOME_CARD_DOC);
              await setDoc(docRef, {
                imageUrl: downloadURL,
                updatedAt: Date.now()
              }, { merge: true });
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
 * Remove a imagem do cartão da home
 * @returns {Promise<void>}
 */
export const deleteHomeCardImage = async () => {
  try {
    const currentImage = await getHomeCardImage();
    
    if (currentImage && currentImage.includes('firebasestorage.googleapis.com')) {
      try {
        const urlObj = new URL(currentImage);
        const pathMatch = urlObj.pathname.match(/\/o\/(.+)\?/);
        if (pathMatch) {
          const filePath = decodeURIComponent(pathMatch[1]);
          const imageRef = ref(storage, filePath);
          await deleteObject(imageRef);
        }
      } catch (error) {
        console.warn('Erro ao deletar do Storage:', error);
      }
    }
    
    // Remove do Firestore
    if (db) {
      const docRef = doc(db, 'config', HOME_CARD_DOC);
      await setDoc(docRef, {
        imageUrl: null,
        updatedAt: Date.now()
      }, { merge: true });
    }
  } catch (error) {
    console.error('Erro ao remover imagem:', error);
    throw error;
  }
};

