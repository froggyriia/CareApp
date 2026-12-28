import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyBjwS7tilqlX_qUFKEvgzqUELHDUWwD1a4",
  authDomain: "careb-a472b.firebaseapp.com",
  projectId: "careb-a472b",
  storageBucket: "careb-a472b.firebasestorage.app",
  messagingSenderId: "670898286601",
  appId: "1:670898286601:web:e0d082446d9b83791e08d8"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

export const db = getFirestore(app);
