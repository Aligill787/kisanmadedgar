// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from 'firebase/app';
import { initializeAuth, getReactNativePersistence, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDAa5pfQCyNpS7Nb6rJGEVS2fm2mKQ5Z48",
  authDomain: "agri-ai-assistant-admin.firebaseapp.com",
  projectId: "agri-ai-assistant-admin",
  storageBucket: "agri-ai-assistant-admin.firebasestorage.app",
  messagingSenderId: "855110885361",
  appId: "1:855110885361:web:2474aa0c106f8c19c26e50",
  measurementId: "G-0GXHF65S45"
};

// Initialize Firebase safely (avoiding duplicate initialization errors)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Firebase Storage
export const storage = getStorage(app);

// Initialize Firebase Authentication with AsyncStorage persistence for React Native
let tempAuth;
try {
  tempAuth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (e) {
  // If it's already initialized (e.g. during hot reload)
  const { getAuth } = require('firebase/auth');
  tempAuth = getAuth(app);
}

export const auth = tempAuth;

// Sign in anonymously so the app has an authenticated context for Firestore rules
signInAnonymously(auth).catch((err) => console.warn('Anonymous sign-in failed:', err));