// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAsd31I_3ONJlxEx8-vRz7H4NuXkC7msQg",
  authDomain: "downtown-hotel.firebaseapp.com",
  projectId: "downtown-hotel",
  storageBucket: "downtown-hotel.firebasestorage.app",
  messagingSenderId: "696557467867",
  appId: "1:696557467867:web:e276f0a7e64b6df1cff4fe"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize Analytics (only in browser environment)
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;
