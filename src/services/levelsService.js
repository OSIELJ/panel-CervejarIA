import { db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

/**
 * Interface para dados de nível
 * @typedef {Object} LevelData
 * @property {string} title - Título do nível (ex: "Bronze")
 * @property {string} range - Faixa de pontos (ex: "0 - 100 pontos")
 * @property {string|number} [minPointsToMaintain] - Pontos mínimos para manter o nível (opcional)
 * @property {string[]} perks - Array de benefícios
 */

/**
 * Obtém todos os níveis do Firestore
 * @returns {Promise<{bronze: LevelData | null, silver: LevelData | null, gold: LevelData | null}>}
 */
export const getLevels = async () => {
  try {
    const levelIds = ['bronze', 'silver', 'gold'];
    const levels = {};

    for (const levelId of levelIds) {
      const levelRef = doc(db, 'levels', levelId);
      const levelSnap = await getDoc(levelRef);
      
      if (levelSnap.exists()) {
        const levelData = levelSnap.data();
        // Garante que minPointsToMaintain existe, mesmo que seja vazio
        levels[levelId] = {
          ...levelData,
          minPointsToMaintain: levelData.minPointsToMaintain || ''
        };
      } else {
        // Inicializa com valores padrão se não existir
        levels[levelId] = {
          title: levelId.charAt(0).toUpperCase() + levelId.slice(1),
          range: '',
          minPointsToMaintain: '',
          perks: []
        };
      }
    }

    return levels;
  } catch (error) {
    console.error('Erro ao buscar níveis:', error);
    throw error;
  }
};

/**
 * Atualiza um nível no Firestore
 * @param {('bronze' | 'silver' | 'gold')} levelId - ID do nível
 * @param {LevelData} data - Dados do nível
 * @returns {Promise<void>}
 */
export const updateLevel = async (levelId, data) => {
  try {
    const levelRef = doc(db, 'levels', levelId);
    await setDoc(levelRef, data, { merge: true });
  } catch (error) {
    console.error(`Erro ao atualizar nível ${levelId}:`, error);
    throw error;
  }
};

/**
 * Obtém um único nível do Firestore
 * @param {('bronze' | 'silver' | 'gold')} levelId - ID do nível
 * @returns {Promise<LevelData | null>}
 */
export const getLevel = async (levelId) => {
  try {
    const levelRef = doc(db, 'levels', levelId);
    const levelSnap = await getDoc(levelRef);
    
    if (levelSnap.exists()) {
      const levelData = levelSnap.data();
      // Garante que minPointsToMaintain existe, mesmo que seja vazio
      return {
        ...levelData,
        minPointsToMaintain: levelData.minPointsToMaintain || ''
      };
    }
    
    // Retorna valores padrão se não existir
    return {
      title: levelId.charAt(0).toUpperCase() + levelId.slice(1),
      range: '',
      minPointsToMaintain: '',
      perks: []
    };
  } catch (error) {
    console.error(`Erro ao buscar nível ${levelId}:`, error);
    throw error;
  }
};

