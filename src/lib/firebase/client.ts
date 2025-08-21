
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, type FirebaseOptions } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Conditionally add measurementId only if it's available.
// This makes Google Analytics optional and prevents errors if it's not set up.
if (process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID) {
    firebaseConfig.measurementId = process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID;
}


// Validate that all required Firebase config values are present.
// This provides a more helpful error message than the generic Firebase one.
if (!firebaseConfig.apiKey || !firebaseConfig.authDomain || !firebaseConfig.projectId) {
  throw new Error(
    "Firebase configuration is missing or invalid. Please ensure you have a '.env.local' file in the root of your project with all the required NEXT_PUBLIC_FIREBASE_* variables. Refer to '.env.example' for the required variables. After creating or updating the .env.local file, you MUST restart your development server."
  );
}


// Initialize Firebase
let app;
try {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }
} catch (error: any) {
    // Catch specific initialization errors to provide better feedback.
    console.error("Firebase initialization failed:", error);
    throw new Error(
        `Failed to initialize Firebase. The most common cause is an invalid 'apiKey' or other configuration values in your .env.local file. Please double-check your credentials and restart the server. Original error: ${error.message}`
    );
}


const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
