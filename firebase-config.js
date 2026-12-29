
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyAi_urkXFgX5hheIl0fqQAaZRLRXoWJaAo",
  authDomain: "ankit-raj-washing-centre.firebaseapp.com",
  projectId: "ankit-raj-washing-centre",
  storageBucket: "ankit-raj-washing-centre.firebasestorage.app",
  messagingSenderId: "937686269006",
  appId: "1:937686269006:web:9a8cbb8ec9b9b57798d71f",
  measurementId: "G-1KTNPPFED7"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export const adminEmail = "iamsawant2013@gmail.com";

export { app };
