import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD2f-_mdOyFtVuGb4yBJ1Ux0wh0joNtqRI",
  authDomain: "cervejaria-c5c39.firebaseapp.com",
  projectId: "cervejaria-c5c39",
  storageBucket: "cervejaria-c5c39.firebasestorage.app",
  messagingSenderId: "995480173251",
  appId: "1:995480173251:web:1f1b92e2097f99aad60076"
};

// Initialize Firebase com tratamento de erro
let app;
let auth;
let db;
let storage;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  console.log('Firebase inicializado com sucesso');
} catch (error) {
  console.error('Erro ao inicializar Firebase:', error);
  // Continua mesmo com erro para não quebrar a aplicação
}

export { auth, db, storage };
export default app;

