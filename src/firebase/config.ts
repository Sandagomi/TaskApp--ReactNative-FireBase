import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Validate Firebase configuration
const isConfigValid = () => {
  const required = [
    'EXPO_PUBLIC_FIREBASE_API_KEY',
    'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
    'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  ];
  
  const missing = required.filter(key => !process.env[key] || process.env[key]?.includes('your-'));
  
  if (missing.length > 0) {
    console.warn(
      `⚠️ Firebase configuration incomplete. Missing or placeholder values for: ${missing.join(', ')}\n` +
      `Please create a .env file in the project root with your Firebase credentials.\n` +
      `See .env.example for the required format.\n` +
      `The app will show a configuration error screen.`
    );
    return false;
  }
  return true;
};

let app: ReturnType<typeof initializeApp> | null = null;
let authInstance: ReturnType<typeof getAuth> | null = null;
let dbInstance: ReturnType<typeof getFirestore> | null = null;
let configValid = false;

try {
  if (isConfigValid()) {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    authInstance = getAuth(app);
    dbInstance = getFirestore(app);
    configValid = true;
  }
} catch (error) {
  console.error('Failed to initialize Firebase:', error);
}

export const auth = authInstance;
export const db = dbInstance;
export const isFirebaseConfigured = () => configValid && app !== null && authInstance !== null && dbInstance !== null;

