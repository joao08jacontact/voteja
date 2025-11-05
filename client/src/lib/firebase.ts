import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyA-wD_NhdGgLiiiMWlKKm48dDp-_WsVbDo",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "voteja-267e5.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "voteja-267e5",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "voteja-267e5.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "663616262467",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:663616262467:web:7b31c3944ab82bfe7d5ff6",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-L0K9HVXKJX"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
