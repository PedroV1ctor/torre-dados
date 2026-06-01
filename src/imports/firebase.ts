import { initializeApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAP2ULBPcBSMneCqXI4AqgxmetFU1Em4Dc",
  authDomain: "torre-de-dados-19b4c.firebaseapp.com",
  projectId: "torre-de-dados-19b4c",
  storageBucket: "torre-de-dados-19b4c.firebasestorage.app",
  messagingSenderId: "1077317243503",
  appId: "1:1077317243503:web:c815331b5712810611339a",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

try {
  setPersistence(auth, browserLocalPersistence);
} catch (error) {
  console.warn('Persistence not available (normal on native)', error);
}

export const db = getFirestore(app);

export default app;
