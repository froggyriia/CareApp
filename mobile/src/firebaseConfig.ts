import { initializeApp } from "firebase/app";
import { connectAuthEmulator, initializeAuth, getReactNativePersistence } from "firebase/auth"
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore"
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

// Local Firebase emulators for development (see firebase/README.md).
// Set EXPO_PUBLIC_FIREBASE_EMULATOR_HOST in mobile/.env.local: localhost (iOS simulator),
// 10.0.2.2 (Android emulator) or your computer's LAN IP (physical device).
// Leave it unset to use the real project.
const emulatorHost = process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST;
if (emulatorHost) {
  connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });
  connectFirestoreEmulator(db, emulatorHost, 8080);
}
