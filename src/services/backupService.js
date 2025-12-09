import { db } from './firebase';
import { 
  collection, 
  getDocs,
  doc,
  getDoc,
  writeBatch
} from 'firebase/firestore';

/**
 * Exporta todos os dados do Firestore para JSON
 * @returns {Promise<Object>}
 */
export const exportAllData = async () => {
  try {
    if (!db) {
      throw new Error('Firebase não está inicializado');
    }
    
    const collections = [
      'qr_codes',
      'levels',
      'beers',
      'carouselImages',
      'clubImages',
      'menuImages',
      'config'
    ];
    
    const exportData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      collections: {}
    };
    
    for (const collectionName of collections) {
      try {
        const collectionRef = collection(db, collectionName);
        const querySnapshot = await getDocs(collectionRef);
        
        const documents = [];
        querySnapshot.forEach((docSnap) => {
          documents.push({
            id: docSnap.id,
            data: docSnap.data()
          });
        });
        
        exportData.collections[collectionName] = documents;
        console.log(`✓ Exportado ${documents.length} documentos de ${collectionName}`);
      } catch (error) {
        console.warn(`Erro ao exportar ${collectionName}:`, error);
        exportData.collections[collectionName] = [];
      }
    }
    
    return exportData;
  } catch (error) {
    console.error('Erro ao exportar dados:', error);
    throw error;
  }
};

/**
 * Exporta dados para arquivo JSON
 * @returns {Promise<string>} - JSON string
 */
export const exportToJson = async () => {
  try {
    const data = await exportAllData();
    return JSON.stringify(data, null, 2);
  } catch (error) {
    console.error('Erro ao converter para JSON:', error);
    throw error;
  }
};

/**
 * Faz download do arquivo JSON
 * @param {string} jsonString - String JSON
 * @param {string} filename - Nome do arquivo
 */
export const downloadJsonFile = (jsonString, filename = 'firebase-backup.json') => {
  try {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Erro ao fazer download:', error);
    throw error;
  }
};

/**
 * Importa dados de um arquivo JSON
 * @param {Object} importData - Dados importados
 * @param {boolean} overwrite - Se deve sobrescrever documentos existentes
 * @param {Function} onProgress - Callback de progresso (collection, current, total)
 * @returns {Promise<Object>} - Estatísticas da importação
 */
export const importData = async (importData, overwrite = false, onProgress = null) => {
  try {
    if (!db) {
      throw new Error('Firebase não está inicializado');
    }
    
    if (!importData.collections) {
      throw new Error('Formato de dados inválido. Deve conter uma propriedade "collections"');
    }
    
    const stats = {
      total: 0,
      imported: 0,
      skipped: 0,
      errors: 0,
      collections: {}
    };
    
    const collections = Object.keys(importData.collections);
    
    for (const collectionName of collections) {
      const documents = importData.collections[collectionName] || [];
      stats.total += documents.length;
      stats.collections[collectionName] = {
        total: documents.length,
        imported: 0,
        skipped: 0,
        errors: 0
      };
      
      // Se não for sobrescrever, verifica quais documentos já existem
      let docsToImport = documents;
      if (!overwrite) {
        const existingDocs = new Set();
        // Verifica documentos em lotes para não sobrecarregar
        const checkBatchSize = 100;
        for (let i = 0; i < documents.length; i += checkBatchSize) {
          const checkBatch = documents.slice(i, i + checkBatchSize);
          await Promise.all(
            checkBatch.map(async (docData) => {
              try {
                const docRef = doc(db, collectionName, docData.id);
                const existingDoc = await getDoc(docRef);
                if (existingDoc.exists()) {
                  existingDocs.add(docData.id);
                }
              } catch (error) {
                console.warn(`Erro ao verificar documento ${docData.id}:`, error);
              }
            })
          );
        }
        
        // Filtra apenas documentos que não existem
        docsToImport = documents.filter(docData => !existingDocs.has(docData.id));
        stats.skipped += documents.length - docsToImport.length;
        stats.collections[collectionName].skipped += documents.length - docsToImport.length;
      }
      
      // Processa em lotes de 500 (limite do Firestore)
      const batchSize = 500;
      for (let i = 0; i < docsToImport.length; i += batchSize) {
        const batch = writeBatch(db);
        const batchDocs = docsToImport.slice(i, i + batchSize);
        
        for (const docData of batchDocs) {
          try {
            const docRef = doc(db, collectionName, docData.id);
            batch.set(docRef, docData.data, { merge: true });
            stats.imported++;
            stats.collections[collectionName].imported++;
          } catch (error) {
            console.error(`Erro ao importar documento ${docData.id} de ${collectionName}:`, error);
            stats.errors++;
            stats.collections[collectionName].errors++;
          }
        }
        
        try {
          await batch.commit();
        } catch (error) {
          console.error(`Erro ao commitar batch de ${collectionName}:`, error);
          stats.errors += batchDocs.length;
        }
        
        if (onProgress) {
          onProgress(collectionName, i + batchDocs.length, documents.length);
        }
      }
    }
    
    return stats;
  } catch (error) {
    console.error('Erro ao importar dados:', error);
    throw error;
  }
};

/**
 * Lê um arquivo JSON e retorna o objeto
 * @param {File} file - Arquivo JSON
 * @returns {Promise<Object>}
 */
export const readJsonFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        resolve(json);
      } catch (error) {
        reject(new Error('Arquivo JSON inválido: ' + error.message));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Erro ao ler arquivo'));
    };
    
    reader.readAsText(file);
  });
};

/**
 * Valida o formato do arquivo de backup
 * @param {Object} data - Dados a validar
 * @returns {Object} - { valid: boolean, errors: string[] }
 */
export const validateBackupFormat = (data) => {
  const errors = [];
  
  if (!data) {
    errors.push('Dados vazios');
    return { valid: false, errors };
  }
  
  if (!data.collections || typeof data.collections !== 'object') {
    errors.push('Formato inválido: deve conter uma propriedade "collections"');
  }
  
  if (data.version && typeof data.version !== 'string') {
    errors.push('Versão inválida');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
};

